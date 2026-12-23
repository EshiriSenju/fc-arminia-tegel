import { fitFontSize, lineHeightFromFontSize, wrapText } from "@/lib/documents/layout/measure";
import type { LayoutSignatureItem } from "@/lib/documents/layout/types";
import { fonts, signature } from "@/lib/documents/theme/tokens";

const CAPTION_LINE_HEIGHT = lineHeightFromFontSize(signature.captionSize, 1.25);

/** Caption below the signature line: field label or Vorstand role. */
export function signatureCaptionLines(item: Pick<LayoutSignatureItem, "label" | "roleLabel" | "width">): string[] {
  const caption = item.roleLabel || item.label;
  return caption ? wrapText(caption, item.width, signature.captionSize) : [];
}

export function signatureCaptionTop(item: LayoutSignatureItem, line = 0): number {
  return item.y + item.height + signature.captionGap + line * CAPTION_LINE_HEIGHT;
}

export function signatureBlockHeight(
  item: Pick<LayoutSignatureItem, "label" | "roleLabel" | "width" | "height">
): number {
  return item.height + signature.captionGap + signatureCaptionLines(item).length * CAPTION_LINE_HEIGHT;
}

/** Typed signatures shrink until they fit on their line. */
export function typedSignatureFontSize(text: string, widthMm: number): number {
  return fitFontSize(text, widthMm - 2, signature.fontSize, fonts.signature);
}

/** Baseline of a typed signature, slightly above the signature line. */
export function typedSignatureBaseline(item: LayoutSignatureItem): number {
  return item.y + item.height - 2.6;
}
