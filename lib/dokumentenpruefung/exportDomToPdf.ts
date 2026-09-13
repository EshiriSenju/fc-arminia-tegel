/**
 * @deprecated Use @/lib/documents/generateDocument instead.
 */
export {
  downloadPdfBytes,
  docIdFromExportRootId as rootIdToDocId,
  generateDocumentPdf as generateStyledDocumentPdf,
  generateDocumentPdfFromRootId as generateStyledDocumentPdfFromRootId,
  generateUploadsAnnexPdf,
} from "@/lib/documents/generateDocument";

/** @deprecated No longer needed — PDFs use shared layout engine. */
export async function waitForExportRoot(rootId: string, _timeoutMs = 20000): Promise<HTMLElement> {
  const root = document.getElementById(rootId);
  if (root) return root;
  throw new Error("PDF-Export: Dokumentbereich nicht gefunden.");
}

/** @deprecated Use generateDocumentPdfFromRootId instead. */
export async function exportDomToPdf(rootId: string): Promise<Uint8Array> {
  const { generateDocumentPdfFromRootId } = await import("@/lib/documents/generateDocument");
  return generateDocumentPdfFromRootId(rootId);
}

export const PDF_CAPTURE_VIEWPORT_WIDTH = 1280;
export const PDF_CAPTURE_CONTENT_WIDTH = 960;
