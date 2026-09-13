import { jsPDF } from "jspdf";
import { mmToPt } from "@/lib/documents/theme/a4";

let measureDoc: jsPDF | null = null;

function getMeasureDoc(): jsPDF {
  if (!measureDoc) {
    measureDoc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  }
  return measureDoc;
}

export function wrapText(
  text: string,
  widthMm: number,
  fontSizePt: number,
  fontFamily = "helvetica",
  fontStyle: "normal" | "bold" | "italic" | "bolditalic" = "normal"
): string[] {
  if (!text.trim()) return [""];
  const doc = getMeasureDoc();
  doc.setFont(fontFamily, fontStyle);
  doc.setFontSize(fontSizePt);
  const lines = doc.splitTextToSize(text, widthMm) as string[];
  return lines.length ? lines : [""];
}

export function textWidthMm(
  text: string,
  fontSizePt: number,
  fontFamily = "helvetica",
  fontStyle: "normal" | "bold" | "italic" | "bolditalic" = "normal"
): number {
  const doc = getMeasureDoc();
  doc.setFont(fontFamily, fontStyle);
  doc.setFontSize(fontSizePt);
  return doc.getTextWidth(text);
}

export function fontSizePt(style: string): number {
  switch (style) {
    case "titleLg":
      return 16;
    case "titleMd":
      return 13;
    case "titleSm":
      return 11;
    case "subtitle":
    case "sectionBar":
    case "signatureLabel":
      return 9;
    case "formLabel":
      return 10;
    case "beitragHeading":
      return 10;
    case "bodyBold":
    case "bodyItalic":
    case "body":
    default:
      return 10;
  }
}

export function fontFamily(style: string): { family: string; style: "normal" | "bold" | "italic" | "bolditalic" } {
  switch (style) {
    case "titleLg":
    case "titleMd":
    case "titleSm":
    case "bodyBold":
    case "sectionBar":
    case "beitragHeading":
    case "titleSm":
      return { family: "helvetica", style: "bold" };
    case "bodyItalic":
      return { family: "helvetica", style: "italic" };
    default:
      return { family: "helvetica", style: "normal" };
  }
}

export function lineHeightMmForStyle(style: string): number {
  const pt = fontSizePt(style);
  const ratio = style === "subtitle" || style === "signatureLabel" ? 1.3 : 1.45;
  return (pt * ratio * 0.352778);
}

/** Convert layout fontSize pt to mm line height. */
export function lineHeightFromFontSize(fontSizePt: number, ratio = 1.45): number {
  return fontSizePt * ratio * 0.352778;
}

export { mmToPt };
