export type ApplicationStatus =
  | "draft"
  | "in_bearbeitung"
  | "submitted"
  | "pending_trainer_approval"
  | "trainer_approved"
  | "trainer_rejected"
  | "pending_board_approval"
  | "board_approved"
  | "board_rejected"
  | "registered";

export type Gender = "m" | "w" | "d";

export type BeitragFrequency = "monatlich" | "halbjaehrlich" | "jaehrlich";

export type SpielrechtArt =
  | "erstausstellung"
  | "wiedereintritt"
  | "vereinswechsel"
  | "personendatenaenderung"
  | "sonstiges";

export type DocumentType =
  | "passfoto"
  | "geburtsurkunde"
  | "ausweiskopie"
  | "meldebescheinigung"
  | "passkopie"
  | "kuendigungsbestaetigung";

export type WizardStepId =
  | "persoenliche_daten"
  | "vereinsaufnahme"
  | "datenschutz"
  | "beitragszahlung"
  | "dokumente_unterschriften"
  | "bfv_unterlagen"
  | "review";

export interface GuardianSection {
  vorname: string;
  nachname: string;
  verhaeltnis: string;
  telefon: string;
  email?: string;
  adresseGleich: boolean;
  strasse?: string;
  hausnummer?: string;
  plz?: string;
  ort?: string;
}

export interface NotfallKontakt {
  vorname?: string;
  nachname?: string;
  verhaeltnis?: string;
  telefon?: string;
}

export interface DocumentMeta {
  type: DocumentType;
  filename: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export type SignatureMethod = "zeichnen" | "hochladen" | "getippt";

export interface SignatureEntry {
  method: SignatureMethod;
  value: string;
  date: string;
}

export interface BfvTemplateSnapshot {
  id: string;
  name: string;
  version: string;
  signatureRequirements: { key: string; label: string }[];
}

export interface AuditEvent {
  at: string;
  actor: "parent" | "system" | "trainer" | "board";
  action: string;
  status?: ApplicationStatus;
  note?: string;
}

/** Flat application record — Arminia Connect spec aligned */
export interface AdmissionApplication {
  id: string;
  applicationNumber?: string;
  /** One-time token for PDF download / QR on confirmation page */
  confirmationToken?: string;
  /** Set after styled PDF bundle email was sent */
  confirmationEmailSent?: boolean;
  confirmationEmailSentAt?: string;
  /** Set once the application and every file are durably archived; the stored PDF is final from then on */
  archivedAt?: string;
  /** Random archive reference for the trainer QR code, without personal data */
  qrReference?: string;
  reviewToken: string;
  draftSecret: string;
  status: ApplicationStatus;
  currentStep: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;

  // Player
  vorname?: string;
  nachname?: string;
  geschlecht?: Gender;
  geburtsdatum?: string;
  geburtsort?: string;
  strasse?: string;
  hausnummer?: string;
  plz?: string;
  ort?: string;
  staatsangehoerigkeit?: string;
  telefon?: string;
  handy?: string;
  email?: string;

  guardians: Partial<GuardianSection>[];
  notfallkontakt?: NotfallKontakt;

  mannschaft?: string;
  eintrittsdatum?: string;
  istVereinswechsel?: boolean;
  bisherigerVerein?: string;
  bisherigeVereinsnummer?: string;
  austrittDatum?: string;
  letztesSpielDatum?: string;

  dsgvoKenntnisnahme?: boolean;
  dsgvoFernmeldegeheimnis?: boolean;
  dsgvoWahrheit?: boolean;
  dsgvoOrt?: string;
  dsgvoUnterschriftDatum?: string;
  werbeeinwilligung?: boolean;
  newsletterSocialMedia?: boolean;
  landessportbundWeitergabe?: boolean;
  fotoVeroeffentlichung?: boolean;
  bfvFotoNutzung?: "ja" | "nein";
  bfvZusatzoption?: "ja" | "nein";

  zahlungsweise?: BeitragFrequency;
  geldinstitut?: string;
  bic?: string;
  iban?: string;
  kontoinhaber?: string;

  spielrechtArt?: SpielrechtArt;
  passnummerAlt?: string;
  passnummerNeu?: string;

  documents: DocumentMeta[];
  signatures: Record<string, SignatureEntry>;
  bfvEingaben: Record<string, Record<string, string>>;
  bfvTemplatesSnapshot: BfvTemplateSnapshot[];

  satzungGelesen?: boolean;
  beitragsordnungGelesen?: boolean;
  vereinsregelnGelesen?: boolean;

  auditLog: AuditEvent[];
}

export type DraftPatchPayload = Partial<
  Omit<AdmissionApplication, "id" | "draftSecret" | "reviewToken" | "auditLog" | "notfallkontakt">
> & {
  /** Pass `null` to remove the optional emergency contact (JSON-safe clear). */
  notfallkontakt?: NotfallKontakt | null;
  /** Explicit removals. A plain documents list is ignored so a stale autosave cannot drop a finished upload. */
  removedDocumentTypes?: DocumentType[];
};

export type SubmitResponse = {
  applicationNumber: string;
  status: ApplicationStatus;
  confirmationToken: string;
  emailSent: boolean;
  recipientEmail?: string;
};
