import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { readApplicationPdf } from "@/lib/admissions/applicationPdfStorage";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import { markConfirmationEmailSent } from "@/lib/admissions/store";
import { sendAdmissionConfirmationEmail } from "@/lib/email/sendAdmissionConfirmation";

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const { number, token } = body as { number?: string; token?: string };

    if (!number || !token) {
      return NextResponse.json({ error: "Antragsnummer oder Zugangscode fehlt." }, { status: 400 });
    }

    const app = await getApplicationForConfirmationAccess(number, token);
    if (!app) {
      return NextResponse.json(
        { error: "Antrag nicht gefunden oder Zugang ungültig." },
        { status: 404 }
      );
    }

    const pdf = await readApplicationPdf(app.id);
    if (!pdf) {
      return NextResponse.json(
        {
          error:
            "PDF ist noch nicht bereit. Bitte warten Sie, bis die Erstellung abgeschlossen ist, und versuchen Sie es erneut.",
        },
        { status: 404 }
      );
    }

    const emailResult = await sendAdmissionConfirmationEmail(app, new Uint8Array(pdf));
    if (!emailResult.ok) {
      const message =
        emailResult.reason === "missing_api_key"
          ? "E-Mail-Versand ist derzeit nicht konfiguriert."
          : emailResult.reason === "missing_email"
            ? "Keine E-Mail-Adresse im Antrag hinterlegt."
            : emailResult.detail ?? "E-Mail konnte nicht gesendet werden.";
      return NextResponse.json({ error: message }, { status: 503 });
    }

    await markConfirmationEmailSent(app.id);

    return NextResponse.json({
      ok: true,
      emailSent: true,
      recipientEmail: app.email,
    });
  } catch (err) {
    console.error("[confirmation/resend-email]", err);
    return NextResponse.json({ error: "E-Mail konnte nicht gesendet werden." }, { status: 500 });
  }
}
