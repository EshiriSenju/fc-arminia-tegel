import { STEPS } from "@/lib/admissions/application";
import type { WizardStepId } from "@/lib/admissions/types";

export const ADMISSIONS_LOCAL_MODE =
  process.env.ADMISSIONS_LOCAL_MODE === "true" ||
  process.env.NODE_ENV === "development";

export const ADMISSIONS_DATA_DIR =
  process.env.ADMISSIONS_DATA_DIR || ".local/admissions";

export const ADMISSIONS_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ADMISSIONS_ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

export const ADMISSIONS_DRAFT_COOKIE = "admission_draft_secret";

export const AUTOSAVE_DEBOUNCE_MS = 600;

export const WIZARD_STEPS = STEPS.map((s) => ({ id: s.id, label: s.label }));

export { type WizardStepId };

export function stepIdFromNumber(n: number): WizardStepId {
  return STEPS.find((s) => s.number === n)?.id ?? "persoenliche_daten";
}

export function stepNumberFromId(id: WizardStepId): number {
  return STEPS.find((s) => s.id === id)?.number ?? 1;
}
