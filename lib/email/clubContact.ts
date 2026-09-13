import { CLUB_INBOX_EMAIL } from "@/lib/email/config";

/** Vereinskontakt — für E-Mails und Bestätigungsseite */
export const CLUB_CONTACT = {
  name: "F.C. Arminia Tegel 1977 e.V.",
  street: "Berliner Straße 71",
  postalCode: "13507",
  city: "Berlin-Tegel",
  phone: "+49 (0)30 - 948 764 60",
  mobile: "+49 (0)151 - 677 98 145",
  email: CLUB_INBOX_EMAIL,
} as const;

export function formatClubContactBlock(): string {
  return [
    CLUB_CONTACT.name,
    `${CLUB_CONTACT.street}, ${CLUB_CONTACT.postalCode} ${CLUB_CONTACT.city}`,
    `Tel.: ${CLUB_CONTACT.phone}`,
    `Mobil: ${CLUB_CONTACT.mobile}`,
    `E-Mail: ${CLUB_CONTACT.email}`,
  ].join("\n");
}
