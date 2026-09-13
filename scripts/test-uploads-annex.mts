import fs from "fs";
import { buildDocumentLayoutForId } from "../lib/documents/registry.ts";
import { renderLayoutToPdf } from "../lib/documents/renderers/pdf.ts";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const tinyPng =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const layout = buildDocumentLayoutForId("uploads-annex", {}, {
  uploadEntries: [
    { type: "passfoto", filename: "passfoto.jpeg", imageSrc: tinyPng },
    { type: "geburtsurkunde", filename: "geburtsurkunde.jpeg", imageSrc: tinyPng },
  ],
});

console.log(`Uploads annex: ${layout.pages.length} pages`);
layout.pages.forEach((p) => console.log(`  Page ${p.pageNumber}: ${p.items.length} items`));

const pdf = await renderLayoutToPdf(layout);
fs.writeFileSync(".local/test-pdfs/uploads-annex.pdf", pdf);
const doc = await getDocument({ data: pdf }).promise;
console.log(`PDF page count: ${doc.numPages}`);
