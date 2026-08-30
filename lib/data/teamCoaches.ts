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

const GF_COACHES: TeamCoach[] = [
  { id: "gf-coach-marcel", name: "Marcel Gutermann", role: "Trainer" },
  { id: "gf-coach-sah", name: "Sah Versheri (Junior)", role: "Trainer" },
];

const F23_COACHES: TeamCoach[] = [
  { id: "f23-coach-frank", name: "Frank Reinecke", role: "Trainer" },
  ...GF_COACHES,
];

/** Fallback trainers — replace names/contacts when known */
export const teamCoachesBySlug: Record<string, TeamCoach[]> = {
  "g-junioren": GF_COACHES,
  "f1-junioren": GF_COACHES,
  "f2-junioren": F23_COACHES,
  "f3-junioren": F23_COACHES,
  "e1-junioren": [{ id: "e1-coach-manuel", name: "Manuel Haak", role: "Trainer" }],
  "e2-junioren": [{ id: "e2-coach-sascha", name: "Sascha Buttchereit", role: "Trainer" }],
  "d1-junioren": [{ id: "d1-coach-ralf", name: "Ralf Dietrich", role: "Trainer" }],
  "d2-junioren": [
    { id: "d2-coach-andreas", name: "Andreas Liegener", role: "Trainer" },
    { id: "d2-coach-heinz", name: "Heinz-Georg Blume", role: "Co-Trainer" },
  ],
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
