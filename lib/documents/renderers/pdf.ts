import { jsPDF } from "jspdf";
import { pdfTextAnchorX, textBaselineFromTop } from "@/lib/documents/layout/coordinates";
import { boardRoleFontSize, signatureBoxTopY } from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem } from "@/lib/documents/layout/types";
import { A4, pageMargins } from "@/lib/documents/theme/a4";
import { registerFontsOnDoc } from "@/lib/documents/theme/fonts";
import { colors, signature as sigTokens, spacing } from "@/lib/documents/theme/tokens";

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

async function drawImageItem(doc: jsPDF, item: Extract<LayoutItem, { type: "image" }>): Promise<void> {
  try {
    const { resolveImageSrcForPdf } = await import("@/lib/documents/renderers/imageUtils");
    const src = await resolveImageSrcForPdf(item.src);
    const format =
      src.includes("image/png") || src.endsWith(".png") || src.startsWith("data:image/png")
        ? "PNG"
        : "JPEG";
    doc.addImage(src, format, item.x, item.y, item.width, item.height);
  } catch {
    /* skip broken images */
  }
}

function drawTextItem(doc: jsPDF, item: Extract<LayoutItem, { type: "text" }>): void {
  const style =
    item.fontWeight === "bold" && item.fontStyle === "italic"
      ? "bolditalic"
      : item.fontWeight === "bold"
        ? "bold"
        : item.fontStyle === "italic"
          ? "italic"
          : "normal";
  doc.setFont(item.fontFamily === "helvetica" ? "helvetica" : item.fontFamily, style);
  doc.setFontSize(item.fontSize);
  setTextColor(doc, item.color);

  const anchorX = pdfTextAnchorX(item);
  const align = item.align ?? "left";

  item.lines.forEach((line, i) => {
    const topY = item.y + i * item.lineHeight;
    const baselineY = textBaselineFromTop(topY, item.fontSize);
    doc.text(line, anchorX, baselineY, { align, maxWidth: item.width });
    if (item.underline) {
      const w = doc.getTextWidth(line);
      const lineX = align === "center" ? anchorX - w / 2 : align === "right" ? anchorX - w : anchorX;
      setDrawColor(doc, item.color);
      doc.line(lineX, baselineY + 0.5, lineX + w, baselineY + 0.5);
    }
  });
}

function drawRectItem(doc: jsPDF, item: Extract<LayoutItem, { type: "rect" }>): void {
  if (item.fill) {
    setFillColor(doc, item.fill);
    doc.rect(item.x, item.y, item.width, item.height, item.stroke ? "FD" : "F");
  }
  if (item.stroke) {
    setDrawColor(doc, item.stroke);
    doc.setLineWidth(item.lineWidth ?? 0.3);
    doc.rect(item.x, item.y, item.width, item.height, item.fill ? "FD" : "S");
  }
}

function drawLineItem(doc: jsPDF, item: Extract<LayoutItem, { type: "line" }>): void {
  setDrawColor(doc, item.stroke);
  doc.setLineWidth(item.lineWidth ?? 0.2);
  doc.line(item.x1, item.y1, item.x2, item.y2);
}

function drawCheckboxItem(doc: jsPDF, item: Extract<LayoutItem, { type: "checkbox" }>): void {
  setDrawColor(doc, item.checked ? colors.clubBlue : colors.navy);
  doc.setLineWidth(0.4);
  if (item.checked) setFillColor(doc, colors.clubTint);
  doc.rect(item.x, item.y, item.size, item.size, item.checked ? "FD" : "S");
  if (item.checked) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    setTextColor(doc, colors.clubBlue);
    doc.text("X", item.x + item.size * 0.25, item.y + item.size * 0.75);
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(item.fontSize);
  setTextColor(doc, item.color);
  item.labelLines.forEach((line, i) => {
    const topY = item.labelY + i * item.lineHeight;
    doc.text(line, item.labelX, textBaselineFromTop(topY, item.fontSize), {
      maxWidth: item.labelWidth,
    });
  });
}

async function drawSignatureItem(
  doc: jsPDF,
  item: Extract<LayoutItem, { type: "signature" }>
): Promise<void> {
  const isBoardBlock = Boolean(item.roleLabel);
  const boxTop = signatureBoxTopY(item);

  setDrawColor(doc, colors.clubBlue);
  doc.setLineWidth(0.3);
  doc.line(item.x, boxTop + item.height, item.x + item.width, boxTop + item.height);

  const entry = item.entry;
  if (entry?.value) {
    if (
      (entry.method === "zeichnen" || entry.method === "hochladen") &&
      entry.value.startsWith("data:image")
    ) {
      try {
        doc.addImage(entry.value, "PNG", item.x, boxTop, item.width, sigTokens.imageHeight);
      } catch {
        /* skip */
      }
    } else if (entry.method === "getippt") {
      doc.setFont("AlexBrush", "normal");
      doc.setFontSize(sigTokens.fontSize);
      setTextColor(doc, colors.navy);
      doc.text(entry.value, item.x, textBaselineFromTop(boxTop, sigTokens.fontSize));
    }
  }

  if (isBoardBlock && item.roleLabel) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(boardRoleFontSize);
    setTextColor(doc, colors.muted);
    doc.text(
      item.roleLabel,
      item.x,
      textBaselineFromTop(boxTop + item.height + spacing.xs, boardRoleFontSize)
    );
  } else if (item.label) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setTextColor(doc, colors.muted);
    doc.text(item.label, item.x + item.width / 2, item.y + item.height + 4, { align: "center" });
  }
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
      await drawSignatureItem(doc, item);
      break;
  }
}

export async function renderLayoutToPdf(layout: LayoutDocument): Promise<Uint8Array> {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  await registerFontsOnDoc(doc);

  for (let p = 0; p < layout.pages.length; p++) {
    if (p > 0) doc.addPage();
    const page = layout.pages[p]!;
    for (const item of page.items) {
      await drawItem(doc, item);
    }
    if (page.footerLeft) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      setTextColor(doc, colors.muted);
      doc.text(page.footerLeft, pageMargins.horizontal, A4.height - pageMargins.bottom + 4, {
        maxWidth: 113,
      });
    }
    if (page.footerRight) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      setTextColor(doc, colors.muted);
      doc.text(
        page.footerRight,
        A4.width - pageMargins.horizontal,
        A4.height - pageMargins.bottom + 4,
        { align: "right" }
      );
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
