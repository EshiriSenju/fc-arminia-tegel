import { assets } from "@/lib/assets";
import type { Person } from "@/lib/types";

export type TeamCoach = {
  id: string;
  name: string;
  role: string;
  phone?: string;
  email?: string;
};

const BANNERS = {
  g: assets.teamBannerGJugend,
  f: assets.teamBannerFJugend,
  e: assets.teamBannerEJugend,
  d: assets.teamBannerDJugend,
} as const;

export const teamBannerBySlug: Record<string, string> = {
  "g-junioren": BANNERS.g,
  "f1-junioren": BANNERS.f,
  "f2-junioren": BANNERS.f,
  "f3-junioren": BANNERS.f,
  "e1-junioren": BANNERS.e,
  "e2-junioren": BANNERS.e,
  "d1-junioren": BANNERS.d,
  "d2-junioren": BANNERS.d,
};

export function getTeamBanner(slug: string): string {
  return teamBannerBySlug[slug] ?? assets.trainerPlaceholder;
}

/** Fallback trainers — replace names/contacts when known */
export const teamCoachesBySlug: Record<string, TeamCoach[]> = {
  "g-junioren": [{ id: "g-coach", name: "Name folgt", role: "Trainer/in" }],
  "f1-junioren": [{ id: "f1-coach", name: "Name folgt", role: "Trainer/in" }],
  "f2-junioren": [{ id: "f2-coach", name: "Name folgt", role: "Trainer/in" }],
  "f3-junioren": [{ id: "f3-coach", name: "Name folgt", role: "Trainer/in" }],
  "e1-junioren": [
    { id: "e1-coach-1", name: "Name folgt", role: "Trainer/in" },
    { id: "e1-coach-2", name: "Name folgt", role: "Co-Trainer/in" },
  ],
  "e2-junioren": [{ id: "e2-coach", name: "Name folgt", role: "Trainer/in" }],
  "d1-junioren": [{ id: "d1-coach", name: "Name folgt", role: "Trainer/in" }],
  "d2-junioren": [{ id: "d2-coach", name: "Name folgt", role: "Trainer/in" }],
};

export function getTeamCoaches(slug: string, fromCms?: Person[]): TeamCoach[] {
  if (fromCms && fromCms.length > 0) {
    return fromCms.map((person) => ({
      id: person._id,
      name: person.name,
      role: person.role || "Trainer/in",
      phone: person.phone,
      email: person.email,
    }));
  }

  return teamCoachesBySlug[slug] ?? [{ id: `${slug}-coach`, name: "Name folgt", role: "Trainer/in" }];
}
