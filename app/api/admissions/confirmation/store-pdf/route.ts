import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { writeApplicationPdf } from "@/lib/admissions/applicationPdfStorage";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import { markConfirmationEmailSent } from "@/lib/admissions/store";
import { sendAdmissionConfirmationEmail } from "@/lib/email/sendAdmissionConfirmation";

export const maxDuration = 120;

async function readPdfBytes(request: Request): Promise<{
  number: string;
  token: string;
  pdfBytes: Uint8Array;
} | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/pdf")) {
    const number = request.headers.get("x-application-number")?.trim();
    const token = request.headers.get("x-confirmation-token")?.trim();
    if (!number || !token) return null;
    const buffer = await request.arrayBuffer();
    if (!buffer.byteLength) return null;
    return { number, token, pdfBytes: new Uint8Array(buffer) };
  }

  const body = await request.json();
  const { number, token, pdfBase64 } = body as {
    number?: string;
    token?: string;
    pdfBase64?: string;
  };
  if (!number || !token || !pdfBase64) return null;
  return {
    number,
    token,
    pdfBytes: Uint8Array.from(Buffer.from(pdfBase64, "base64")),
  };
}

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const payload = await readPdfBytes(request);
    if (!payload) {
      return NextResponse.json({ error: "Unvollständige Anfrage." }, { status: 400 });
    }

    const { number, token, pdfBytes } = payload;

    const app = await getApplicationForConfirmationAccess(number, token);
    if (!app) {
      return NextResponse.json(
        { error: "Antrag nicht gefunden oder Zugang ungültig." },
        { status: 404 }
      );
    }

    await writeApplicationPdf(app.id, pdfBytes);

    let emailSent = !!app.confirmationEmailSent;
    let emailError: string | undefined;

    if (!emailSent) {
      const emailResult = await sendAdmissionConfirmationEmail(app, pdfBytes);
      emailSent = emailResult.ok;
      if (emailResult.ok) {
        await markConfirmationEmailSent(app.id);
      } else {
        emailError =
          emailResult.reason === "missing_api_key"
            ? "E-Mail-Versand ist nicht konfiguriert (RESEND_API_KEY fehlt)."
            : emailResult.reason === "missing_email"
              ? "Keine E-Mail-Adresse im Antrag."
              : emailResult.detail ?? "E-Mail konnte nicht gesendet werden.";
      }
    }

    return NextResponse.json({ ok: true, emailSent, emailError });
  } catch (err) {
    console.error("[confirmation/store-pdf]", err);
    return NextResponse.json({ error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
