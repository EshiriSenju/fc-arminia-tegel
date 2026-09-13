import type { FieldErrors } from "@/lib/admissions/fieldErrors";
import type { AdmissionApplication, DraftPatchPayload } from "@/lib/admissions/types";

export type StepFormProps = {
  app: Partial<AdmissionApplication>;
  update: (patch: DraftPatchPayload) => void;
  fieldErrors?: FieldErrors;
};
