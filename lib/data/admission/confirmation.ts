/** Copy for post-submit confirmation page and email */

import { formatClubContactBlock } from "@/lib/email/clubContact";

export const ADMISSION_CONFIRMATION_NEXT_STEPS = [
  "Speichern Sie die Antragsnummer und laden Sie die PDF-Kopie für Ihre Unterlagen herunter.",
  "Geben Sie die Antragsnummer Ihrer zuständigen Trainerin bzw. Ihrem zuständigen Trainer — z. B. beim nächsten Training oder per Nachricht.",
  "Der Trainer prüft den Antrag sportlich und gibt ihn frei oder lehnt ihn ab.",
  "Nach Freigabe durch den Trainer entscheidet der Vorstand über die Aufnahme in den Verein.",
  "Sie erhalten weitere Informationen vom Verein, sobald der Antrag bearbeitet wurde.",
] as const;

export const ADMISSION_EMAIL_NOREPLY_NOTICE =
  "Diese E-Mail wurde automatisch versendet (No-Reply). Bitte antworten Sie nicht auf diese Nachricht.";

export function buildAdmissionConfirmationEmailText(opts: {
  applicationNumber: string;
  playerName: string;
  confirmationUrl: string;
}): string {
  const { applicationNumber, playerName, confirmationUrl } = opts;
  return [
    "F.C. Arminia Tegel 1977 e.V. — Spieleraufnahme",
    "",
    ADMISSION_EMAIL_NOREPLY_NOTICE,
    "",
    "Guten Tag,",
    "",
    `Ihr Antrag zur Spieleraufnahme für ${playerName} wurde erfolgreich eingereicht.`,
    "",
    `Ihre Antragsnummer: ${applicationNumber}`,
    "",
    "Bitte bewahren Sie diese Nummer auf und geben Sie sie Ihrer zuständigen Trainerin bzw. Ihrem zuständigen Trainer bekannt — zum Beispiel beim nächsten Training.",
    "",
    "Nächste Schritte:",
    ...ADMISSION_CONFIRMATION_NEXT_STEPS.map((step, i) => `${i + 1}. ${step}`),
    "",
    "Bitte laden Sie die PDF-Kopie Ihres Antrags über die Bestätigungsseite herunter. Aus Datenschutzgründen wird die vollständige Antragsmappe nicht als E-Mail-Anhang versendet.",
    "",
    "Ihre persönliche Bestätigungsseite mit PDF-Kopie und QR-Code (bitte nicht weitergeben):",
    confirmationUrl,
    "",
    "QR-Hinweis für Ihre Trainerin bzw. Ihren Trainer:",
    `Antragsnummer ${applicationNumber}. Der QR-Code enthält nur eine zweckgebundene Referenz und keine persönlichen Angaben. Er liegt dieser E-Mail als Bilddatei bei.`,
    "",
    "Wichtiger Hinweis:",
    "Mit der Einreichung des Antrags wird noch keine Mitgliedschaft begründet. Der Antrag muss zunächst vom Trainer sportlich freigegeben und anschließend vom Vorstand genehmigt werden.",
    "",
    "Bei Fragen wenden Sie sich bitte an den Verein:",
    formatClubContactBlock(),
    "",
    "Mit sportlichen Grüßen",
    "F.C. Arminia Tegel 1977 e.V.",
  ].join("\n");
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"*".repeat(Math.max(1, local.length - visible.length))}@${domain}`;
}
