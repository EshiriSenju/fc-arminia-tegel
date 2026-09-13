import { PDFDocument } from "pdf-lib";

export async function mergePdfBytes(parts: Uint8Array[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (const bytes of parts) {
    if (!bytes.length) continue;
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
  }

  return merged.save();
}
