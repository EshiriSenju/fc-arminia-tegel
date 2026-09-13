import { APPLICATION_BUNDLE_STYLED_DOC_IDS } from "@/lib/admissions/applicationBundleConfig";
import { mergePdfBytes } from "@/lib/admissions/mergePdfBytes";
import { buildUploadEntries } from "@/lib/documents/content/uploadsAnnex";
import { generateDocumentPdf } from "@/lib/documents/generateDocument";
import type { AdmissionApplication, DocumentType } from "@/lib/admissions/types";

async function fetchPdfUploads(
  applicationNumber: string,
  token: string,
  app: AdmissionApplication
): Promise<Uint8Array[]> {
  const pdfs: Uint8Array[] = [];
  for (const doc of app.documents) {
    const isPdf =
      doc.mimeType === "application/pdf" || doc.filename.toLowerCase().endsWith(".pdf");
    if (!isPdf) continue;
    const url = `/api/admissions/confirmation/document?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(token)}&type=${encodeURIComponent(doc.type)}`;
    const res = await fetch(url);
    if (!res.ok) continue;
    pdfs.push(new Uint8Array(await res.arrayBuffer()));
  }
  return pdfs;
}

/** Styled club documents + uploads annex + user-uploaded PDFs. */
export async function buildClientApplicationPdf(
  app: AdmissionApplication,
  applicationNumber: string,
  confirmationToken: string
): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];

  for (const docId of APPLICATION_BUNDLE_STYLED_DOC_IDS) {
    parts.push(await generateDocumentPdf(docId, app));
  }

  const uploadEntries = await buildUploadEntries(app, (type) =>
    confirmationDocumentUrl(applicationNumber, confirmationToken, type)
  );
  if (uploadEntries.length > 0) {
    parts.push(
      await generateDocumentPdf("uploads-annex", app, { context: { uploadEntries } })
    );
  }

  const uploadPdfs = await fetchPdfUploads(applicationNumber, confirmationToken, app);
  parts.push(...uploadPdfs);

  return mergePdfBytes(parts);
}

export function confirmationDocumentUrl(
  applicationNumber: string,
  confirmationToken: string,
  type: DocumentType
): string {
  return `/api/admissions/confirmation/document?number=${encodeURIComponent(applicationNumber)}&token=${encodeURIComponent(confirmationToken)}&type=${encodeURIComponent(type)}`;
}
