import type { AdmissionApplication, DocumentType } from "@/lib/admissions/types";
import type { DocumentBlock, DocumentBuildContext, DocumentDefinition } from "@/lib/documents/content/types";

const DOC_LABELS: Record<DocumentType, string> = {
  passfoto: "Passfoto",
  geburtsurkunde: "Geburtsurkunde (Kopie)",
  ausweiskopie: "Ausweis-Kopie",
  meldebescheinigung: "Meldebescheinigung",
  passkopie: "Reisepass / Ausweis-Kopie",
  kuendigungsbestaetigung: "Kündigungsbestätigung",
};

export async function buildUploadEntries(
  app: AdmissionApplication,
  documentUrl: (type: DocumentType) => string
): Promise<Array<{ type: DocumentType; filename: string; imageSrc: string }>> {
  const entries: Array<{ type: DocumentType; filename: string; imageSrc: string }> = [];
  for (const doc of app.documents) {
    const isImage =
      doc.mimeType.startsWith("image/") || /\.(jpe?g|png)$/i.test(doc.filename);
    if (!isImage) continue;

    const url = documentUrl(doc.type);
    const res = await fetch(url);
    if (!res.ok) continue;
    const blob = await res.blob();
    const imageSrc = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    entries.push({ type: doc.type, filename: doc.filename, imageSrc });
  }
  return entries;
}

export const uploadsAnnexDefinition: DocumentDefinition = {
  id: "uploads-annex",
  showCrest: false,
  getBlocks: (_app, context?: DocumentBuildContext) => {
    const entries = context?.uploadEntries ?? [];
    return entries.map((upload) => ({
      type: "uploadPage" as const,
      title: `Anlage — ${DOC_LABELS[upload.type as DocumentType] ?? upload.type}`,
      filename: upload.filename,
      imageSrc: upload.imageSrc,
    }));
  },
};
