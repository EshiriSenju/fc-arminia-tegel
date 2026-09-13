/** Season-aware Mannschaft calculation — Arminia Connect spec */

export const AGE_GROUPS = [
  { label: "A-Jugend", maxSeasonAge: 18 },
  { label: "B-Jugend", maxSeasonAge: 16 },
  { label: "C-Jugend", maxSeasonAge: 14 },
  { label: "D-Jugend", maxSeasonAge: 12 },
  { label: "E-Jugend", maxSeasonAge: 10 },
  { label: "F-Jugend", maxSeasonAge: 8 },
  { label: "G-Jugend", maxSeasonAge: 6 },
] as const;

export const ADULT_LABEL = "Herren / Frauen (Erwachsene)";

export function getCurrentSeason(date = new Date()) {
  const year = date.getFullYear();
  const startYear = date.getMonth() >= 6 ? year : year - 1;
  const next = (startYear + 1) % 100;
  return {
    startYear,
    label: `${startYear}/${String(next).padStart(2, "0")}`,
  };
}

export function getMannschaftForBirthdate(
  birthdate: string | undefined,
  date = new Date()
): string {
  if (!birthdate) return "";
  const parsed = new Date(birthdate);
  if (Number.isNaN(parsed.getTime())) return "";

  const { startYear } = getCurrentSeason(date);
  const birthYear = parsed.getFullYear();
  const seasonAge = startYear - birthYear;

  if (seasonAge > 18) return ADULT_LABEL;

  const group = [...AGE_GROUPS].reverse().find((g) => seasonAge <= g.maxSeasonAge);
  return group?.label ?? ADULT_LABEL;
}
