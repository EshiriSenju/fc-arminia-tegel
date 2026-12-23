import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import {
  BFV_FALLBACK_TEMPLATES,
  resolveSignatureRequirements,
} from "@/lib/admissions/bfvTemplates";
import {
  hasDocument,
  hasSignature,
  isAdult,
  isInternational,
  isMinor,
  isStepComplete,
  isValidBic,
  isValidEmail,
  isValidIban,
  requiredSignatureKeys,
  STEPS,
} from "@/lib/admissions/application";
import type { AdmissionApplication, WizardStepId } from "@/lib/admissions/types";

export type FieldErrors = Record<string, string>;

export function fieldError(errors: FieldErrors | undefined, key: string): string | undefined {
  return errors?.[key];
}

function sigKey(key: string): string {
  return `sig_${key}`;
}

function docKey(type: string): string {
  return `doc_${type}`;
}

export function getStepFieldErrors(
  step: WizardStepId,
  app: Partial<AdmissionApplication>
): FieldErrors {
  const errors: FieldErrors = {};

  switch (step) {
    case "persoenliche_daten":
      if (!app.nachname?.trim()) errors.nachname = "Pflichtfeld";
      if (!app.vorname?.trim()) errors.vorname = "Pflichtfeld";
      if (!app.geburtsdatum) errors.geburtsdatum = "Pflichtfeld";
      if (!app.strasse?.trim()) errors.strasse = "Pflichtfeld";
      if (!app.hausnummer?.trim()) errors.hausnummer = "Pflichtfeld";
      if (!app.plz?.trim()) errors.plz = "Pflichtfeld";
      if (!app.ort?.trim()) errors.ort = "Pflichtfeld";
      if (!app.staatsangehoerigkeit?.trim()) errors.staatsangehoerigkeit = "Pflichtfeld";
      if (!app.email?.trim()) errors.email = "Pflichtfeld";
      else if (!isValidEmail(app.email)) errors.email = "Ungültige E-Mail-Adresse";
      if (!app.handy?.trim() && !app.telefon?.trim()) {
        errors.kontakt = "Handy oder Telefon erforderlich";
      }
      if (isMinor(app.geburtsdatum)) {
        const g = app.guardians?.[0];
        if (!g?.vorname?.trim()) errors.guardian_0_vorname = "Pflichtfeld";
        if (!g?.nachname?.trim()) errors.guardian_0_nachname = "Pflichtfeld";
        if (!g?.telefon?.trim()) errors.guardian_0_telefon = "Pflichtfeld";
        if (!g?.verhaeltnis?.trim()) errors.guardian_0_verhaeltnis = "Pflichtfeld";
        if (g?.email?.trim() && !isValidEmail(g.email)) {
          errors.guardian_0_email = "Ungültige E-Mail-Adresse";
        }
      }
      break;

    case "vereinsaufnahme":
      if (!app.geburtsdatum) {
        errors.geburtsdatum = "Bitte Geburtsdatum in Schritt 1 angeben";
      } else if (!getMannschaftForBirthdate(app.geburtsdatum)) {
        errors.mannschaft = "Mannschaft konnte nicht berechnet werden — Geburtsdatum prüfen";
      }
      if (!app.eintrittsdatum) errors.eintrittsdatum = "Pflichtfeld";
      if (app.istVereinswechsel && !app.bisherigerVerein?.trim()) {
        errors.bisherigerVerein = "Pflichtfeld bei Vereinswechsel";
      }
      break;

    case "datenschutz":
      if (!app.dsgvoKenntnisnahme) errors.dsgvoKenntnisnahme = "Kenntnisnahme erforderlich";
      if (!app.dsgvoFernmeldegeheimnis) errors.dsgvoFernmeldegeheimnis = "Einwilligung erforderlich";
      if (!app.dsgvoWahrheit) errors.dsgvoWahrheit = "Bestätigung erforderlich";
      if (!app.dsgvoOrt?.trim()) errors.dsgvoOrt = "Pflichtfeld";
      if (!app.dsgvoUnterschriftDatum) errors.dsgvoUnterschriftDatum = "Pflichtfeld";
      for (const key of requiredSignatureKeys(app)) {
        if (!hasSignature(app, key)) {
          errors[sigKey(key)] =
            key === "spieler"
              ? "Unterschrift Spieler/in erforderlich"
              : key === "eg_0"
                ? "Unterschrift Erziehungsberechtigte/r 1 erforderlich"
                : "Unterschrift Erziehungsberechtigte/r 2 erforderlich";
        }
      }
      break;

    case "beitragszahlung":
      if (!app.zahlungsweise) errors.zahlungsweise = "Bitte wählen";
      if (!app.geldinstitut?.trim()) errors.geldinstitut = "Pflichtfeld";
      if (!app.kontoinhaber?.trim()) errors.kontoinhaber = "Pflichtfeld";
      if (!app.iban?.trim()) errors.iban = "Pflichtfeld";
      else if (!isValidIban(app.iban)) errors.iban = "Ungültige IBAN";
      if (!app.bic?.trim()) errors.bic = "Pflichtfeld";
      else if (!isValidBic(app.bic)) errors.bic = "Ungültiger BIC";
      break;

    case "dokumente_unterschriften":
      if (!hasDocument(app, "passfoto")) errors[docKey("passfoto")] = "Passfoto fehlt";
      if (isAdult(app.geburtsdatum)) {
        if (!hasDocument(app, "ausweiskopie")) errors[docKey("ausweiskopie")] = "Ausweis-Kopie fehlt";
      } else if (!hasDocument(app, "geburtsurkunde")) {
        errors[docKey("geburtsurkunde")] = "Geburtsurkunde fehlt";
      }
      if (isInternational(app)) {
        if (!hasDocument(app, "meldebescheinigung")) {
          errors[docKey("meldebescheinigung")] = "Meldebescheinigung fehlt";
        }
        if (!hasDocument(app, "passkopie")) errors[docKey("passkopie")] = "Pass/Ausweis-Kopie fehlt";
      }
      if (!app.vereinsregelnGelesen) errors.vereinsregelnGelesen = "Kenntnisnahme erforderlich";
      for (const key of requiredSignatureKeys(app)) {
        if (!hasSignature(app, key)) {
          errors[sigKey(key)] = "Unterschrift erforderlich";
        }
      }
      break;

    case "bfv_unterlagen":
      if (app.bfvFotoNutzung !== "ja") errors.bfvFotoNutzung = "Bitte „Ja“ wählen";
      for (const tpl of BFV_FALLBACK_TEMPLATES) {
        const reqs = resolveSignatureRequirements(tpl.signatureRequirements, app);
        for (const req of reqs) {
          if (!hasSignature(app, req.key)) {
            errors[sigKey(req.key)] = `Unterschrift fehlt (${tpl.name})`;
          }
        }
      }
      break;

    case "review":
      if (!app.satzungGelesen) errors.satzungGelesen = "Kenntnisnahme Satzung erforderlich";
      if (!app.beitragsordnungGelesen) {
        errors.beitragsordnungGelesen = "Kenntnisnahme Beitragsordnung erforderlich";
      }
      if (!app.vereinsregelnGelesen) errors.vereinsregelnGelesen = "Kenntnisnahme Vereinsregeln erforderlich";
      break;

    default:
      break;
  }

  return errors;
}

export function getFirstInvalidStep(
  app: Partial<AdmissionApplication>
): WizardStepId | null {
  for (const step of STEPS) {
    if (step.id === "review") {
      if (Object.keys(getStepFieldErrors("review", app)).length > 0) return "review";
      continue;
    }
    if (!isStepComplete(step.id, app)) return step.id;
  }
  return null;
}

export function getStepErrors(
  step: WizardStepId,
  app: Partial<AdmissionApplication>
): string[] {
  return Object.values(getStepFieldErrors(step, app));
}

export function scrollToFirstFieldError(): void {
  const scroll = () => {
    const el = document.querySelector('[data-field-error="true"]');
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const focusable = el.querySelector<HTMLElement>(
        "input:not([type=hidden]), select, textarea, button"
      );
      focusable?.focus({ preventScroll: true });
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(scroll));
}
