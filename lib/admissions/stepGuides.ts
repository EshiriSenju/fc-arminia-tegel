import type { MemberKeepDocument } from "@/lib/admissions/memberDocuments";
import { getMemberKeepDocument } from "@/lib/admissions/memberDocuments";
import type { WizardStepId } from "@/lib/admissions/types";

export type StepGuide = {
  keepDocuments?: MemberKeepDocument[];
};

export const STEP_GUIDES: Record<WizardStepId, StepGuide> = {
  persoenliche_daten: {},
  vereinsaufnahme: {},
  datenschutz: {},
  beitragszahlung: {
    keepDocuments: [getMemberKeepDocument("beitragsordnung")],
  },
  dokumente_unterschriften: {
    keepDocuments: [getMemberKeepDocument("vereinsregeln")],
  },
  bfv_unterlagen: {},
  review: {},
};
