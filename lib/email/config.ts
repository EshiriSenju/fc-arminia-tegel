/** Server-side email configuration for Resend (never import from client components). */

export const CLUB_INBOX_EMAIL = "geschaeftsstelle.Arminia-Tegel77@outlook.com";

export const RESEND_FROM_ADDRESS =
  "F.C. Arminia Tegel <website@arminia-tegel77.de>";

export const CLUB_WEBSITE_DOMAIN = "arminia-tegel77.de";

export function getContactEmail(): string {
  return process.env.CONTACT_EMAIL ?? CLUB_INBOX_EMAIL;
}

export function getResendFromAddress(): string {
  return process.env.RESEND_FROM ?? RESEND_FROM_ADDRESS;
}

/** From address for automated Spieleraufnahme mails (No-Reply) */
export function getAdmissionNoreplyFromAddress(): string {
  const from = getResendFromAddress();
  const match = from.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return `F.C. Arminia Tegel (No-Reply) <${match[2]}>`;
  }
  return `F.C. Arminia Tegel (No-Reply) <${from}>`;
}
