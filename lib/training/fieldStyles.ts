import type { TrainingField } from "@/lib/data/trainingPlan";

export const FIELD_STYLES: Record<
  TrainingField,
  { badge: string; stripe: string; dot: string }
> = {
  "HF A": {
    badge: "bg-club-blue text-white border-club-blue shadow-[0_4px_14px_-4px_rgba(30,85,165,0.55)]",
    stripe: "bg-club-blue",
    dot: "bg-club-blue",
  },
  "HF B": {
    badge: "bg-navy text-white border-club-blue/50 shadow-[0_4px_14px_-4px_rgba(8,24,47,0.45)]",
    stripe: "bg-navy",
    dot: "bg-navy ring-2 ring-club-blue/40",
  },
  KF: {
    badge: "bg-white text-club-blue border-club-blue/35 shadow-sm",
    stripe: "bg-light-blue",
    dot: "bg-light-blue",
  },
};
