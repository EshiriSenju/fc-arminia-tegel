export type TrainingField = "HF A" | "HF B" | "KF";

export type TrainingSlot = {
  day: "Dienstag" | "Donnerstag";
  time: string;
  team: string;
  field: TrainingField | null;
};

export const TRAINING_FIELD_INFO: Record<TrainingField, string> = {
  "HF A": "Großfeld, Hälfte A",
  "HF B": "Großfeld, Hälfte B",
  KF: "Kleinfeld",
};

export const trainingPlan: TrainingSlot[] = [
  { day: "Dienstag", time: "16:00–17:00", team: "G1–G3", field: "KF" },
  { day: "Dienstag", time: "17:00–18:30", team: "1.E–2.E", field: "HF A" },
  { day: "Dienstag", time: "17:00–18:30", team: "1.F", field: "KF" },
  { day: "Dienstag", time: "18:30–19:30", team: "1.D", field: "HF A" },
  { day: "Dienstag", time: "18:30–19:30", team: "2.D", field: "HF B" },
  { day: "Dienstag", time: "18:30–19:30", team: "F3", field: "KF" },
  { day: "Donnerstag", time: "16:00–17:00", team: "G1–G3", field: "KF" },
  { day: "Donnerstag", time: "17:00–18:30", team: "1.E–2.E", field: "HF A" },
  { day: "Donnerstag", time: "17:00–18:30", team: "1.F/2.F", field: "KF" },
  { day: "Donnerstag", time: "18:30–19:30", team: "1.D", field: "HF A" },
  { day: "Donnerstag", time: "18:30–19:30", team: "2.D", field: "HF B" },
  { day: "Donnerstag", time: "18:30–19:30", team: "F3", field: "KF" },
];

export const TRAINING_LOCATION = "Sportanlage Borsigpark, Berlin-Tegel";

export const TEAM_COUNT_LABEL = "8 Junioren-Teams";
