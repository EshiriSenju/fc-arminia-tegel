import { jsPDF } from "jspdf";
import { pdfTextAnchorX, textBaselineFromTop } from "@/lib/documents/layout/coordinates";
import { splitFontRuns, textWidthMm, type FontStyle } from "@/lib/documents/layout/measure";
import {
  signatureCaptionLines,
  signatureCaptionTop,
  typedSignatureBaseline,
  typedSignatureFontSize,
} from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem } from "@/lib/documents/layout/types";
import { A4, pageChrome, pageMargins } from "@/lib/documents/theme/a4";
import { registerFontsOnDoc } from "@/lib/documents/theme/fonts";
import { colors, fonts, signature as sigTokens } from "@/lib/documents/theme/tokens";

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function setTextColor(doc: jsPDF, hex: string): void {
  const [r, g, b] = hexToRgb(hex);
  doc.setTextColor(r, g, b);
}

function setDrawColor(doc: jsPDF, hex: string): void {
  const [r, g, b] = hexToRgb(hex);
  doc.setDrawColor(r, g, b);
}

function setFillColor(doc: jsPDF, hex: string): void {
  const [r, g, b] = hexToRgb(hex);
  doc.setFillColor(r, g, b);
}

type LineOptions = {
  size: number;
  color: string;
  family?: string;
  style?: FontStyle;
  align?: "left" | "center" | "right";
};

/** Draws one line; `x` is the anchor for the given alignment. */
function drawLine(doc: jsPDF, text: string, x: number, baselineY: number, options: LineOptions): void {
  const { size, color, family = fonts.text, style = "normal", align = "left" } = options;
  const width = textWidthMm(text, size, family, style);
  let runX = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  setTextColor(doc, color);
  doc.setFontSize(size);
  for (const run of splitFontRuns(text, family, style)) {
    doc.setFont(run.family, run.style);
    doc.text(run.text, runX, baselineY);
    runX += textWidthMm(run.text, size, run.family, run.style);
  }
}

/** Draws an image as large as possible inside the box without distorting it. */
function drawFittedImage(
  doc: jsPDF,
  src: string,
  box: { x: number; y: number; width: number; height: number },
  position: "center" | "top" | "bottomLeft" = "center"
): void {
  const props = doc.getImageProperties(src);
  const scale = Math.min(box.width / props.width, box.height / props.height);
  const width = props.width * scale;
  const height = props.height * scale;
  const x = position === "bottomLeft" ? box.x : box.x + (box.width - width) / 2;
  const y =
    position === "top" ? box.y : position === "bottomLeft" ? box.y + box.height - height : box.y + (box.height - height) / 2;
  doc.addImage(src, props.fileType || "PNG", x, y, width, height);
}

async function drawImageItem(doc: jsPDF, item: Extract<LayoutItem, { type: "image" }>): Promise<void> {
  try {
    const { resolveImageSrcForPdf } = await import("@/lib/documents/renderers/imageUtils");
    drawFittedImage(doc, await resolveImageSrcForPdf(item.src), item, item.position);
  } catch {
    /* skip broken images */
  }
}

function drawTextItem(doc: jsPDF, item: Extract<LayoutItem, { type: "text" }>): void {
  const style: FontStyle = item.fontWeight === "bold" ? "bold" : item.fontStyle === "italic" ? "italic" : "normal";
  const anchorX = pdfTextAnchorX(item);
  item.lines.forEach((line, i) => {
    const baselineY = textBaselineFromTop(item.y + i * item.lineHeight, item.fontSize);
    drawLine(doc, line, anchorX, baselineY, {
      size: item.fontSize,
      color: item.color,
      family: item.fontFamily,
      style,
      align: item.align,
    });
    if (item.underline) {
      const w = textWidthMm(line, item.fontSize, item.fontFamily, style);
      const lineX = item.align === "center" ? anchorX - w / 2 : item.align === "right" ? anchorX - w : anchorX;
      setDrawColor(doc, item.color);
      doc.setLineWidth(0.2);
      doc.line(lineX, baselineY + 0.5, lineX + w, baselineY + 0.5);
    }
  });
}

function drawRectItem(doc: jsPDF, item: Extract<LayoutItem, { type: "rect" }>): void {
  if (item.fill) setFillColor(doc, item.fill);
  if (item.stroke) {
    setDrawColor(doc, item.stroke);
    doc.setLineWidth(item.lineWidth ?? 0.3);
  }
  const style = item.fill && item.stroke ? "FD" : item.stroke ? "S" : "F";
  const radius = item.borderRadius ?? 0;
  if (radius > 0) {
    doc.roundedRect(item.x, item.y, item.width, item.height, radius, radius, style);
  } else {
    doc.rect(item.x, item.y, item.width, item.height, style);
  }
}

function drawLineItem(doc: jsPDF, item: Extract<LayoutItem, { type: "line" }>): void {
  setDrawColor(doc, item.stroke);
  doc.setLineWidth(item.lineWidth ?? 0.2);
  doc.line(item.x1, item.y1, item.x2, item.y2);
}

function drawCheckboxItem(doc: jsPDF, item: Extract<LayoutItem, { type: "checkbox" }>): void {
  setDrawColor(doc, item.checked ? colors.clubBlue : colors.navy);
  setFillColor(doc, item.checked ? colors.clubBlue : colors.white);
  doc.setLineWidth(0.35);
  doc.rect(item.x, item.y, item.size, item.size, "FD");
  if (item.checked) {
    drawLine(doc, "X", item.x + item.size / 2, item.y + item.size / 2 + 1.16, {
      size: 10,
      color: colors.white,
      style: "bold",
      align: "center",
    });
  }
  item.labelLines.forEach((line, i) => {
    drawLine(doc, line, item.labelX, textBaselineFromTop(item.labelY + i * item.lineHeight, item.fontSize), {
      size: item.fontSize,
      color: item.color,
    });
  });
}

function drawSignatureItem(doc: jsPDF, item: Extract<LayoutItem, { type: "signature" }>): void {
  const entry = item.entry;
  if (entry?.value) {
    if (
      (entry.method === "zeichnen" || entry.method === "hochladen") &&
      entry.value.startsWith("data:image")
    ) {
      try {
        drawFittedImage(
          doc,
          entry.value,
          { x: item.x, y: item.y, width: item.width, height: item.height - 0.8 },
          "bottomLeft"
        );
      } catch {
        /* skip */
      }
    } else if (entry.method === "getippt") {
      drawLine(doc, entry.value, item.x + 1, typedSignatureBaseline(item), {
        size: typedSignatureFontSize(entry.value, item.width),
        color: colors.navy,
        family: fonts.signature,
      });
    }
  }

  setDrawColor(doc, colors.navy);
  doc.setLineWidth(0.3);
  doc.line(item.x, item.y + item.height, item.x + item.width, item.y + item.height);

  signatureCaptionLines(item).forEach((line, i) => {
    drawLine(doc, line, item.x, textBaselineFromTop(signatureCaptionTop(item, i), sigTokens.captionSize), {
      size: sigTokens.captionSize,
      color: colors.muted,
    });
  });
}

async function drawItem(doc: jsPDF, item: LayoutItem): Promise<void> {
  switch (item.type) {
    case "text":
      drawTextItem(doc, item);
      break;
    case "rect":
      drawRectItem(doc, item);
      break;
    case "line":
      drawLineItem(doc, item);
      break;
    case "image":
      await drawImageItem(doc, item);
      break;
    case "checkbox":
      drawCheckboxItem(doc, item);
      break;
    case "signature":
      drawSignatureItem(doc, item);
      break;
  }
}

export async function renderLayoutToPdf(layout: LayoutDocument): Promise<Uint8Array> {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true, putOnlyUsedFonts: true });
  await registerFontsOnDoc(doc);

  for (let p = 0; p < layout.pages.length; p++) {
    if (p > 0) doc.addPage();
    const page = layout.pages[p]!;
    for (const item of page.items) {
      await drawItem(doc, item);
    }
    if (page.footerLeft) {
      drawLine(doc, page.footerLeft, pageMargins.horizontal, pageChrome.footerBaselineY, {
        size: 8.5,
        color: colors.muted,
      });
    }
    if (page.footerRight) {
      drawLine(doc, page.footerRight, A4.width - pageMargins.horizontal, pageChrome.footerBaselineY, {
        size: 8.5,
        color: colors.navy,
        align: "right",
      });
    }
  }

  return new Uint8Array(doc.output("arraybuffer"));
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
