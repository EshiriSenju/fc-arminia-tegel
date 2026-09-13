import type { Metadata } from "next";
import type { SiteSettings } from "@/lib/types";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://arminia-tegel.de";

export function buildMetadata({
  title,
  description,
  path = "",
  image = "/assets/banner.jpg",
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = title
    ? `${title} | F.C. Arminia Tegel 1977 e.V.`
    : "F.C. Arminia Tegel 1977 e.V. – Fußball aus Tegel";
  const desc =
    description ||
    "F.C. Arminia Tegel 1977 e.V. – Fußballverein in Tegel, Berlin. 8 Junioren-Teams am Borsigpark. Seit 1977.";

  const url = `${siteUrl}${path}`;
  const imageUrl = image.startsWith("http") ? image : `${siteUrl}${image}`;

  return {
    title: fullTitle,
    description: desc,
    metadataBase: new URL(siteUrl),
    openGraph: {
      title: fullTitle,
      description: desc,
      url,
      siteName: "F.C. Arminia Tegel 1977 e.V.",
      locale: "de_DE",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [imageUrl],
    },
    alternates: { canonical: url },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: settings.clubName,
    url: siteUrl,
    logo: `${siteUrl}/assets/crest.png`,
    description: settings.seoDescription,
    slogan: settings.slogan,
    foundingDate: "1977",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      postalCode: settings.postalCode,
      addressLocality: settings.city,
      addressCountry: "DE",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.phone,
      email: settings.email,
      contactType: "customer service",
      availableLanguage: "German",
    },
  };
}
