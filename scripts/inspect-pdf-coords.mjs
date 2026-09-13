import fs from "fs";
import path from "path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const PT_MM = 0.352778;
const pdfPath = process.argv[2] ?? ".local/test-pdfs/eintrittsformular.pdf";
const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await getDocument({ data }).promise;
const page = await doc.getPage(1);
const viewport = page.getViewport({ scale: 1 });
console.log(`File: ${pdfPath}`);
console.log(`Page size (pt): ${viewport.width.toFixed(1)} x ${viewport.height.toFixed(1)}`);
console.log(`Page size (mm): ${(viewport.width * PT_MM).toFixed(1)} x ${(viewport.height * PT_MM).toFixed(1)}`);

const text = await page.getTextContent();
let minX = Infinity;
let maxX = -Infinity;
let minY = Infinity;
let maxY = -Infinity;

for (const item of text.items) {
  if (!("str" in item) || !item.str.trim()) continue;
  const x = item.transform[4] * PT_MM;
  const y = (viewport.height - item.transform[5]) * PT_MM;
  minX = Math.min(minX, x);
  maxX = Math.max(maxX, x + (item.width ?? 0) * PT_MM);
  minY = Math.min(minY, y);
  maxY = Math.max(maxY, y + (item.height ?? 10) * PT_MM);
  if (x < 0 || x > 210) {
    console.log(`OUT OF BOUNDS X: "${item.str.slice(0, 40)}" x=${x.toFixed(1)}mm`);
  }
}

console.log(`Text bounds (mm): x=${minX.toFixed(1)}–${maxX.toFixed(1)}, y=${minY.toFixed(1)}–${maxY.toFixed(1)}`);
console.log(`Left margin OK: ${minX >= 0}`);
console.log(`Right margin OK: ${maxX <= 210.5}`);
