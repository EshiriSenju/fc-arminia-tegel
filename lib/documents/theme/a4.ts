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

/** Page margins in mm. The top margin leaves room for the club colour band. */
export const pageMargins = {
  top: 15,
  bottom: 18,
  horizontal: 16,
} as const;

export const pageChrome = {
  headerHeight: 4.6,
  accentHeight: 1.2,
  footerRuleY: 283.5,
  footerBaselineY: 288.6,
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
