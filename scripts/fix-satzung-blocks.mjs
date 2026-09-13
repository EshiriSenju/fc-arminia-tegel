import fs from "fs";

const path = "lib/documents/content/satzung.ts";
const src = fs.readFileSync(path, "utf8");
const match = src.match(/export const SATZUNG_BLOCKS: DocumentBlock\[] = (\[[\s\S]*?\]);/);
if (!match) {
  console.error("Could not parse SATZUNG_BLOCKS");
  process.exit(1);
}

/** @type {Array<{type: string, text?: string, style?: string, align?: string, height?: number, items?: string[]}>} */
const blocks = eval(match[1]);

function cleanText(text) {
  if (!text) return text;
  const wrapped = text.match(/^\{`([\s\S]*?)`\}$/);
  if (wrapped) {
    return wrapped[1].replace(/\n\s*/g, " ").trim();
  }
  if (text.includes("{`") || text.includes("`}")) {
    return text
      .replace(/^\{`?/, "")
      .replace(/`?\}$/, "")
      .replace(/\n\s*/g, " ")
      .trim();
  }
  return text;
}

const inhaltPattern = /^§\s+\d+/;
const seenInhalt = new Set();
let foundFirstSectionBar = false;
const cleaned = [];

for (const block of blocks) {
  if (block.type === "sectionBar") foundFirstSectionBar = true;

  if (
    !foundFirstSectionBar &&
    block.type === "paragraph" &&
    block.text &&
    inhaltPattern.test(block.text)
  ) {
    if (seenInhalt.has(block.text)) continue;
    seenInhalt.add(block.text);
  }

  const next = { ...block };
  if (typeof next.text === "string") next.text = cleanText(next.text);
  if (Array.isArray(next.items)) next.items = next.items.map(cleanText);
  cleaned.push(next);
}

const artifactCount = blocks.filter(
  (b) => typeof b.text === "string" && (b.text.includes("{`") || b.text.includes("`}"))
).length;

const out = `import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";

export const SATZUNG_BLOCKS: DocumentBlock[] = ${JSON.stringify(cleaned, null, 2)};

export const satzungDefinition: DocumentDefinition = {
  id: "satzung",
  showCrest: true,
  getBlocks: () => SATZUNG_BLOCKS,
};
`;

fs.writeFileSync(path, out);
console.log(
  `Fixed satzung: ${blocks.length} → ${cleaned.length} blocks, cleaned ${artifactCount} template artifacts`
);
