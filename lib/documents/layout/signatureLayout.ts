import { lineHeightFromFontSize } from "@/lib/documents/layout/measure";
import type { LayoutSignatureItem } from "@/lib/documents/layout/types";
import { signature, spacing } from "@/lib/documents/theme/tokens";

const ROLE_FONT_SIZE = 8;

export function boardSignatureRoleLineHeight(): number {
  return lineHeightFromFontSize(ROLE_FONT_SIZE);
}

/** Total vertical space for a Vorstand signature block (handwritten name + line + role). */
export function boardSignatureBlockHeight(): number {
  return signature.height + spacing.xs + boardSignatureRoleLineHeight();
}

export function signatureBoxTopY(item: LayoutSignatureItem): number {
  return item.y;
}

export function signatureBlockHeight(item: LayoutSignatureItem): number {
  if (!item.roleLabel) return item.height + 5;
  return boardSignatureBlockHeight();
}

export { ROLE_FONT_SIZE as boardRoleFontSize };
