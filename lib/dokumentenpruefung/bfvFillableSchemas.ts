/** Field schemas for BFV PDFs without native AcroForm fields. */

export type FillableFieldType = "text" | "date" | "textarea" | "select" | "checkbox";

export type FillablePlacement = {
  page: number;
  x: number;
  y: number;
  size?: number;
  maxWidth?: number;
};

export type FillableField = {
  id: string;
  label: string;
  type: FillableFieldType;
  section?: string;
  pageHint?: number;
  defaultValue?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  placement?: FillablePlacement;
};

export type FillablePdfSchema = {
  id: string;
  title: string;
  fields: FillableField[];
  /** Shown when the Verein completes the form — user only signs. */
  clubFillsNote?: string;
};

const CLUB = "F.C. Arminia Tegel 1977 e.V.";

export const BFV_EINVERSTAENDNIS_FOTO_SCHEMA: FillablePdfSchema = {
  id: "bfv-einverstaendnis-foto",
  title: "Einverständniserklärung Foto-Upload",
  fields: [
    {
      id: "spielerDaten",
      label: "Vor- und Nachname, Geburtsdatum",
      type: "text",
      section: "Seite 1 — Einverständniserklärung",
      pageHint: 1,
      placement: { page: 0, x: 72, y: 615, size: 9, maxWidth: 450 },
    },
    {
      id: "anschrift",
      label: "Anschrift (optional)",
      type: "text",
      section: "Seite 1 — Einverständniserklärung",
      pageHint: 1,
      placeholder: "Straße, Hausnummer, PLZ, Ort",
      placement: { page: 0, x: 72, y: 590, size: 9, maxWidth: 450 },
    },
    {
      id: "fotoEinwilligung",
      label: "Einwilligung Foto-Speicherung (Pflicht)",
      type: "select",
      section: "Seite 1 — Einverständniserklärung",
      pageHint: 1,
      options: [
        { value: "ja", label: "Ja — einverstanden" },
        { value: "nein", label: "Nein" },
      ],
      placement: { page: 0, x: 72, y: 320, size: 9 },
    },
    {
      id: "ortDatum1",
      label: "Ort, Datum",
      type: "text",
      section: "Seite 1 — Unterschrift",
      pageHint: 1,
      placeholder: "Berlin, TT.MM.JJJJ",
      placement: { page: 0, x: 72, y: 145, size: 9, maxWidth: 200 },
    },
    {
      id: "unterschriftSpieler1",
      label: "Unterschrift Spieler/in",
      type: "text",
      section: "Seite 1 — Unterschrift",
      pageHint: 1,
      placement: { page: 0, x: 72, y: 115, size: 9, maxWidth: 220 },
    },
    {
      id: "unterschriftEG1",
      label: "Unterschrift Erziehungsberechtigte/r (bei Minderjährigen)",
      type: "text",
      section: "Seite 1 — Unterschrift",
      pageHint: 1,
      placement: { page: 0, x: 300, y: 115, size: 9, maxWidth: 220 },
    },
    {
      id: "vereinName",
      label: "Name des Vereins",
      type: "text",
      section: "Seite 3 — Freiwillige Zusatzoption",
      pageHint: 3,
      defaultValue: CLUB,
      placement: { page: 2, x: 72, y: 680, size: 9, maxWidth: 350 },
    },
    {
      id: "medienEinwilligung",
      label: "Freiwillige Medien-Einwilligung",
      type: "select",
      section: "Seite 3 — Freiwillige Zusatzoption",
      pageHint: 3,
      options: [
        { value: "ja", label: "Ja — einverstanden" },
        { value: "nein", label: "Nein" },
      ],
      placement: { page: 2, x: 72, y: 520, size: 9 },
    },
    {
      id: "ortDatum3",
      label: "Ort, Datum",
      type: "text",
      section: "Seite 3 — Unterschrift",
      pageHint: 3,
      placeholder: "Berlin, TT.MM.JJJJ",
      placement: { page: 2, x: 72, y: 145, size: 9, maxWidth: 200 },
    },
    {
      id: "unterschriftSpieler3",
      label: "Unterschrift Spieler/in",
      type: "text",
      section: "Seite 3 — Unterschrift",
      pageHint: 3,
      placement: { page: 2, x: 72, y: 115, size: 9, maxWidth: 220 },
    },
    {
      id: "unterschriftEG3",
      label: "Unterschrift Erziehungsberechtigte/r (bei Minderjährigen)",
      type: "text",
      section: "Seite 3 — Unterschrift",
      pageHint: 3,
      placement: { page: 2, x: 300, y: 115, size: 9, maxWidth: 220 },
    },
  ],
};

export const BFV_ANMELDE_SCHEMA: FillablePdfSchema = {
  id: "bfv-anmeldeformular",
  title: "BFV Anmeldeformular",
  clubFillsNote:
    "Alle Felder auf dem Anmeldeformular (Vereinsnummer, Passdaten, Name, Adresse, Mannschaft, Art der Spielberechtigung usw.) trägt der Verein zu einem späteren Zeitpunkt ein. Vom Antragsteller ist nur die Unterschrift des Spielers / der Spielerin erforderlich.",
  fields: [
    {
      id: "unterschriftSpieler",
      label: "Unterschrift Spieler/in",
      type: "text",
      section: "Unterschrift",
      placeholder: "Name zur Unterschrift",
      placement: { page: 0, x: 72, y: 90, size: 9, maxWidth: 220 },
    },
  ],
};

export const FILLABLE_PDF_SCHEMAS: Record<string, FillablePdfSchema> = {
  "bfv-einverstaendnis-foto": BFV_EINVERSTAENDNIS_FOTO_SCHEMA,
  "bfv-anmeldeformular": BFV_ANMELDE_SCHEMA,
};
