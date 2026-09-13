import { fallbackSiteSettings } from "@/lib/data/fallback";
import { fetchSanity } from "@/lib/content/providers/sanity";
import type { SiteSettings } from "@/lib/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  const data = await fetchSanity<SiteSettings>(`*[_type == "siteSettings"][0]`);
  return data ? { ...fallbackSiteSettings, ...data } : fallbackSiteSettings;
}

/** Local fallback only — useful for maintenance mode or static previews */
export function getLocalSiteSettings(): SiteSettings {
  return fallbackSiteSettings;
}
