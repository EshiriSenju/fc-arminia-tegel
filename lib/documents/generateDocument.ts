import type { AdmissionApplication, DocumentType } from "@/lib/admissions/types";
import { buildUploadEntries } from "@/lib/documents/content/uploadsAnnex";
import type { DocumentBuildContext } from "@/lib/documents/content/types";
import { buildDocumentLayoutForId, docIdFromExportRootId } from "@/lib/documents/registry";
import type { LayoutDocument } from "@/lib/documents/layout/types";
import { renderLayoutToPdf, downloadPdfBytes as downloadBytes } from "@/lib/documents/renderers/pdf";

export type GenerateDocumentOptions = {
  context?: DocumentBuildContext;
};

export function buildDocumentLayout(
  docId: string,
  app?: Partial<AdmissionApplication>,
  options?: GenerateDocumentOptions
): LayoutDocument {
  return buildDocumentLayoutForId(docId, app, options?.context);
}

export async function generateDocumentPdf(
  docId: string,
  app?: Partial<AdmissionApplication>,
  options?: GenerateDocumentOptions
): Promise<Uint8Array> {
  const layout = buildDocumentLayout(docId, app, options);
  return renderLayoutToPdf(layout);
}

export async function generateDocumentPdfFromRootId(
  rootId: string,
  app?: Partial<AdmissionApplication>,
  options?: GenerateDocumentOptions
): Promise<Uint8Array> {
  const docId = rootId.replace(/^doc-content-/, "");
  if (docId === "uploads") {
    throw new Error("Upload-PDF erfordert uploadEntries im Kontext.");
  }
  return generateDocumentPdf(docId, app as AdmissionApplication | undefined, options);
}

export async function generateUploadsAnnexPdf(
  app: AdmissionApplication,
  documentUrl: (type: DocumentType) => string
): Promise<Uint8Array | null> {
  const uploadEntries = await buildUploadEntries(app, documentUrl);
  if (uploadEntries.length === 0) return null;
  return generateDocumentPdf("uploads-annex", app, { context: { uploadEntries } });
}

export { docIdFromExportRootId, downloadBytes as downloadPdfBytes };
