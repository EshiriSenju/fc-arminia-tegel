import { Resend } from "resend";
import { buildAdmissionConfirmationEmailText } from "@/lib/data/admission/confirmation";
import { applicationPdfFilename } from "@/lib/admissions/applicationPdfFilename";
import type { AdmissionApplication } from "@/lib/admissions/types";
import { getAdmissionNoreplyFromAddress } from "@/lib/email/config";

export type SendAdmissionConfirmationResult =
  | { ok: true; messageId?: string }
  | { ok: false; reason: "missing_api_key" | "missing_email" | "send_failed"; detail?: string };

function playerName(app: AdmissionApplication): string {
  return [app.vorname, app.nachname].filter(Boolean).join(" ").trim() || "Spieler/in";
}

export async function sendAdmissionConfirmationEmail(
  app: AdmissionApplication,
  pdfBytes: Uint8Array
): Promise<SendAdmissionConfirmationResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: "missing_api_key" };
  }

  const to = app.email?.trim();
  if (!to) {
    return { ok: false, reason: "missing_email" };
  }

  const applicationNumber = app.applicationNumber ?? "Antrag";
  const text = buildAdmissionConfirmationEmailText({
    applicationNumber,
    playerName: playerName(app),
  });

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: getAdmissionNoreplyFromAddress(),
    to,
    subject: `[No-Reply] Spieleraufnahme eingereicht — ${applicationNumber}`,
    text,
    attachments: [
      {
        filename: applicationPdfFilename(app),
        content: Buffer.from(pdfBytes).toString("base64"),
      },
    ],
  });

  if (error) {
    console.error("[sendAdmissionConfirmation]", error);
    return { ok: false, reason: "send_failed", detail: error.message };
  }

  return { ok: true, messageId: data?.id };
}
