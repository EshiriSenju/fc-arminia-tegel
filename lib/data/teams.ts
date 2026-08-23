import type { Team } from "@/lib/types";

/** Youngest (G) → oldest (D) */
export const fallbackTeams: Team[] = [
  {
    _id: "team-g",
    name: "G1–G3 Junioren (Bambinis/U7)",
    slug: "g-junioren",
    category: "Junioren",
    sortOrder: 1,
    trainingInfo: "Di & Do, 16:00–17:00 Uhr · KF",
  },
  {
    _id: "team-f1",
    name: "F1 Junioren (U8/U9)",
    slug: "f1-junioren",
    category: "Junioren",
    sortOrder: 2,
    trainingInfo: "Di, 17:00–18:30 Uhr · KF · Do, 17:00–18:30 Uhr · KF (mit F2)",
  },
  {
    _id: "team-f2",
    name: "F2 Junioren (U8/U9)",
    slug: "f2-junioren",
    category: "Junioren",
    sortOrder: 3,
    trainingInfo: "Do, 17:00–18:30 Uhr · KF (gemeinsam mit F1)",
  },
  {
    _id: "team-f3",
    name: "F3 Junioren (U8/U9)",
    slug: "f3-junioren",
    category: "Junioren",
    sortOrder: 4,
    trainingInfo: "Di & Do, 18:30–19:30 Uhr · KF",
  },
  {
    _id: "team-e1",
    name: "E1 Junioren (U10/U11)",
    slug: "e1-junioren",
    category: "Junioren",
    sortOrder: 5,
    trainingInfo: "Di & Do, 17:00–18:30 Uhr · HF A (gemeinsam mit E2)",
  },
  {
    _id: "team-e2",
    name: "E2 Junioren (U10/U11)",
    slug: "e2-junioren",
    category: "Junioren",
    sortOrder: 6,
    trainingInfo: "Di & Do, 17:00–18:30 Uhr · HF A (gemeinsam mit E1)",
  },
  {
    _id: "team-d1",
    name: "D1 Junioren (U12/U13)",
    slug: "d1-junioren",
    category: "Junioren",
    sortOrder: 7,
    trainingInfo: "Di & Do, 18:30–19:30 Uhr · HF A",
  },
  {
    _id: "team-d2",
    name: "D2 Junioren (U12/U13)",
    slug: "d2-junioren",
    category: "Junioren",
    sortOrder: 8,
    trainingInfo: "Di & Do, 18:30–19:30 Uhr · HF B",
  },
];

export const TEAM_AGE_GROUPS = [
  { id: "g", label: "G-Jugend", ages: "U6 · U7", slugs: ["g-junioren"] },
  { id: "f", label: "F-Jugend", ages: "U8 · U9", slugs: ["f1-junioren", "f2-junioren", "f3-junioren"] },
  { id: "e", label: "E-Jugend", ages: "U10 · U11", slugs: ["e1-junioren", "e2-junioren"] },
  { id: "d", label: "D-Jugend", ages: "U12 · U13", slugs: ["d1-junioren", "d2-junioren"] },
] as const;

const TEAM_SHORT_LABELS: Record<string, string> = {
  "g-junioren": "G1–G3",
  "f1-junioren": "F1",
  "f2-junioren": "F2",
  "f3-junioren": "F3",
  "e1-junioren": "E1",
  "e2-junioren": "E2",
  "d1-junioren": "D1",
  "d2-junioren": "D2",
};

export function getTeamShortLabel(slug: string): string {
  return TEAM_SHORT_LABELS[slug] ?? slug;
}

export function sortTeamsByAge(teams: Team[]) {
  return [...teams].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}
