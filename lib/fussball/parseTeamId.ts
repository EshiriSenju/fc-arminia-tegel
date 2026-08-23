/** Extract fussball.de team-id from a Mannschaft URL or raw id. Strips hash fragments. */
export function parseFussballTeamId(input: string): string | null {
  const trimmed = input.trim().split("#")[0]?.split("?")[0] ?? "";
  if (!trimmed) return null;

  const fromUrl = trimmed.match(/team-id\/([A-Z0-9]+)/i);
  if (fromUrl?.[1]) return fromUrl[1];

  if (/^[A-Z0-9]{20,}$/i.test(trimmed)) return trimmed;

  return null;
}
