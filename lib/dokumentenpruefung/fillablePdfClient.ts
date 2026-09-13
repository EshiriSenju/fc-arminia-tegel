import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { FillableField, FillablePdfSchema } from "@/lib/dokumentenpruefung/bfvFillableSchemas";

export function defaultFieldValues(schema: FillablePdfSchema): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of schema.fields) {
    if (field.defaultValue) values[field.id] = field.defaultValue;
  }
  return values;
}

export function formatFieldValue(field: FillableField, value: string): string {
  if (!value) return "";
  if (field.type === "select" && field.options) {
    const opt = field.options.find((o) => o.value === value);
    return opt ? opt.label : value;
  }
  if (field.type === "checkbox") return value === "true" ? "Ja" : "";
  return value;
}

export async function renderPdfPageImages(pdfUrl: string, scale = 1.2): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const data = await fetch(pdfUrl).then((r) => r.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const images: string[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    images.push(canvas.toDataURL("image/png"));
  }

  return images;
}

function wrapText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function fillPdfWithValues(
  pdfUrl: string,
  schema: FillablePdfSchema,
  values: Record<string, string>
): Promise<Uint8Array> {
  const bytes = await fetch(pdfUrl).then((r) => r.arrayBuffer());
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();

  for (const field of schema.fields) {
    const raw = values[field.id] ?? field.defaultValue ?? "";
    const text = formatFieldValue(field, raw);
    if (!text || !field.placement) continue;

    const page = pages[field.placement.page];
    if (!page) continue;

    const size = field.placement.size ?? 9;
    const maxWidth = field.placement.maxWidth ?? 400;
    const maxChars = Math.max(12, Math.floor(maxWidth / (size * 0.55)));
    const lines = wrapText(text, maxChars);

    lines.forEach((line, idx) => {
      page.drawText(line, {
        x: field.placement!.x,
        y: field.placement!.y - idx * (size + 2),
        size,
        font,
        color: rgb(0.05, 0.15, 0.45),
      });
    });
  }

  return pdf.save();
}

export function downloadBytes(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
