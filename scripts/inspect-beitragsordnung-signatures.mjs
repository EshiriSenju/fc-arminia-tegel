import fs from "fs";
import { pathToFileURL } from "url";

const { buildDocumentLayoutForId } = await import(pathToFileURL("lib/documents/registry.ts").href);
const { validateLayoutGeometry } = await import(pathToFileURL("lib/documents/layout/coordinates.ts").href);
const { renderLayoutToPdf } = await import(pathToFileURL("lib/documents/renderers/pdf.ts").href);

const layout = buildDocumentLayoutForId("beitragsordnung");
const issues = validateLayoutGeometry(layout, "beitragsordnung");
console.log(`Pages: ${layout.pages.length}, geometry issues: ${issues.length}`);
issues.forEach((i) => console.log(`  ${i.message}`));

const lastPage = layout.pages[layout.pages.length - 1];
const sigs = lastPage.items.filter((i) => i.type === "signature");
console.log(`\nSignature blocks on last page: ${sigs.length}`);
for (const s of sigs) {
  console.log(
    `  above="${s.entry?.value ?? ""}" below="${s.roleLabel ?? ""}" label="${s.label}" y=${s.y.toFixed(1)}mm`
  );
}

const pdf = await renderLayoutToPdf(layout);
fs.mkdirSync(".local/test-pdfs", { recursive: true });
fs.writeFileSync(".local/test-pdfs/beitragsordnung.pdf", pdf);
console.log("\nWrote .local/test-pdfs/beitragsordnung.pdf");
