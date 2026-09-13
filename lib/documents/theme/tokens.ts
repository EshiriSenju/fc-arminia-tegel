import { ptToMm } from "@/lib/documents/theme/a4";

export const colors = {
  navy: "#08182f",
  clubBlue: "#1e55a5",
  clubTint: "#e4eef9",
  line: "#c8d9ec",
  muted: "#5a6b82",
  white: "#ffffff",
  red50: "#fef2f2",
  red200: "#fecaca",
} as const;

export const fonts = {
  body: "Helvetica",
  bodyBold: "Helvetica-Bold",
  signature: "AlexBrush",
} as const;

export const fontSizes = {
  xs: 8,
  sm: 9,
  body: 10,
  md: 11,
  titleMd: 13,
  titleLg: 16,
} as const;

export const lineHeights = {
  body: 1.45,
  tight: 1.2,
} as const;

export function lineHeightMm(fontSizePt: number, ratio = lineHeights.body): number {
  return ptToMm(fontSizePt * ratio);
}

export const spacing = {
  xs: ptToMm(2),
  sm: ptToMm(4),
  md: ptToMm(6),
  lg: ptToMm(8),
  xl: ptToMm(10),
  xxl: ptToMm(14),
} as const;

export const crest = {
  width: ptToMm(64),
  height: ptToMm(64),
} as const;

export const checkbox = {
  size: ptToMm(11),
  gap: ptToMm(6),
} as const;

export const signature = {
  height: ptToMm(36),
  imageHeight: ptToMm(32),
  fontSize: 22,
} as const;

export const ruleCard = {
  iconSize: ptToMm(16),
  padding: ptToMm(8),
  gap: ptToMm(8),
  borderRadius: ptToMm(4),
} as const;

export const formLine = {
  minHeight: ptToMm(16),
  marginBottom: ptToMm(8),
} as const;

export const table = {
  rowPadding: ptToMm(4),
  fontSize: 9,
} as const;

export const uploadImage = {
  maxHeight: ptToMm(420),
} as const;
