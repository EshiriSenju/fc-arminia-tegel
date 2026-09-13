/**
 * @deprecated Use @/lib/documents/generateDocument instead.
 */
export {
  buildDocumentLayout,
  generateDocumentPdf as generateStyledDocumentPdf,
  generateDocumentPdfFromRootId as generateStyledDocumentPdfFromRootId,
  generateUploadsAnnexPdf,
  downloadPdfBytes,
  docIdFromExportRootId,
} from "@/lib/documents/generateDocument";
