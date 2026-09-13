import { assetUrl } from "@/lib/documents/theme/fonts";

const BASE = "/assets/documents/vereinsregeln";

export const VEREINSREGELN_ICONS = {
  clock: assetUrl(`${BASE}/clock.svg`),
  phone: assetUrl(`${BASE}/phone.svg`),
  boots: assetUrl(`${BASE}/boots.svg`),
  water: assetUrl(`${BASE}/water.svg`),
  listen: assetUrl(`${BASE}/listen.svg`),
  noFight: assetUrl(`${BASE}/no-fight.svg`),
  fairPlay: assetUrl(`${BASE}/fair-play.svg`),
  team: assetUrl(`${BASE}/team.svg`),
  handshake: assetUrl(`${BASE}/handshake.svg`),
  referee: assetUrl(`${BASE}/referee.svg`),
  bench: assetUrl(`${BASE}/bench.svg`),
  cleanup: assetUrl(`${BASE}/cleanup.svg`),
  practice: assetUrl(`${BASE}/practice.svg`),
} as const;
