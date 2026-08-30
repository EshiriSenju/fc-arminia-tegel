import type { TrainingField } from "@/lib/data/trainingPlan";

export type TeamTrainingSession = {
  day: "Dienstag" | "Donnerstag";
  time: string;
  field: TrainingField;
  note?: string;
};

export type TeamProfile = {
  tagline?: string;
  vibe: string;
  sessions: TeamTrainingSession[];
};

export const teamProfiles: Record<string, TeamProfile> = {
  "g-junioren": {
    vibe: "G-Jugend auf dem Kleinfeld, für die jüngsten Spielerinnen und Spieler im Verein.",
    sessions: [
      { day: "Dienstag", time: "16:00–17:00", field: "KF" },
      { day: "Donnerstag", time: "16:00–17:00", field: "KF" },
    ],
  },
  "f1-junioren": {
    vibe: "Training auf dem Kleinfeld, oft mit Eis danach.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "KF" },
      { day: "Donnerstag", time: "17:00–18:30", field: "KF", note: "Gemeinsam mit F2" },
    ],
  },
  "f2-junioren": {
    tagline: "Passspiel & Puddingschleichen.",
    vibe: "Donnerstags am Kleinfeld mit F1. Laut, wild und meistens mit Grinsen.",
    sessions: [{ day: "Donnerstag", time: "17:00–18:30", field: "KF", note: "Gemeinsam mit F1" }],
  },
  "f3-junioren": {
    vibe: "Abends auf dem Kleinfeld, wenn HF A und HF B schon belegt sind.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "KF" },
      { day: "Donnerstag", time: "18:30–19:30", field: "KF" },
    ],
  },
  "e1-junioren": {
    vibe: "Training auf HF A, oft gemeinsam mit E2.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E2" },
      { day: "Donnerstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E2" },
    ],
  },
  "e2-junioren": {
    vibe: "E1 und E2 trainieren zusammen auf HF A.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E1" },
      { day: "Donnerstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E1" },
    ],
  },
  "d1-junioren": {
    vibe: "D1-Jugend auf dem großen Feld. Einsatz, Taktik und Spielpraxis.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "HF A" },
      { day: "Donnerstag", time: "18:30–19:30", field: "HF A" },
    ],
  },
  "d2-junioren": {
    vibe: "Die älteste Jugend am Borsigpark. Training auf HF B.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "HF B" },
      { day: "Donnerstag", time: "18:30–19:30", field: "HF B" },
    ],
  },
};

export function getTeamProfile(slug: string): TeamProfile | undefined {
  return teamProfiles[slug];
}
