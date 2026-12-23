import { ptToMm } from "@/lib/documents/theme/a4";

/** Same palette as styles/globals.css. */
export const colors = {
  navy: "#08182f",
  clubBlue: "#1e55a5",
  clubTint: "#e4eef9",
  fieldFill: "#f5f9fd",
  line: "#c8d9ec",
  fieldLine: "#a9bdd6",
  muted: "#50617a",
  white: "#ffffff",
  red50: "#fef2f2",
  red200: "#fecaca",
  red700: "#b91c1c",
} as const;

/** Font families registered in theme/fonts.ts (PDF) and styles/globals.css (preview). */
export const fonts = {
  text: "ClubText",
  display: "ClubDisplay",
  symbols: "ClubSymbols",
  signature: "AlexBrush",
} as const;

export const spacing = {
  xs: ptToMm(2),
  sm: ptToMm(4),
  md: ptToMm(6),
  lg: ptToMm(8),
  xl: ptToMm(10),
  xxl: ptToMm(14),
} as const;

/** Crest and text block at the top of a document (mm). */
export const documentHeader = {
  crestSize: 21,
  gap: 5,
  ruleWidth: 0.7,
} as const;

export const checkbox = {
  size: 4.2,
  gap: 3,
} as const;

export const signature = {
  height: 16,
  captionGap: 1.4,
  captionSize: 8.5,
  fontSize: 26,
  columnGap: 8,
} as const;

export const ruleCard = {
  iconSize: 8,
  padding: 2.4,
  gap: 4,
} as const;

/** Form box: small label at the top, value below. */
export const formField = {
  labelSize: 8,
  valueSize: 11,
  paddingX: 2.6,
  paddingTop: 1.5,
  minHeight: 11.4,
  gap: 1.9,
  columnGap: 3,
} as const;

export const table = {
  paddingX: 3,
  paddingY: 1.9,
  fontSize: 10,
} as const;

export const uploadImage = {
  maxHeight: 190,
} as const;
