import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://arminia-tegel.de";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/studio/", "/api/", "/maintenance", "/aufnahme-pruefung", "/dokumenten-test"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
