import type { TrainingField } from "@/lib/data/trainingPlan";

export type TeamTrainingSession = {
  day: "Dienstag" | "Donnerstag";
  time: string;
  field: TrainingField;
  note?: string;
};

export type TeamProfile = {
  tagline: string;
  vibe: string;
  sessions: TeamTrainingSession[];
};

export const teamProfiles: Record<string, TeamProfile> = {
  "g-junioren": {
    tagline: "Kleine Füße, große Träume.",
    vibe: "Hier beginnt die Arminia-Reise — Bambinis mit Herz, Humor und dem ersten Kick am Kleinfeld.",
    sessions: [
      { day: "Dienstag", time: "16:00–17:00", field: "KF" },
      { day: "Donnerstag", time: "16:00–17:00", field: "KF" },
    ],
  },
  "f1-junioren": {
    tagline: "Erste Flanken, erste Freunde.",
    vibe: "Ballgefühl, Teamgefühl, Eis nach dem Training — willkommen in der Fun-Zone.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "KF" },
      { day: "Donnerstag", time: "17:00–18:30", field: "KF", note: "Gemeinsam mit F2" },
    ],
  },
  "f2-junioren": {
    tagline: "Passspiel & Puddingschleichen.",
    vibe: "Donnerstags am Kleinfeld mit F1 — laut, wild und immer mit einem Grinsen.",
    sessions: [{ day: "Donnerstag", time: "17:00–18:30", field: "KF", note: "Gemeinsam mit F1" }],
  },
  "f3-junioren": {
    tagline: "Technik, Tempo, Tore.",
    vibe: "Abends auf dem Kleinfeld — wenn die Großen schon HF A und HF B belegen, rocken wir KF.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "KF" },
      { day: "Donnerstag", time: "18:30–19:30", field: "KF" },
    ],
  },
  "e1-junioren": {
    tagline: "Schon richtig Tempo.",
    vibe: "HF A, volle Energie — hier wird aus Kicker:innen richtige Fußballer:innen.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E2" },
      { day: "Donnerstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E2" },
    ],
  },
  "e2-junioren": {
    tagline: "Zwei Teams, ein Herz.",
    vibe: "Gemeinsames Training mit E1 auf HF A — lauter Support, stärkerer Zusammenhalt.",
    sessions: [
      { day: "Dienstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E1" },
      { day: "Donnerstag", time: "17:00–18:30", field: "HF A", note: "Gemeinsam mit E1" },
    ],
  },
  "d1-junioren": {
    tagline: "Großes Feld, große Pläne.",
    vibe: "HF A ist unser Revier — hier zählt Einsatz, Taktik und der Blick fürs nächste Tor.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "HF A" },
      { day: "Donnerstag", time: "18:30–19:30", field: "HF A" },
    ],
  },
  "d2-junioren": {
    tagline: "HF B — unser Kampfplatz.",
    vibe: "Die älteste Jugend am Borsigpark: kämpfen, lernen, für Tegel spielen.",
    sessions: [
      { day: "Dienstag", time: "18:30–19:30", field: "HF B" },
      { day: "Donnerstag", time: "18:30–19:30", field: "HF B" },
    ],
  },
};

export function getTeamProfile(slug: string): TeamProfile | undefined {
  return teamProfiles[slug];
}
