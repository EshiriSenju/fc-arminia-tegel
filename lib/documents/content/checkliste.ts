import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";

export const CHECKLISTE_BLOCKS: DocumentBlock[] = [
  { type: "title", text: "Checkliste für die Anmeldung", style: "titleMd", align: "center" },
  { type: "paragraph", text: "Hast Du alles?" },
  { type: "formLine", label: "Mannschaft..........................................................." },
  { type: "formLine", label: "Trainer..............................................................." },
  { type: "paragraph", text: "Bitte folgende Formulare ausgefüllt und unterzeichnet zurückgeben:" },
  {
    type: "bulletList",
    items: [
      "⚽ Eintrittsformular F.C. Arminia Tegel 1977 e.V.",
      "⚽ Eintrittsformular (Informationen zum Datenschutz gemäß Art. 13 DSGVO zum Mitgliedvertrag",
      "⚽ Beitragszahlung",
      "⚽ BFV Einverständniserklärung Foto-Upload (Seiten 1–3)",
      "⚽ BFV Anmeldeformular / Spielberechtigung (Unterschrift des Spielers / der Spielerin — übrige Angaben trägt der Verein ein)",
    ],
  },
  {
    type: "paragraph",
    text: "Spieler die das 10 Lebensjahr vollendet haben und nicht in Deutschland geboren sind, reichen zu den oben benannten Unterlagen bitte noch folgende Formulare ein:",
  },
  {
    type: "bulletList",
    items: [
      "⚽ Checkliste zur Anmeldung von Spielern mit ausländischer Staatsangehörigkeit",
      "⚽ eine polizeiliche Meldebescheinigung",
    ],
  },
  { type: "paragraph", text: "Für die Anmeldung beim Berliner Fußball Verband benötigen wir zusätzlich:" },
  {
    type: "bulletList",
    items: [
      "⚽ ein Passfoto",
      "⚽ eine Kopie der Geburtsurkunde (im Jugendbereich)",
      "⚽ im Seniorenbereich eine Kopie vom Ausweis und ein Passfoto",
    ],
  },
  {
    type: "paragraph",
    text: "Die Satzung von Verein, Hinweise und Vereinsregeln sowie die Beitragsordnung sind zum eigenen Verbleib.",
  },
];

export const checklisteDefinition: DocumentDefinition = {
  id: "checkliste",
  showCrest: true,
  getBlocks: () => CHECKLISTE_BLOCKS,
};
