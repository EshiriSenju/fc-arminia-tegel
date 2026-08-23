/** Official club assets from public/assets */
export const assets = {
  crest: "/assets/crest.png",
  crestEmbroidered: "/assets/logo-embroidered.jpg",
  crestWatermark: "/assets/crest-watermark.png",
  hero: "/assets/hero-background.jpg",
  flag: "/assets/arminia-flag.png",
  fabric: "/assets/fabric-blue.png",
  textureDark: "/assets/texture-dark.png",
  newsTemplate: "/assets/news-template.png",
  tactics: "/assets/tactics-pattern.png",
  trainerPlaceholder: "/assets/trainer-placeholder.jpg",
  vorstandPlaceholder: "/assets/vorstand-placeholder.png",
  teamBannerGJugend: "/assets/teams/g-jugend-banner.png",
  teamBannerFJugend: "/assets/teams/f-jugend-banner.png",
  teamBannerEJugend: "/assets/teams/e-jugend-banner.png",
  teamBannerDJugend: "/assets/teams/d-jugend-banner.png",
  newsWirGemeinsam: "/assets/austegelfürtegel.png",
  newsSommerfest: "/assets/Sommerfest.jpeg",
  newsAusAltJung: "/assets/aus alt machen wir jung.jpeg",
  vereinsgeschichte: "/assets/vereinsgeschichte.png",
} as const;

const CLUB_ASSET_DIMENSIONS: Record<string, { width: number; height: number }> = {
  [assets.newsTemplate]: { width: 1940, height: 811 },
  [assets.newsWirGemeinsam]: { width: 600, height: 350 },
  [assets.newsSommerfest]: { width: 600, height: 350 },
  [assets.newsAusAltJung]: { width: 600, height: 350 },
  [assets.tactics]: { width: 1536, height: 1024 },
  [assets.vereinsgeschichte]: { width: 1024, height: 597 },
};

export function getClubAssetDimensions(src: string) {
  const path = src.split("?")[0]?.split("#")[0] ?? src;
  return CLUB_ASSET_DIMENSIONS[path];
}

/** Wide designed banners (e.g. news header) — render at natural aspect, not 16:9 crop */
export function isWideClubBanner(src: string): boolean {
  const dims = getClubAssetDimensions(src);
  if (!dims) return src === assets.newsTemplate;
  return dims.width / dims.height >= 2;
}

export function isClubAsset(src: string) {
  return src.startsWith("/assets/");
}
