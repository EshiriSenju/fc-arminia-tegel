import { Resend } from "resend";
import { getSiteUrl } from "@/lib/admissions/confirmationAccess";
import { confirmationQrPng } from "@/lib/admissions/confirmationQr";
import { buildAdmissionConfirmationEmailText } from "@/lib/data/admission/confirmation";
import type { AdmissionApplication } from "@/lib/admissions/types";
import { getAdmissionNoreplyFromAddress } from "@/lib/email/config";
import { localMailOnly, writeLocalMailSink } from "@/lib/email/localMailSink";

export type SendAdmissionConfirmationResult =
  | { ok: true; messageId?: string }
  | { ok: false; reason: "missing_api_key" | "missing_email" | "send_failed" };

function playerName(app: AdmissionApplication): string {
  return [app.vorname, app.nachname].filter(Boolean).join(" ").trim() || "Spieler/in";
}

export async function sendAdmissionConfirmationEmail(
  app: AdmissionApplication
): Promise<SendAdmissionConfirmationResult> {
  const to = app.email?.trim();
  if (!to) {
    return { ok: false, reason: "missing_email" };
  }

  const applicationNumber = app.applicationNumber ?? "Antrag";
  const subject = `[No-Reply] Spieleraufnahme eingereicht — ${applicationNumber}`;

  try {
    const link = `${getSiteUrl()}/spieleraufnahme/bestaetigung?${new URLSearchParams({
      number: applicationNumber,
      token: app.confirmationToken ?? "",
    })}`;
    const text = buildAdmissionConfirmationEmailText({
      applicationNumber,
      playerName: playerName(app),
      confirmationUrl: link,
    });
    const qr = { filename: `QR-${applicationNumber}.png`, content: await confirmationQrPng(app) };

    if (localMailOnly()) {
      await writeLocalMailSink({
        to,
        subject,
        text,
        attachments: [{ ...qr, contentType: "image/png" }],
      });
      return { ok: true, messageId: "local-mail-sink" };
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return { ok: false, reason: "missing_api_key" };
    }
    const { data, error } = await new Resend(apiKey).emails.send({
      from: getAdmissionNoreplyFromAddress(),
      to,
      subject,
      text,
      attachments: [qr],
    });
    if (error) {
      console.error("[sendAdmissionConfirmation]", error.name);
      return { ok: false, reason: "send_failed" };
    }
    return { ok: true, messageId: data?.id };
  } catch (error) {
    console.error("[sendAdmissionConfirmation]", error instanceof Error ? error.name : "error");
    return { ok: false, reason: "send_failed" };
  }
}
