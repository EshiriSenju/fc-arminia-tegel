/** Detects the real file type from its first bytes. The name and type sent by a browser are not trusted. */
export function detectFileType(bytes: Uint8Array): { mimeType: string; extension: string } | null {
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { mimeType: "application/pdf", extension: ".pdf" };
  if (starts(0xff, 0xd8, 0xff)) return { mimeType: "image/jpeg", extension: ".jpg" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mimeType: "image/png", extension: ".png" };
  return null;
}
