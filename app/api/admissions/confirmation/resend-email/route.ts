import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import { markConfirmationEmailSent, withApplicationLock } from "@/lib/admissions/store";
import { sendAdmissionConfirmationEmail } from "@/lib/email/sendAdmissionConfirmation";

const MIN_INTERVAL_MS = 60_000;

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const { number, token } = body as { number?: string; token?: string };

    if (!number || !token) {
      return NextResponse.json({ error: "Antragsnummer oder Zugangscode fehlt." }, { status: 400 });
    }

    const found = await getApplicationForConfirmationAccess(number, token);
    if (!found) {
      return NextResponse.json(
        { error: "Antrag nicht gefunden oder Zugang ungültig." },
        { status: 404 }
      );
    }

    return await withApplicationLock(found.id, async () => {
      const app = await getApplicationForConfirmationAccess(number, token);
      if (!app?.archivedAt) {
        return NextResponse.json(
          { error: "Der Antrag ist noch nicht vollständig gespeichert." },
          { status: 409 }
        );
      }
      const last = app.confirmationEmailSentAt ? Date.parse(app.confirmationEmailSentAt) : 0;
      if (Date.now() - last < MIN_INTERVAL_MS) {
        return NextResponse.json(
          { error: "Die Bestätigung wurde gerade erst gesendet. Bitte warten Sie eine Minute." },
          { status: 429 }
        );
      }

      const emailResult = await sendAdmissionConfirmationEmail(app);
      if (!emailResult.ok) {
        const message =
          emailResult.reason === "missing_api_key"
            ? "E-Mail-Versand ist derzeit nicht konfiguriert."
            : emailResult.reason === "missing_email"
              ? "Keine E-Mail-Adresse im Antrag hinterlegt."
              : "E-Mail konnte nicht gesendet werden.";
        return NextResponse.json({ error: message }, { status: 503 });
      }
      await markConfirmationEmailSent(app);
      return NextResponse.json({ ok: true, emailSent: true });
    });
  } catch (err) {
    console.error("[confirmation/resend-email]", err instanceof Error ? err.name : "error");
    return NextResponse.json({ error: "E-Mail konnte nicht gesendet werden." }, { status: 500 });
  }
}
