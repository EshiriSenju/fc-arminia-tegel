export type SponsorTier = "sponsor" | "partner";

export interface Sponsor {
  id: string;
  name: string;
  logo: string;
  href?: string;
  tier?: SponsorTier;
}

export const sponsors: Sponsor[] = [
  {
    id: "kaercher",
    name: "Kärcher",
    logo: "/assets/sponsors/kaercher-logo.svg",
    href: "https://www.kaercher.com/de/",
    tier: "sponsor",
  },
  {
    id: "rewe-borsigturm",
    name: "REWE Am Borsigturm",
    logo: "/assets/sponsors/rewe-logo.svg",
    href: "https://www.rewe.de/marktsuche/markt?marketId=66009404",
    tier: "partner",
  },
  {
    id: "grosskuechenzentrum",
    name: "GroßküchenZentrum",
    logo: "/assets/sponsors/grosskuechenzentrum-logo.png",
    href: "https://www.grosskuechenzentrum.de/",
    tier: "partner",
  },
  {
    id: "intersport-voswinkel",
    name: "Intersport Voswinkel",
    logo: "/assets/sponsors/intersport-voswinkel.jpg",
    tier: "partner",
  },
];

export const SPONSOR_TIER_LABEL: Record<SponsorTier, string> = {
  sponsor: "Sponsor",
  partner: "Partner",
};
