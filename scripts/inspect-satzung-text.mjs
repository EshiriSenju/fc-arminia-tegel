import fs from "fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const data = new Uint8Array(fs.readFileSync(".local/test-pdfs/satzung.pdf"));
const doc = await getDocument({ data }).promise;
let fullText = "";
for (let p = 1; p <= doc.numPages; p++) {
  const page = await doc.getPage(p);
  const content = await page.getTextContent();
  fullText += content.items.map((i) => ("str" in i ? i.str : "")).join(" ") + "\n";
}

const dupInhalt = (fullText.match(/§  1 Name, Sitz, Geschäftsjahr/g) ?? []).length;
const artifacts = fullText.includes("{`") || fullText.includes("`}");
console.log(`§1 heading occurrences: ${dupInhalt} (expect 2: inhalt + body)`);
console.log(`Template artifacts: ${artifacts}`);
console.log(`Has section body: ${fullText.includes("Der am 21.11.2005 gegründete Verein")}`);
