/** Teams from E-Jugend upward — show final match scores when available */
export const MATCH_SCORE_TEAM_SLUGS = new Set([
  "e1-junioren",
  "e2-junioren",
  "d1-junioren",
  "d2-junioren",
]);

export function teamSupportsMatchScores(slug: string): boolean {
  return MATCH_SCORE_TEAM_SLUGS.has(slug);
}
