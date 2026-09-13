import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import type { AdmissionApplication, GuardianSection } from "@/lib/admissions/types";

export type BfvTemplateField = {
  key: string;
  label: string;
  sourcePath: string;
  type: "text" | "date" | "static";
};

export type BfvTemplate = {
  id: string;
  name: string;
  version: string;
  fields: BfvTemplateField[];
  signatureRequirements: { personRole: string; label: string }[];
};

export const BFV_FALLBACK_TEMPLATES: BfvTemplate[] = [
  {
    id: "bfv_einverstaendnis",
    name: "BFV Einverständniserklärung des Mitglieds",
    version: "2026.1",
    fields: [
      { key: "spielerName", label: "Name Spieler/in", sourcePath: "spielerName", type: "text" },
      { key: "geburtsdatum", label: "Geburtsdatum", sourcePath: "geburtsdatum", type: "date" },
      { key: "adresse", label: "Adresse", sourcePath: "adresse", type: "text" },
      {
        key: "fotoEinverstaendnis",
        label: "Foto-Einverständnis",
        sourcePath: "bfvFotoNutzung",
        type: "text",
      },
    ],
    signatureRequirements: [
      { personRole: "spieler", label: "Spieler/in" },
      { personRole: "erziehungsberechtigter_0", label: "Erziehungsberechtigte/r 1" },
    ],
  },
  {
    id: "bfv_zusatzoption",
    name: "BFV Freiwillige Zusatzoption",
    version: "2026.1",
    fields: [
      { key: "spielerName", label: "Name Spieler/in", sourcePath: "spielerName", type: "text" },
      { key: "zusatzoption", label: "Zusatzoption", sourcePath: "bfvZusatzoption", type: "text" },
    ],
    signatureRequirements: [
      { personRole: "spieler", label: "Spieler/in" },
      { personRole: "erziehungsberechtigter_0", label: "Erziehungsberechtigte/r 1" },
    ],
  },
  {
    id: "bfv_spielberechtigung",
    name: "BFV Antrag auf Erteilung einer Spielberechtigung (Spielerpass)",
    version: "2026.1",
    fields: [],
    signatureRequirements: [{ personRole: "spieler", label: "Unterschrift des Spielers" }],
  },
];

const CLUB_NAME = "F.C. Arminia Tegel 1977 e.V.";

export function resolveFieldValue(app: Partial<AdmissionApplication>, sourcePath: string): string {
  switch (sourcePath) {
    case "spielerName":
      return [app.vorname, app.nachname].filter(Boolean).join(" ");
    case "adresse":
      return `${app.strasse ?? ""} ${app.hausnummer ?? ""}, ${app.plz ?? ""} ${app.ort ?? ""}`
        .replace(/\s+/g, " ")
        .trim();
    case "vereinName":
      return CLUB_NAME;
    case "mannschaft":
      return getMannschaftForBirthdate(app.geburtsdatum);
    case "guardian0Name": {
      const g = app.guardians?.[0];
      return g ? [g.vorname, g.nachname].filter(Boolean).join(" ") : "";
    }
    case "bfvFotoNutzung":
      return app.bfvFotoNutzung ?? "";
    case "bfvZusatzoption":
      return app.bfvZusatzoption ?? "";
    default: {
      const val = (app as Record<string, unknown>)[sourcePath];
      return val != null ? String(val) : "";
    }
  }
}

export function resolveSignatureRequirements(
  requirements: BfvTemplate["signatureRequirements"],
  app: Partial<AdmissionApplication>
): { key: string; label: string }[] {
  const minor = isMinor(app.geburtsdatum);
  const guardians = app.guardians ?? [];

  return requirements
    .map((req) => {
      if (req.personRole === "spieler") return { key: "spieler", label: req.label };
      const match = req.personRole.match(/^erziehungsberechtigter_(\d+)$/);
      if (match) {
        const idx = Number(match[1]);
        if (!minor || !guardians[idx]?.nachname) return null;
        return { key: `eg_${idx}`, label: req.label };
      }
      return null;
    })
    .filter((r): r is { key: string; label: string } => r !== null);
}

function isMinor(geburtsdatum?: string): boolean {
  if (!geburtsdatum) return false;
  const birth = new Date(geburtsdatum);
  if (Number.isNaN(birth.getTime())) return false;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age < 18;
}

export function guardianDisplayName(g: Partial<GuardianSection>): string {
  return [g.vorname, g.nachname].filter(Boolean).join(" ");
}
