import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { readStoredApplicationPdf, writeApplicationPdf } from "@/lib/admissions/applicationPdfStorage";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import { finalizeApplicationArchive, QueueUnavailableError } from "@/lib/admissions/queue";
import { markArchived, markConfirmationEmailSent, withApplicationLock } from "@/lib/admissions/store";
import { sendAdmissionConfirmationEmail } from "@/lib/email/sendAdmissionConfirmation";

export const maxDuration = 120;

const MAX_PDF_BYTES = 15 * 1024 * 1024;

const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const number = request.headers.get("x-application-number")?.trim();
    const token = request.headers.get("x-confirmation-token")?.trim();
    if (!number || !token || !request.headers.get("content-type")?.includes("application/pdf")) {
      return NextResponse.json({ error: "Unvollständige Anfrage." }, { status: 400 });
    }
    const found = await getApplicationForConfirmationAccess(number, token);
    if (!found) {
      return NextResponse.json(
        { error: "Antrag nicht gefunden oder Zugang ungültig." },
        { status: 404 }
      );
    }
    const pdfBytes = new Uint8Array(await request.arrayBuffer());
    if (
      pdfBytes.byteLength > MAX_PDF_BYTES ||
      Buffer.from(pdfBytes.subarray(0, 5)).toString("latin1") !== "%PDF-"
    ) {
      return NextResponse.json({ error: "Die PDF-Datei ist ungültig oder zu groß." }, { status: 400 });
    }

    return await withApplicationLock(found.id, async () => {
      // Read again inside the lock: a parallel request may have finished in the meantime.
      const app = await getApplicationForConfirmationAccess(number, token);
      if (!app) {
        return NextResponse.json({ error: "Antrag nicht gefunden." }, { status: 404 });
      }

      if (!app.archivedAt) {
        try {
          const archivedSha = await finalizeApplicationArchive(app, pdfBytes, () =>
            writeApplicationPdf(app.id, pdfBytes)
          );
          if (archivedSha !== null) {
            // An earlier attempt was archived but its answer got lost. Its PDF is still stored locally.
            const local = await readStoredApplicationPdf(app);
            if (!local || sha256(local) !== archivedSha) {
              if (sha256(pdfBytes) !== archivedSha) {
                throw new QueueUnavailableError("Die archivierte PDF-Datei konnte nicht zugeordnet werden.");
              }
              await writeApplicationPdf(app.id, pdfBytes);
            }
          }
          await markArchived(app);
        } catch (error) {
          const message =
            error instanceof QueueUnavailableError
              ? error.message
              : "Die Antragsdatenbank ist derzeit nicht erreichbar.";
          return NextResponse.json(
            {
              error:
                message +
                " Der Antrag wurde noch nicht bestätigt. Bitte versuchen Sie es erneut.",
            },
            { status: 503 }
          );
        }
      }

      let emailSent = !!app.confirmationEmailSent;
      let emailError: string | undefined;
      if (!emailSent) {
        const emailResult = await sendAdmissionConfirmationEmail(app);
        emailSent = emailResult.ok;
        if (emailResult.ok) {
          await markConfirmationEmailSent(app);
        } else {
          emailError =
            emailResult.reason === "missing_api_key"
              ? "E-Mail-Versand ist derzeit nicht konfiguriert."
              : emailResult.reason === "missing_email"
                ? "Keine E-Mail-Adresse im Antrag."
                : "Die Bestätigungs-E-Mail konnte nicht gesendet werden. Ihr Antrag ist vollständig gespeichert.";
        }
      }

      return NextResponse.json({ ok: true, emailSent, emailError });
    });
  } catch (err) {
    console.error("[confirmation/store-pdf]", err instanceof Error ? err.name : "error");
    return NextResponse.json({ error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
