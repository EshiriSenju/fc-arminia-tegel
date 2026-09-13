import { DocumentPreview } from "@/components/documents/DocumentPreview";
import type { VerificationDocument } from "@/lib/dokumentenpruefung/documents";

export function DocumentRenderer({ doc }: { doc: VerificationDocument }) {
  if (doc.renderMode !== "styled") return null;
  return (
    <div id={`doc-content-${doc.id}`} className="overflow-x-auto">
      <DocumentPreview docId={doc.id} scale={0.85} />
    </div>
  );
}
