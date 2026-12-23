import { readFile } from "fs/promises";
import path from "path";
import { getVerificationDocument } from "@/lib/dokumentenpruefung/documents";

const REPO_ROOT = process.cwd();

/** Shared document layout system files included in every styled PDF bundle. */
const STYLED_PDF_SHARED_FILES = [
  "lib/documents/theme/a4.ts",
  "lib/documents/theme/tokens.ts",
  "lib/documents/theme/fonts.ts",
  "lib/documents/theme/fontMetrics.ts",
  "lib/documents/layout/types.ts",
  "lib/documents/layout/measure.ts",
  "lib/documents/layout/engine.ts",
  "lib/documents/layout/resolve.ts",
  "lib/documents/renderers/preview.tsx",
  "lib/documents/renderers/pdf.ts",
  "lib/documents/renderers/imageUtils.ts",
  "lib/documents/generateDocument.ts",
  "lib/documents/registry.ts",
  "lib/documents/content/types.ts",
  "lib/documents/layout/signatureLayout.ts",
  "lib/documents/layout/coordinates.ts",
  "public/fonts/AlexBrush-Regular.ttf",
  "public/fonts/documents/ClubText-Regular.ttf",
  "public/fonts/documents/ClubText-Bold.ttf",
  "public/fonts/documents/ClubText-Italic.ttf",
  "public/fonts/documents/ClubDisplay-Regular.ttf",
  "public/fonts/documents/ClubDisplay-Bold.ttf",
  "public/fonts/documents/ClubSymbols-Regular.ttf",
] as const;

const STYLED_DOC_FILES: Record<string, readonly string[]> = {
  checkliste: ["lib/documents/content/checkliste.ts"],
  eintrittsformular: [
    "lib/documents/content/eintrittsformular.ts",
    "lib/admissions/types.ts",
    "lib/admissions/ageGroups.ts",
    "lib/admissions/application.ts",
  ],
  "datenschutz-art13": ["lib/documents/content/datenschutzArt13.ts"],
  "datenschutz-einwilligungen": [
    "lib/documents/content/datenschutzEinwilligungen.ts",
    "lib/documents/layout/resolve.ts",
    "lib/admissions/types.ts",
    "lib/admissions/application.ts",
  ],
  satzung: ["lib/documents/content/satzung.ts"],
  beitragszahlung: [
    "lib/documents/content/beitragszahlung.ts",
    "lib/documents/layout/resolve.ts",
    "lib/admissions/types.ts",
    "lib/admissions/application.ts",
  ],
  beitragsordnung: [
    "lib/documents/content/beitragsordnung.ts",
    "lib/data/board.ts",
  ],
  vereinsregeln: [
    "lib/documents/content/vereinsregeln.ts",
    "lib/documents/assets/vereinsregelnIcons.ts",
  ],
};

const FILLABLE_PDF_FILES = [
  "lib/dokumentenpruefung/fillablePdfClient.ts",
  "lib/dokumentenpruefung/bfvFillableSchemas.ts",
  "lib/admissions/bfvPdfValues.ts",
  "lib/admissions/types.ts",
] as const;

function styledDocContentPath(docId: string): string | undefined {
  const map: Record<string, string> = {
    checkliste: "lib/documents/content/checkliste.ts",
    eintrittsformular: "lib/documents/content/eintrittsformular.ts",
    "datenschutz-art13": "lib/documents/content/datenschutzArt13.ts",
    "datenschutz-einwilligungen": "lib/documents/content/datenschutzEinwilligungen.ts",
    satzung: "lib/documents/content/satzung.ts",
    beitragszahlung: "lib/documents/content/beitragszahlung.ts",
    beitragsordnung: "lib/documents/content/beitragsordnung.ts",
    vereinsregeln: "lib/documents/content/vereinsregeln.ts",
  };
  return map[docId];
}

function bundleHeader(docId: string, title: string, mode: string): string {
  return `# PDF source bundle — ${title}
# Document ID: ${docId}
# Render mode: ${mode}
# Generated: ${new Date().toISOString()}

This file contains all project source needed to generate this PDF (shared layout engine, content definitions, fonts).
Each section is one repository file. Binary assets are base64-encoded.

## npm dependencies

- jspdf (layout measurement + PDF output)
- pdf-lib (BFV fillable templates)
- react / react-dom (browser preview)

## Quick usage (styled documents)

\`\`\`tsx
import { buildDocumentLayout, generateDocumentPdf } from "./lib/documents/generateDocument";

const layout = buildDocumentLayout("${docId}");
const bytes = await generateDocumentPdf("${docId}");
\`\`\`

Preview and PDF consume the same \`layout\` from \`buildDocumentLayout()\`.

Place \`AlexBrush-Regular.ttf\` at \`public/fonts/\` (included below as base64).

---

`;
}

async function readBundleFile(relativePath: string): Promise<{ path: string; content: string }> {
  const abs = path.join(REPO_ROOT, relativePath);
  const normalizedRoot = path.normalize(REPO_ROOT);
  const normalizedAbs = path.normalize(abs);
  if (!normalizedAbs.startsWith(normalizedRoot)) {
    throw new Error("Invalid path");
  }

  if (relativePath.endsWith(".ttf") || relativePath.endsWith(".pdf")) {
    const buf = await readFile(abs);
    return {
      path: relativePath,
      content: `[binary — base64]\n${buf.toString("base64")}`,
    };
  }

  const content = await readFile(abs, "utf8");
  return { path: relativePath, content };
}

function formatFileSection(filePath: string, content: string): string {
  return `
================================================================================
FILE: ${filePath}
================================================================================

${content}

`;
}

export async function buildPdfSourceBundle(docId: string): Promise<string> {
  const doc = getVerificationDocument(docId);
  if (!doc) {
    throw new Error("Dokument nicht gefunden.");
  }

  const parts: string[] = [bundleHeader(docId, doc.title, doc.renderMode)];

  if (doc.renderMode === "styled") {
    const docFiles = STYLED_DOC_FILES[docId];
    if (!docFiles) {
      throw new Error("Kein Quellcode-Mapping für dieses Dokument.");
    }

    const allFiles = [...STYLED_PDF_SHARED_FILES, ...docFiles];
    const unique = [...new Set(allFiles)];

    parts.push(`## Included files (${unique.length})\n\n`);
    for (const f of unique) {
      parts.push(`- ${f}\n`);
    }
    parts.push("\n");

    for (const relativePath of unique) {
      const { path: filePath, content } = await readBundleFile(relativePath);
      parts.push(formatFileSection(filePath, content));
    }

    const contentPath = styledDocContentPath(docId);
    if (contentPath) {
      parts.push(`
================================================================================
NOTES
================================================================================

- Document content definition: ${contentPath}
- Shared layout engine: lib/documents/layout/engine.ts
- Shared theme: lib/documents/theme/tokens.ts
- Preview renderer: lib/documents/renderers/preview.tsx
- PDF renderer: lib/documents/renderers/pdf.ts (jsPDF)
- Signature font: Alex Brush via lib/documents/theme/fonts.ts
`);
    }
  } else if (doc.renderMode === "fillable-pdf") {
    parts.push(`## BFV fillable PDF

Template file (not duplicated here — copy from repo): ${doc.pdfPath ?? "—"}

## Included files

`);
    for (const f of FILLABLE_PDF_FILES) {
      parts.push(`- ${f}\n`);
    }
    parts.push("\n");

    for (const relativePath of FILLABLE_PDF_FILES) {
      const { path: filePath, content } = await readBundleFile(relativePath);
      parts.push(formatFileSection(filePath, content));
    }

    if (doc.pdfPath) {
      try {
        const rel = doc.pdfPath.replace(/^\//, "");
        const templatePath = rel.startsWith("public/") ? rel : `public/${rel}`;
        const { path: filePath, content } = await readBundleFile(templatePath);
        parts.push(formatFileSection(filePath, content));
      } catch {
        parts.push(`
================================================================================
FILE: ${doc.pdfPath} (template)
================================================================================

[Binary PDF template — download separately from public/assets in the repository]

`);
      }
    }
  } else {
    parts.push(`## BFV original scan

This document is exported as a static scan PDF, not generated from React code.

- Scan PDF: ${doc.pdfPath ?? "—"}
- Preview images: lib/dokumentenpruefung/documents.ts (pageImagePath)

`);
    parts.push(formatFileSection(
      "lib/dokumentenpruefung/documents.ts",
      (await readBundleFile("lib/dokumentenpruefung/documents.ts")).content
    ));
  }

  return parts.join("");
}

export function pdfSourceBundleFilename(docId: string): string {
  return `${docId}-pdf-source.txt`;
}
