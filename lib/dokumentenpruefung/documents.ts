/**
 * TEMPORARY — internal Eintrittsmappe verification only.
 * Remove this module with the /dokumentenpruefung route when testing is done.
 */

export type VerificationRenderMode = "styled" | "scan" | "fillable-pdf";

export type VerificationDocument = {
  id: string;
  title: string;
  pageCount: number;
  /** 1-indexed page numbers from the original Eintrittsmappe PDF */
  sourcePages: number[];
  renderMode: VerificationRenderMode;
  pdfPath?: string;
  note?: string;
};

const PDF_BASE = "/assets/dokumentenpruefung/pdfs";
const PAGE_BASE = "/assets/dokumentenpruefung/pages";

export const VERIFICATION_DOCUMENTS: VerificationDocument[] = [
  {
    id: "checkliste",
    title: "Checkliste für die Anmeldung",
    pageCount: 1,
    sourcePages: [1],
    renderMode: "styled",
  },
  {
    id: "eintrittsformular",
    title: "Eintrittsformular F.C. Arminia Tegel 1977 e.V.",
    pageCount: 1,
    sourcePages: [2],
    renderMode: "styled",
  },
  {
    id: "datenschutz-art13",
    title: "Informationen zur Datenverarbeitung gemäß Art. 13 DSGVO zum Mitgliedsvertrag",
    pageCount: 1,
    sourcePages: [3],
    renderMode: "styled",
    note: "In der physischen Eintrittsmappe teilt sich Seite 3 dieses Dokument mit dem Beginn der Erklärung Mitglied zum Datenschutz (unten auf derselben Seite).",
  },
  {
    id: "datenschutz-einwilligungen",
    title: "Erklärung Mitglied zum Datenschutz / Einwilligungen",
    pageCount: 2,
    sourcePages: [3, 4],
    renderMode: "styled",
    note: "Seite 3 der Eintrittsmappe enthält den Beginn dieser Erklärung. Seite 4 ist die Fortsetzung.",
  },
  {
    id: "satzung",
    title: "Satzung F.C. Arminia Tegel 1977 e.V.",
    pageCount: 8,
    sourcePages: [5, 6, 7, 8, 9, 10, 11, 12],
    renderMode: "styled",
  },
  {
    id: "beitragszahlung",
    title: "Beitragszahlung (SEPA-Lastschriftmandat)",
    pageCount: 1,
    sourcePages: [13],
    renderMode: "styled",
  },
  {
    id: "beitragsordnung",
    title: "Beitragsordnung 2026",
    pageCount: 3,
    sourcePages: [14, 15, 16],
    renderMode: "styled",
  },
  {
    id: "bfv-einverstaendnis-foto",
    title: "BFV — Einverständniserklärung Foto-Upload (Seiten 1–3)",
    pageCount: 3,
    sourcePages: [17, 18, 19],
    renderMode: "fillable-pdf",
    pdfPath: `${PDF_BASE}/bfv-einverstaendnis-foto.pdf`,
    note: "Neue BFV-Vorlage — ersetzt die frühere Einverständniserklärung (S. 1–2) und Zusatzoption (S. 3).",
  },
  {
    id: "bfv-anmeldeformular",
    title: "BFV — Anmeldeformular / Spielberechtigung",
    pageCount: 1,
    sourcePages: [20],
    renderMode: "fillable-pdf",
    pdfPath: `${PDF_BASE}/bfv-anmeldeformular.pdf`,
    note: "Neue BFV-Vorlage — ersetzt den früheren Antrag auf Erteilung einer Spielberechtigung. Alle Felder außer der Unterschrift des Spielers / der Spielerin trägt der Verein ein.",
  },
  {
    id: "vereinsregeln",
    title: "Hinweise und Vereinsregeln für Teammitglieder",
    pageCount: 2,
    sourcePages: [21, 22],
    renderMode: "styled",
  },
];

export function pageImagePath(pageNumber: number): string {
  return `${PAGE_BASE}/page-${String(pageNumber).padStart(2, "0")}.jpg`;
}

export function getVerificationDocument(id: string): VerificationDocument | undefined {
  return VERIFICATION_DOCUMENTS.find((d) => d.id === id);
}

/** Styled club documents available for member download in Spieleraufnahme */
export const MEMBER_VERIFICATION_DOC_IDS = [
  "satzung",
  "beitragsordnung",
  "vereinsregeln",
] as const;

export type MemberVerificationDocId = (typeof MEMBER_VERIFICATION_DOC_IDS)[number];

export function admissionExportRootId(verificationId: string): string {
  return `admission-doc-export-${verificationId}`;
}
