/**
 * PDF paths for Spieleraufnahme / legacy links.
 * Styled member documents (Satzung, Beitragsordnung, Vereinsregeln) are exported from
 * Dokumentenprüfung React components — see MemberVerificationDocument.
 */

const PDF = "/assets/dokumentenpruefung/pdfs";

export const ADMISSION_PDF = {
  eintrittsmappe: "/assets/documents/eintrittsmappe.pdf",
  /** @deprecated Styled version via Dokumentenprüfung — use verificationId "checkliste" */
  checkliste: `${PDF}/checkliste.pdf`,
  /** @deprecated Styled version via Dokumentenprüfung — use verificationId "eintrittsformular" */
  eintrittsformular: `${PDF}/eintrittsformular.pdf`,
  /** @deprecated Styled version via Dokumentenprüfung — use verificationId "datenschutz-art13" */
  datenschutzArt13: `${PDF}/datenschutz-art13.pdf`,
  /** @deprecated Styled version via Dokumentenprüfung — use verificationId "datenschutz-einwilligungen" */
  datenschutzEinwilligungen: `${PDF}/datenschutz-einwilligungen.pdf`,
  /** @deprecated Use MemberVerificationDocument / verificationId "satzung" */
  satzung: `${PDF}/satzung.pdf`,
  /** @deprecated Styled version via Dokumentenprüfung — use verificationId "beitragszahlung" */
  beitragszahlung: `${PDF}/beitragszahlung.pdf`,
  /** @deprecated Use MemberVerificationDocument / verificationId "beitragsordnung" */
  beitragsordnung: `${PDF}/beitragsordnung.pdf`,
  bfvEinverstaendnisFoto: `${PDF}/bfv-einverstaendnis-foto.pdf`,
  bfvAnmeldeformular: `${PDF}/bfv-anmeldeformular.pdf`,
  /** @deprecated Alte Eintrittsmappe-Scans — durch bfvEinverstaendnisFoto ersetzt */
  bfvEinverstaendnis: `${PDF}/bfv-einverstaendnis-foto.pdf`,
  /** @deprecated — in bfvEinverstaendnisFoto Seite 3 enthalten */
  bfvZusatzoption: `${PDF}/bfv-einverstaendnis-foto.pdf`,
  /** @deprecated — ersetzt durch bfvAnmeldeformular */
  bfvSpielberechtigung: `${PDF}/bfv-anmeldeformular.pdf`,
  vereinsregeln: `${PDF}/vereinsregeln.pdf`,
} as const;

/** @deprecated Use ADMISSION_PDF.satzung */
export const CLUB_SATZUNG_URL = ADMISSION_PDF.satzung;
/** @deprecated Use ADMISSION_PDF.beitragsordnung */
export const CLUB_BEITRAGSORDNUNG_URL = ADMISSION_PDF.beitragsordnung;
/** @deprecated Use ADMISSION_PDF.vereinsregeln */
export const CLUB_VEREINSREGELN_URL = ADMISSION_PDF.vereinsregeln;
/** @deprecated Use ADMISSION_PDF.eintrittsmappe */
export const CLUB_EINTRITTSMAPPE_URL = ADMISSION_PDF.eintrittsmappe;
