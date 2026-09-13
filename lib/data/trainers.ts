import type { TeamCoach, Trainer } from "@/lib/types";

/** Single source of truth for trainer/coach identities */
export const trainers: Trainer[] = [
  { id: "marcel-peters", name: "Marcel Peters" },
  { id: "sah-versheri", name: "Sah Versheri", teamDisplayName: "Sah Versheri (Junior)" },
  { id: "frank-reinecke", name: "Frank Reinecke" },
  { id: "manuel-haak", name: "Manuel Haak" },
  { id: "sascha-buttchereit", name: "Sascha Buttchereit" },
  { id: "ralf-dietrich", name: "Ralf Dietrich" },
  { id: "andreas-liegener", name: "Andreas Liegener" },
  { id: "heinz-georg-blume", name: "Heinz-Georg Blume" },
];

export const trainerById: Record<string, Trainer> = Object.fromEntries(
  trainers.map((trainer) => [trainer.id, trainer])
);

export type TeamCoachAssignment = {
  trainerId: string;
  role: string;
};

const GF_ASSIGNMENTS: TeamCoachAssignment[] = [
  { trainerId: "marcel-peters", role: "Trainer" },
  { trainerId: "sah-versheri", role: "Trainer" },
];

const F23_ASSIGNMENTS: TeamCoachAssignment[] = [
  { trainerId: "frank-reinecke", role: "Trainer" },
  ...GF_ASSIGNMENTS,
];

/** Team slug → assigned trainers (local fallback when CMS coaches are absent) */
export const teamCoachAssignments: Record<string, TeamCoachAssignment[]> = {
  "g-junioren": GF_ASSIGNMENTS,
  "f1-junioren": GF_ASSIGNMENTS,
  "f2-junioren": F23_ASSIGNMENTS,
  "f3-junioren": F23_ASSIGNMENTS,
  "e1-junioren": [{ trainerId: "manuel-haak", role: "Trainer" }],
  "e2-junioren": [{ trainerId: "sascha-buttchereit", role: "Trainer" }],
  "d1-junioren": [{ trainerId: "ralf-dietrich", role: "Trainer" }],
  "d2-junioren": [
    { trainerId: "andreas-liegener", role: "Trainer" },
    { trainerId: "heinz-georg-blume", role: "Co-Trainer" },
  ],
};

export function resolveTrainerCoach(trainer: Trainer, role: string): TeamCoach {
  return {
    id: trainer.id,
    name: trainer.teamDisplayName ?? trainer.name,
    role,
    phone: trainer.phone,
    email: trainer.email,
  };
}

export function getTrainerById(id: string): Trainer | undefined {
  return trainerById[id];
}

export function getLocalTeamCoaches(slug: string): TeamCoach[] {
  const assignments = teamCoachAssignments[slug];
  if (!assignments) {
    return [{ id: `${slug}-coach`, name: "Name folgt", role: "Trainer/in" }];
  }

  return assignments.map(({ trainerId, role }) => {
    const trainer = trainerById[trainerId];
    if (!trainer) {
      return { id: trainerId, name: "Name folgt", role };
    }
    return resolveTrainerCoach(trainer, role);
  });
}
