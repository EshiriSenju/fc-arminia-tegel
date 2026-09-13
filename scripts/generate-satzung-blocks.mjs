import fs from "fs";

// Regenerate lib/documents/content/satzung.ts from itself (validation) or restore from git history.
// Legacy source was lib/dokumentenpruefung/pdf/content/satzungPdfBlocks.tsx (removed).
const src = fs.readFileSync("lib/documents/content/satzung.ts", "utf8");
console.error("Satzung content now lives in lib/documents/content/satzung.ts — edit that file directly.");
process.exit(0);
void src;

const inhaltLines = (src.match(/<P>§[^<]+<\/P>/g) || []).map((l) =>
  l.replace(/<\/?P>/g, "").trim()
);

const body = src
  .replace(/^[\s\S]*?<P bold>Inhalt:<\/P>/, "")
  .replace(/<View style=\{\{ marginTop: 24 \}\}>[\s\S]*$/, "");

const tokens = [];
const tokenRe =
  /<SectionBar>([^<]+)<\/SectionBar>|<P bold>([\s\S]*?)<\/P>|<P>\{?`([\s\S]*?)`?\}?<\/P>|<P>([\s\S]*?)<\/P>|<BulletList\s+items=\{\[([\s\S]*?)\]\}/g;

let tm;
while ((tm = tokenRe.exec(body)) !== null) {
  if (tm[1]) tokens.push({ kind: "bar", text: tm[1].trim() });
  else if (tm[2]) tokens.push({ kind: "p", text: tm[2].trim(), bold: true });
  else if (tm[3])
    tokens.push({ kind: "p", text: tm[3].replace(/\s+/g, " ").trim() });
  else if (tm[4]) tokens.push({ kind: "p", text: tm[4].trim() });
  else if (tm[5]) {
    const items = [...tm[5].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    tokens.push({ kind: "bullets", items });
  }
}

const outBlocks = [
  { type: "title", text: "Satzung", style: "titleLg", align: "center" },
  {
    type: "title",
    text: "F.C. Arminia Tegel 1977 e.V.",
    style: "titleMd",
    align: "center",
  },
  { type: "paragraph", text: "Inhalt:", style: "bodyBold" },
  ...inhaltLines.map((text) => ({ type: "paragraph", text })),
];

for (const t of tokens) {
  if (t.kind === "bar") outBlocks.push({ type: "sectionBar", text: t.text });
  else if (t.kind === "p")
    outBlocks.push({
      type: "paragraph",
      text: t.text,
      ...(t.bold ? { style: "bodyBold" } : {}),
    });
  else if (t.kind === "bullets")
    outBlocks.push({ type: "bulletList", items: t.items });
}

outBlocks.push({ type: "spacer", height: 6 });
outBlocks.push({ type: "paragraph", text: "Berlin, den 07.07.2022" });
outBlocks.push({ type: "paragraph", text: "Andreas Hösch (2. Vorsitzender)" });

const out = `import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";

export const SATZUNG_BLOCKS: DocumentBlock[] = ${JSON.stringify(outBlocks, null, 2)};

export const satzungDefinition: DocumentDefinition = {
  id: "satzung",
  showCrest: true,
  getBlocks: () => SATZUNG_BLOCKS,
};
`;

fs.writeFileSync("lib/documents/content/satzung.ts", out);
console.log("Generated", outBlocks.length, "blocks");
