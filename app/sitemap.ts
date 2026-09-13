import type { MetadataRoute } from "next";
import { getPostSlugs, getTeamSlugs } from "@/lib/content";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://arminia-tegel.de";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "/aktuelles",
    "/mannschaften",
    "/verein",
    "/verein/ueber-uns",
    "/verein/geschichte",
    "/verein/vorstand",
    "/verein/mitgliedschaft",
    "/verein/trainingszeiten",
    "/verein/dokumente",
    "/kontakt",
    "/mitmachen",
    "/spieleraufnahme",
    "/spieleraufnahme/antrag",
    "/impressum",
    "/datenschutz",
  ];

  const [postSlugs, teamSlugs] = await Promise.all([getPostSlugs(), getTeamSlugs()]);

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8,
  }));

  const postEntries: MetadataRoute.Sitemap = postSlugs.map((slug) => ({
    url: `${siteUrl}/aktuelles/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const teamEntries: MetadataRoute.Sitemap = teamSlugs.map((slug) => ({
    url: `${siteUrl}/mannschaften/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...postEntries, ...teamEntries];
}
