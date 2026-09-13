import type { WizardStepId } from "@/lib/admissions/types";
import { STEP_GUIDES } from "@/lib/admissions/stepGuides";
import { MemberVerificationDocument } from "@/components/admissions/MemberVerificationDocument";
import { DocumentDownloadGroup } from "@/components/admissions/DocumentDownload";

type Props = {
  stepId: WizardStepId;
};

export function StepGuide({ stepId }: Props) {
  const guide = STEP_GUIDES[stepId];
  const keepDocs = guide.keepDocuments ?? [];

  if (keepDocs.length === 0) return null;

  return (
    <div className="space-y-4 mb-8 pb-6 border-b border-line">
      <DocumentDownloadGroup title="Zum eigenen Verbleib (optional herunterladen)">
        {keepDocs.map((doc) => (
          <MemberVerificationDocument
            key={doc.id}
            verificationId={doc.verificationId}
            title={doc.title}
            description={doc.description}
            variant="compact"
          />
        ))}
      </DocumentDownloadGroup>
    </div>
  );
}
