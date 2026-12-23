import { signatureBlockHeight } from "@/lib/documents/layout/signatureLayout";
import type { LayoutDocument, LayoutItem, LayoutTextItem } from "@/lib/documents/layout/types";
import { A4, PT_MM } from "@/lib/documents/theme/a4";

/** Layout stores x/y as top-left of item box in page-relative mm. */
export type PageBounds = {
  width: number;
  height: number;
};

export const PAGE_BOUNDS: PageBounds = { width: A4.width, height: A4.height };

/** jsPDF text() y is baseline; layout y is top of line box. The document fonts have an ascent of 0.8 em. */
export function textBaselineFromTop(topY: number, fontSizePt: number): number {
  return topY + fontSizePt * PT_MM * 0.8;
}

/**
 * Preview uses CSS: left=x, width=w, textAlign=align.
 * jsPDF uses x as anchor point depending on align option.
 * Convert layout box → jsPDF anchor x.
 */
export function pdfTextAnchorX(item: Pick<LayoutTextItem, "x" | "width" | "align">): number {
  switch (item.align) {
    case "center":
      return item.x + item.width / 2;
    case "right":
      return item.x + item.width;
    default:
      return item.x;
  }
}

export type LayoutGeometryIssue = {
  docId?: string;
  page: number;
  itemType: LayoutItem["type"];
  message: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
};

function itemBounds(item: LayoutItem): { x: number; y: number; width: number; height: number } {
  switch (item.type) {
    case "text": {
      const h = item.lines.length * item.lineHeight;
      return { x: item.x, y: item.y, width: item.width, height: h };
    }
    case "rect":
    case "image":
      return { x: item.x, y: item.y, width: item.width, height: item.height };
    case "line":
      return {
        x: Math.min(item.x1, item.x2),
        y: Math.min(item.y1, item.y2),
        width: Math.abs(item.x2 - item.x1) || 0.2,
        height: Math.abs(item.y2 - item.y1) || 0.2,
      };
    case "checkbox": {
      const h = Math.max(item.size, item.labelLines.length * item.lineHeight);
      return { x: item.x, y: item.y, width: item.size + item.labelWidth, height: h };
    }
    case "signature":
      return { x: item.x, y: item.y, width: item.width, height: signatureBlockHeight(item) };
    default:
      return { x: 0, y: 0, width: 0, height: 0 };
  }
}

export function validateLayoutGeometry(
  layout: LayoutDocument,
  docId?: string
): LayoutGeometryIssue[] {
  const issues: LayoutGeometryIssue[] = [];
  const tol = 0.5;

  for (const page of layout.pages) {
    for (const item of page.items) {
      const b = itemBounds(item);
      if (b.x < -tol) {
        issues.push({
          docId,
          page: page.pageNumber,
          itemType: item.type,
          message: `x < 0 (${b.x.toFixed(2)}mm)`,
          x: b.x,
          y: b.y,
          width: b.width,
          height: b.height,
        });
      }
      if (b.y < -tol) {
        issues.push({
          docId,
          page: page.pageNumber,
          itemType: item.type,
          message: `y < 0 (${b.y.toFixed(2)}mm)`,
          x: b.x,
          y: b.y,
          width: b.width,
          height: b.height,
        });
      }
      if (b.x + b.width > PAGE_BOUNDS.width + tol) {
        issues.push({
          docId,
          page: page.pageNumber,
          itemType: item.type,
          message: `extends past right edge (${(b.x + b.width).toFixed(2)}mm > ${PAGE_BOUNDS.width}mm)`,
          x: b.x,
          y: b.y,
          width: b.width,
          height: b.height,
        });
      }
      if (b.y + b.height > PAGE_BOUNDS.height + tol) {
        issues.push({
          docId,
          page: page.pageNumber,
          itemType: item.type,
          message: `extends past bottom edge (${(b.y + b.height).toFixed(2)}mm > ${PAGE_BOUNDS.height}mm)`,
          x: b.x,
          y: b.y,
          width: b.width,
          height: b.height,
        });
      }
    }
  }

  return issues;
}

export function assertLayoutGeometry(layout: LayoutDocument, docId?: string): void {
  if (process.env.NODE_ENV === "production") return;
  const issues = validateLayoutGeometry(layout, docId);
  if (issues.length === 0) return;
  const summary = issues
    .slice(0, 10)
    .map(
      (i) =>
        `[${docId ?? "?"} p${i.page} ${i.itemType}] ${i.message} @ x=${i.x.toFixed(1)} y=${i.y.toFixed(1)}`
    )
    .join("\n");
  console.warn(`Layout geometry issues (${issues.length}):\n${summary}`);
}
