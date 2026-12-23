import type { SignatureEntry } from "@/lib/admissions/types";

export type LayoutTextItem = {
  type: "text";
  x: number;
  y: number;
  width: number;
  fontSize: number;
  fontFamily: string;
  fontWeight?: "normal" | "bold";
  fontStyle?: "normal" | "italic";
  color: string;
  lines: string[];
  lineHeight: number;
  align?: "left" | "center" | "right";
  underline?: boolean;
};

export type LayoutRectItem = {
  type: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  stroke?: string;
  fill?: string;
  borderRadius?: number;
  lineWidth?: number;
};

export type LayoutLineItem = {
  type: "line";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  lineWidth?: number;
};

export type LayoutImageItem = {
  type: "image";
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  /** Images keep their aspect ratio inside the box. */
  position?: "center" | "top";
};

export type LayoutCheckboxItem = {
  type: "checkbox";
  x: number;
  y: number;
  size: number;
  checked: boolean;
  labelLines: string[];
  labelX: number;
  labelY: number;
  labelWidth: number;
  fontSize: number;
  lineHeight: number;
  color: string;
};

export type LayoutSignatureItem = {
  type: "signature";
  x: number;
  /** Top of the signature box. */
  y: number;
  width: number;
  height: number;
  /** Caption below the signature line (form field label). */
  label: string;
  /** Role caption below the signature line (Vorstand blocks). */
  roleLabel?: string;
  entry?: SignatureEntry;
};

export type LayoutItem =
  | LayoutTextItem
  | LayoutRectItem
  | LayoutLineItem
  | LayoutImageItem
  | LayoutCheckboxItem
  | LayoutSignatureItem;

export type LayoutPage = {
  pageNumber: number;
  items: LayoutItem[];
  footerLeft?: string;
  footerRight?: string;
  showCrest?: boolean;
};

export type LayoutDocument = {
  pages: LayoutPage[];
};
