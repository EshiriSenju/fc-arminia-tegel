/** A4 page geometry — single source for preview and PDF. */
export const A4 = {
  width: 210,
  height: 297,
} as const;

/** Points to millimetres (1 pt = 0.352778 mm). */
export const PT_MM = 0.352778;

export function ptToMm(pt: number): number {
  return pt * PT_MM;
}

export function mmToPt(mm: number): number {
  return mm / PT_MM;
}

/** Page margins in mm (converted from legacy react-pdf pt values: 36/40/48). */
export const pageMargins = {
  top: ptToMm(36),
  bottom: ptToMm(48),
  horizontal: ptToMm(40),
} as const;

export function contentArea() {
  return {
    x: pageMargins.horizontal,
    y: pageMargins.top,
    width: A4.width - pageMargins.horizontal * 2,
    height: A4.height - pageMargins.top - pageMargins.bottom,
  };
}

export function bottomLimit(): number {
  return A4.height - pageMargins.bottom;
}
