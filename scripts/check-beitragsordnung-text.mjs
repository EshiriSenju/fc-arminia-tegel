import fs from "fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const data = new Uint8Array(fs.readFileSync(".local/test-pdfs/beitragsordnung.pdf"));
const doc = await getDocument({ data }).promise;
const page = await doc.getPage(2);
const content = await page.getTextContent();
const items = content.items.filter((i) => "str" in i && i.str.trim());
const text = items.map((i) => i.str).join(" ");

console.log("Page 2 text excerpt (signatures area):");
console.log(text.slice(text.indexOf("Stefan") ?? 0, (text.indexOf("Stefan") ?? 0) + 200));

const names = ["Stefan Nulsch", "René Hein", "Ralf Dietrich", "Sah Versheri"];
const roles = ["1. Vorsitzender", "Geschäftsführer", "2. Vorsitzender", "3. Vorsitzender"];

for (const n of names) {
  const count = text.split(n).length - 1;
  console.log(`${n}: ${count} occurrence(s) ${count === 1 ? "OK" : "DUPLICATE"}`);
}
for (const r of roles) {
  const count = text.split(r).length - 1;
  console.log(`${r}: ${count} occurrence(s) ${count === 1 ? "OK" : "MISSING/DUP"}`);
}
