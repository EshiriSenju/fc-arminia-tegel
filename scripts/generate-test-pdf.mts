import fs from "fs";
import path from "path";

process.env.NEXT_PUBLIC_SITE_URL ??= "http://127.0.0.1:3999";

import { createServer } from "http";
import { join, extname } from "path";

const mime: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
};

createServer((req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0]!;
  const filePath = join(process.cwd(), "public", urlPath.replace(/^\//, ""));
  try {
    const body = fs.readFileSync(filePath);
    res.writeHead(200, { "Content-Type": mime[extname(filePath)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(3999);

import { buildDocumentLayoutForId } from "../lib/documents/registry.ts";
import { validateLayoutGeometry } from "../lib/documents/layout/coordinates.ts";
import { renderLayoutToPdf } from "../lib/documents/renderers/pdf.ts";

const sampleApp = {
  vorname: "Max",
  nachname: "Mustermann",
  geburtsdatum: "2010-05-15",
  strasse: "Musterstraße 1",
  plz: "13507",
  ort: "Berlin",
  email: "max@example.com",
  telefon: "030 123456",
  erziehungsberechtigter: { vorname: "Erika", nachname: "Mustermann" },
  signatures: {},
  documents: [],
};

const outDir = ".local/test-pdfs";
fs.mkdirSync(outDir, { recursive: true });

const docIds = [
  "checkliste",
  "eintrittsformular",
  "datenschutz-art13",
  "datenschutz-einwilligungen",
  "satzung",
  "beitragszahlung",
  "beitragsordnung",
  "vereinsregeln",
];

for (const docId of docIds) {
  const layout = buildDocumentLayoutForId(docId, sampleApp);
  const issues = validateLayoutGeometry(layout, docId);
  console.log(`${docId}: ${layout.pages.length} pages, ${issues.length} issues`);
  const pdf = await renderLayoutToPdf(layout);
  const outPath = path.join(outDir, `${docId}.pdf`);
  fs.writeFileSync(outPath, pdf);
  console.log(`  → ${outPath}`);
}

console.log("Done.");
