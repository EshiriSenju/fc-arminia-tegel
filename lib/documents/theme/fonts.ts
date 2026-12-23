import { jsPDF } from "jspdf";

/** Built by scripts/build-document-fonts.py, widths in theme/fontMetrics.ts. */
const DOCUMENT_FONTS = [
  { file: "/fonts/documents/ClubText-Regular.ttf", family: "ClubText", style: "normal" },
  { file: "/fonts/documents/ClubText-Bold.ttf", family: "ClubText", style: "bold" },
  { file: "/fonts/documents/ClubText-Italic.ttf", family: "ClubText", style: "italic" },
  { file: "/fonts/documents/ClubDisplay-Regular.ttf", family: "ClubDisplay", style: "normal" },
  { file: "/fonts/documents/ClubDisplay-Bold.ttf", family: "ClubDisplay", style: "bold" },
  { file: "/fonts/documents/ClubSymbols-Regular.ttf", family: "ClubSymbols", style: "normal" },
  { file: "/fonts/AlexBrush-Regular.ttf", family: "AlexBrush", style: "normal" },
] as const;

const fontLoads = new Map<string, Promise<string>>();

export function assetUrl(assetPath: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}${assetPath}`;
  }
  const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
  if (siteOrigin) {
    const origin = siteOrigin.startsWith("http") ? siteOrigin : `https://${siteOrigin}`;
    return `${origin}${assetPath}`;
  }
  return assetPath;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

async function readFont(file: string): Promise<string> {
  if (typeof window === "undefined") {
    const fs = await import("fs");
    const path = await import("path");
    const buffer = fs.readFileSync(path.join(process.cwd(), "public", ...file.split("/").filter(Boolean)));
    return bytesToBase64(new Uint8Array(buffer));
  }
  const res = await fetch(assetUrl(file));
  if (!res.ok) throw new Error(`Font could not be loaded: ${file}`);
  return bytesToBase64(new Uint8Array(await res.arrayBuffer()));
}

function loadFont(file: string): Promise<string> {
  let load = fontLoads.get(file);
  if (!load) {
    load = readFont(file);
    // A failed download must not block the next attempt.
    load.catch(() => fontLoads.delete(file));
    fontLoads.set(file, load);
  }
  return load;
}

/** Register the document fonts on a jsPDF instance for PDF output. */
export async function registerFontsOnDoc(doc: jsPDF): Promise<void> {
  const data = await Promise.all(DOCUMENT_FONTS.map((font) => loadFont(font.file)));
  DOCUMENT_FONTS.forEach((font, i) => {
    const name = font.file.slice(font.file.lastIndexOf("/") + 1);
    doc.addFileToVFS(name, data[i]!);
    doc.addFont(name, font.family, font.style);
  });
}
