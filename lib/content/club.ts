import { clubHistory } from "@/lib/data/clubHistory";
import {
  trainingPlan,
  TRAINING_FIELD_INFO,
  TRAINING_LOCATION,
  TEAM_COUNT_LABEL,
} from "@/lib/data/trainingPlan";
import { identityStripItems } from "@/lib/data/pages/home";
import { vereinSections, vereinHeroSubtitle } from "@/lib/data/pages/verein";
import { mitmachenPaths, mitmachenHeroSubtitle } from "@/lib/data/pages/mitmachen";
import type { HistoryEntry, TrainingField, TrainingSlot } from "@/lib/types";

export type { HistoryEntry, TrainingField, TrainingSlot };

export function getClubHistory(): HistoryEntry[] {
  return clubHistory;
}

export function getTrainingPlan(): TrainingSlot[] {
  return trainingPlan;
}

export function getTrainingFieldInfo(): Record<TrainingField, string> {
  return TRAINING_FIELD_INFO;
}

export function getTrainingLocation(): string {
  return TRAINING_LOCATION;
}

export function getTeamCountLabel(): string {
  return TEAM_COUNT_LABEL;
}

export function getIdentityStripItems() {
  return identityStripItems;
}

export function getVereinSections() {
  return vereinSections;
}

export function getVereinHeroSubtitle() {
  return vereinHeroSubtitle;
}

export function getMitmachenPaths() {
  return mitmachenPaths;
}

export function getMitmachenHeroSubtitle() {
  return mitmachenHeroSubtitle;
}

export { getTeamFussballProfileUrl, FUSSBALL_CLUB_URL } from "@/lib/data/fussballWidgets";
