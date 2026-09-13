import { sponsors, SPONSOR_TIER_LABEL } from "@/lib/data/sponsors";
import type { Sponsor, SponsorTier } from "@/lib/types";

export { SPONSOR_TIER_LABEL };
export type { Sponsor, SponsorTier };

export function getSponsors(): Sponsor[] {
  return sponsors;
}

export function getSponsorTierLabel(tier: SponsorTier): string {
  return SPONSOR_TIER_LABEL[tier];
}
