/**
 * Per-team FUSSBALL.DE Mannschafts-URL (Saison 2026/27).
 * team-id is parsed automatically from the URL.
 */

export const FUSSBALL_CLUB_URL =
  "https://www.fussball.de/verein/fc-arminia-tegel-77-berlin/-/id/00R9VH44TG000000VV0AG83KVTC31RDF";

const SAISON = "2627";

const teamUrl = (path: string, teamId: string) =>
  `https://www.fussball.de/mannschaft/${path}/-/saison/${SAISON}/team-id/${teamId}`;

/** Site slug → fussball.de Mannschaftsseite */
export const teamFussballProfileUrls: Record<string, string | undefined> = {
  /** Combined G1–G3 page — FUSSBALL.DE data from G1 (G2/G3 have separate entries) */
  "g-junioren": teamUrl(
    "fc-arminia-tegel-1-fc-arminia-tegel-77-berlin",
    "02TJ64SO10000000VS5489BRVTS0PAOT"
  ),
  "f1-junioren": teamUrl(
    "fc-arminia-tegel-fc-arminia-tegel-77-berlin",
    "023R1SBH6K000000VS548985VT5V9K59"
  ),
  /** F2 & F3 share F.C. Arminia Tegel III on FUSSBALL.DE */
  "f2-junioren": teamUrl(
    "fc-arminia-tegel-iii-fc-arminia-tegel-77-berlin",
    "0316N2MFEG000000VS5489BSVSCPI5U4"
  ),
  "f3-junioren": teamUrl(
    "fc-arminia-tegel-iii-fc-arminia-tegel-77-berlin",
    "0316N2MFEG000000VS5489BSVSCPI5U4"
  ),
  "e1-junioren": teamUrl(
    "fc-arminia-tegel-fc-arminia-tegel-77-berlin",
    "01JOTG97VC000000VV0AG80NVT8N0922"
  ),
  "e2-junioren": teamUrl(
    "fc-arminia-tegel-ii-fc-arminia-tegel-77-berlin",
    "02M7TQ615K000000VS5489B2VUHJA7LU"
  ),
  "d1-junioren": teamUrl(
    "fc-arminia-tegel-fc-arminia-tegel-77-berlin",
    "027GIHRNK0000000VS5489B2VVDR0U48"
  ),
  "d2-junioren": teamUrl(
    "fc-arminia-tegel-ii-fc-arminia-tegel-77-berlin",
    "0316N75AD8000000VS5489BSVSCPI5U4"
  ),
};

export function getTeamFussballProfileUrl(slug: string): string | undefined {
  return teamFussballProfileUrls[slug];
}
