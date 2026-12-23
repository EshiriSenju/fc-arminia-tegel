import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import { BFV_FALLBACK_TEMPLATES, resolveSignatureRequirements } from "@/lib/admissions/bfvTemplates";
import type { AdmissionApplication, DocumentType, WizardStepId } from "@/lib/admissions/types";

export const STEPS: { id: WizardStepId; label: string; number: number }[] = [
  { id: "persoenliche_daten", label: "Persönliche Daten", number: 1 },
  { id: "vereinsaufnahme", label: "Vereinsaufnahme", number: 2 },
  { id: "datenschutz", label: "Datenschutz", number: 3 },
  { id: "beitragszahlung", label: "Beitragszahlung", number: 4 },
  { id: "dokumente_unterschriften", label: "Dokumente & Unterschriften", number: 5 },
  { id: "bfv_unterlagen", label: "BFV-Unterlagen", number: 6 },
  { id: "review", label: "Kontrolle & Abschluss", number: 7 },
];

export const STATUS_LABELS: Record<string, string> = {
  draft: "Entwurf",
  in_bearbeitung: "In Bearbeitung",
  pending_trainer_approval: "Eingereicht",
  submitted: "Eingereicht",
};

export function getAge(geburtsdatum?: string): number | null {
  if (!geburtsdatum) return null;
  const birth = new Date(geburtsdatum);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export function isMinor(geburtsdatum?: string): boolean {
  const age = getAge(geburtsdatum);
  return age != null && age < 18;
}

export function isAdult(geburtsdatum?: string): boolean {
  const age = getAge(geburtsdatum);
  return age != null && age >= 18;
}

export function isInternational(app: Partial<AdmissionApplication>): boolean {
  const n = app.staatsangehoerigkeit?.trim();
  return !!n && n !== "Deutsch";
}

export function isValidIban(iban: string): boolean {
  return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban.replace(/\s/g, "").toUpperCase());
}

export function isValidEmail(email?: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email ?? "").trim());
}

export function isValidBic(bic: string): boolean {
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic.replace(/\s/g, "").toUpperCase());
}

export function getSignature(
  app: Partial<AdmissionApplication>,
  key: string
): AdmissionApplication["signatures"][string] | undefined {
  return app.signatures?.[key];
}

export function hasSignature(app: Partial<AdmissionApplication>, key: string): boolean {
  const sig = getSignature(app, key);
  return !!sig?.value;
}

export function hasDocument(app: Partial<AdmissionApplication>, type: DocumentType): boolean {
  return (app.documents ?? []).some((d) => d.type === type);
}

export function requiredSignatureKeys(app: Partial<AdmissionApplication>): string[] {
  const keys = ["spieler"];
  if (isMinor(app.geburtsdatum)) {
    keys.push("eg_0");
    if ((app.guardians?.length ?? 0) > 1 && app.guardians?.[1]?.nachname) {
      keys.push("eg_1");
    }
  }
  return keys;
}

export function canNavigateToStep(
  target: WizardStepId,
  app: Partial<AdmissionApplication>
): boolean {
  const targetIdx = STEPS.findIndex((s) => s.id === target);
  if (targetIdx < 0) return false;
  for (let i = 0; i < targetIdx; i++) {
    if (!isStepComplete(STEPS[i].id, app)) return false;
  }
  return true;
}

export function isStepComplete(
  step: WizardStepId,
  app: Partial<AdmissionApplication>
): boolean {
  switch (step) {
    case "persoenliche_daten": {
      const base =
        !!app.vorname?.trim() &&
        !!app.nachname?.trim() &&
        !!app.geburtsdatum &&
        !!app.strasse?.trim() &&
        !!app.hausnummer?.trim() &&
        !!app.plz?.trim() &&
        !!app.ort?.trim() &&
        !!app.staatsangehoerigkeit?.trim() &&
        isValidEmail(app.email) &&
        (!!(app.handy?.trim()) || !!(app.telefon?.trim()));
      if (!base) return false;
      if (!isMinor(app.geburtsdatum)) return true;
      const g = app.guardians?.[0];
      return !!(
        g?.vorname?.trim() &&
        g?.nachname?.trim() &&
        g?.telefon?.trim() &&
        g?.verhaeltnis?.trim()
      );
    }
    case "vereinsaufnahme":
      if (!app.eintrittsdatum) return false;
      if (!getMannschaftForBirthdate(app.geburtsdatum)) return false;
      if (app.istVereinswechsel) return !!app.bisherigerVerein?.trim();
      return true;
    case "datenschutz":
      return (
        !!app.dsgvoKenntnisnahme &&
        !!app.dsgvoFernmeldegeheimnis &&
        !!app.dsgvoWahrheit &&
        !!app.dsgvoOrt?.trim() &&
        !!app.dsgvoUnterschriftDatum &&
        requiredSignatureKeys(app).every((k) => hasSignature(app, k))
      );
    case "beitragszahlung":
      return !!(
        app.zahlungsweise &&
        app.geldinstitut?.trim() &&
        app.bic?.trim() &&
        app.iban?.trim() &&
        app.kontoinhaber?.trim() &&
        isValidBic(app.bic) &&
        isValidIban(app.iban)
      );
    case "dokumente_unterschriften": {
      if (!hasDocument(app, "passfoto")) return false;
      if (isAdult(app.geburtsdatum)) {
        if (!hasDocument(app, "ausweiskopie")) return false;
      } else if (!hasDocument(app, "geburtsurkunde")) {
        return false;
      }
      if (isInternational(app)) {
        if (!hasDocument(app, "meldebescheinigung") || !hasDocument(app, "passkopie")) {
          return false;
        }
      }
      if (!app.vereinsregelnGelesen) return false;
      return requiredSignatureKeys(app).every((k) => hasSignature(app, k));
    }
    case "bfv_unterlagen": {
      if (app.bfvFotoNutzung !== "ja") return false;
      for (const tpl of BFV_FALLBACK_TEMPLATES) {
        const reqs = resolveSignatureRequirements(tpl.signatureRequirements, app);
        if (!reqs.every((r) => hasSignature(app, r.key))) return false;
      }
      return true;
    }
    case "review":
      return (
        !!app.satzungGelesen &&
        !!app.beitragsordnungGelesen &&
        !!app.vereinsregelnGelesen
      );
    default:
      return false;
  }
}

export function getSubmitStatus(app: Partial<AdmissionApplication>): {
  ready: boolean;
  incompleteStepIds: WizardStepId[];
  missingReviewAcks: boolean;
} {
  const incompleteStepIds = STEPS.slice(0, 6)
    .filter((s) => !isStepComplete(s.id, app))
    .map((s) => s.id);
  const missingReviewAcks = !(
    app.satzungGelesen &&
    app.beitragsordnungGelesen &&
    app.vereinsregelnGelesen
  );
  return {
    ready: incompleteStepIds.length === 0 && !missingReviewAcks,
    incompleteStepIds,
    missingReviewAcks,
  };
}

export function canSubmit(app: Partial<AdmissionApplication>): boolean {
  return getSubmitStatus(app).ready;
}

export function getProgress(app: Partial<AdmissionApplication>): number {
  const done = STEPS.filter((s) => isStepComplete(s.id, app)).length;
  return Math.round((done / STEPS.length) * 100);
}

export const SPIELRECHT_LABELS: Record<string, string> = {
  erstausstellung: "Erstausstellung",
  wiedereintritt: "Wiedereintritt",
  vereinswechsel: "Vereinswechsel",
  personendatenaenderung: "Personendatenänderung",
  sonstiges: "Sonstiges",
};

export const ZAHLUNGSWEISE_LABELS: Record<string, string> = {
  monatlich: "Monatlich",
  halbjaehrlich: "Halbjährlich",
  jaehrlich: "Jährlich",
};
