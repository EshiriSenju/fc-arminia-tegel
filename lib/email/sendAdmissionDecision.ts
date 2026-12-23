import { localMailOnly, writeLocalMailSink } from "@/lib/email/localMailSink";

const TEMPLATES = {
  accepted: {
    subject: "Aufnahme bestätigt – F.C. Arminia Tegel",
    text: "Willkommen bei F.C. Arminia Tegel 1977 e.V.\n\nIhr Aufnahmeantrag wurde angenommen. Wir freuen uns, Sie im Verein begrüßen zu dürfen.",
  },
  rejected: {
    subject: "Aufnahmeantrag – F.C. Arminia Tegel",
    text: "Vielen Dank für Ihr Interesse an F.C. Arminia Tegel 1977 e.V.\n\nDer Aufnahmeantrag konnte leider nicht angenommen werden.",
  },
} as const;

export async function sendAdmissionDecisionEmail(
  to: string,
  decision: "accepted" | "rejected"
): Promise<"delivered" | "failed"> {
  if (!to) return "failed";
  if (process.env.ADMISSIONS_FORCE_MAIL_FAILURE === "true") {
    return "failed";
  }
  if (!localMailOnly()) {
    return "failed";
  }
  try {
    await writeLocalMailSink({
      to,
      subject: TEMPLATES[decision].subject,
      text: TEMPLATES[decision].text,
    });
    return "delivered";
  } catch {
    return "failed";
  }
}

export function applicantEmail(payload: Record<string, unknown>): string {
  const guardians = payload.guardians;
  if (Array.isArray(guardians) && guardians[0] && typeof guardians[0] === "object") {
    const email = String((guardians[0] as { email?: string }).email || "").trim();
    if (email) return email;
  }
  return String(payload.email || "").trim();
}
