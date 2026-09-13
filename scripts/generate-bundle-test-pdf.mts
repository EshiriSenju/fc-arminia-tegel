import fs from "fs";
import path from "path";
import { APPLICATION_BUNDLE_STYLED_DOC_IDS } from "../lib/admissions/applicationBundleConfig.ts";
import { mergePdfBytes } from "../lib/admissions/mergePdfBytes.ts";
import { generateDocumentPdf } from "../lib/documents/generateDocument.ts";

const sampleAppPath = ".local/admissions/43d4d175-4feb-4afb-85c2-3373d703c632/application.json";
const app = JSON.parse(fs.readFileSync(sampleAppPath, "utf8"));

const parts: Uint8Array[] = [];
for (const docId of APPLICATION_BUNDLE_STYLED_DOC_IDS) {
  parts.push(await generateDocumentPdf(docId, app));
  console.log(`Generated ${docId}`);
}

const merged = await mergePdfBytes(parts);
const outPath = ".local/test-pdfs/spieleraufnahme-styled-only.pdf";
fs.writeFileSync(outPath, merged);
console.log(`Merged ${parts.length} docs → ${outPath} (${merged.length} bytes, ${parts.reduce((s, p) => s + p.length, 0)} total before merge overhead)`);

// Count pages
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
const doc = await getDocument({ data: merged }).promise;
console.log(`Total pages: ${doc.numPages}`);
