import { jsPDF } from "jspdf";

let alexBrushBase64: string | null = null;
let alexBrushLoading: Promise<string> | null = null;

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

async function loadAlexBrushBase64(): Promise<string> {
  if (alexBrushBase64) return alexBrushBase64;
  if (alexBrushLoading) return alexBrushLoading;

  alexBrushLoading = (async () => {
    if (typeof window === "undefined") {
      const fs = await import("fs");
      const path = await import("path");
      const filePath = path.join(process.cwd(), "public", "fonts", "AlexBrush-Regular.ttf");
      const buffer = fs.readFileSync(filePath);
      alexBrushBase64 = bytesToBase64(new Uint8Array(buffer));
      return alexBrushBase64;
    }

    const url = assetUrl("/fonts/AlexBrush-Regular.ttf");
    const res = await fetch(url);
    if (!res.ok) throw new Error("Alex Brush font could not be loaded.");
    alexBrushBase64 = bytesToBase64(new Uint8Array(await res.arrayBuffer()));
    return alexBrushBase64;
  })();

  return alexBrushLoading;
}

/** Register Alex Brush on a jsPDF instance for PDF output. */
export async function registerFontsOnDoc(doc: jsPDF): Promise<void> {
  const base64 = await loadAlexBrushBase64();
  doc.addFileToVFS("AlexBrush-Regular.ttf", base64);
  doc.addFont("AlexBrush-Regular.ttf", "AlexBrush", "normal");
}

export { loadAlexBrushBase64 };
