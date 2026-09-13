import {
  trainers,
  trainerById,
  getTrainerById,
  getLocalTeamCoaches,
  teamCoachAssignments,
} from "@/lib/data/trainers";
import { getTeamCoaches } from "@/lib/data/teamCoaches";
import type { Person, TeamCoach, Trainer } from "@/lib/types";

export { getTeamCoaches, getLocalTeamCoaches, teamCoachAssignments };

export function getTrainers(): Trainer[] {
  return trainers;
}

export function getTrainer(id: string): Trainer | undefined {
  return getTrainerById(id);
}

export function getTrainerMap(): Record<string, Trainer> {
  return trainerById;
}

export function getTeamCoachesForSlug(slug: string, cmsCoaches?: Person[]): TeamCoach[] {
  return getTeamCoaches(slug, cmsCoaches);
}
