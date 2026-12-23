import { cn } from "@/lib/utils";
import { getTrainingPlan, getTrainingLocation, getTrainingFieldInfo } from "@/lib/content";
import { FIELD_STYLES } from "@/lib/training/fieldStyles";
import type { TrainingField } from "@/lib/types";
import { FieldBadge } from "@/components/verein/FieldBadge";

export function TrainingScheduleTable() {
  const trainingPlan = getTrainingPlan();
  const trainingLocation = getTrainingLocation();

  return (
    <div className="relative overflow-hidden rounded-sm border border-line bg-white">
      <div className="border-b border-line bg-club-tint/40 px-5 py-5 md:px-6">
        <p className="text-label text-club-blue mb-1">Trainingsplan</p>
        <h2 className="font-display text-2xl font-bold uppercase text-navy">Alle Mannschaften</h2>
        <p className="mt-2 text-sm text-muted">{trainingLocation}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line bg-navy/5 text-left">
              <th className="px-4 py-3 font-display text-sm font-semibold uppercase tracking-wide text-navy">Tag</th>
              <th className="px-4 py-3 font-display text-sm font-semibold uppercase tracking-wide text-navy">Zeit</th>
              <th className="px-4 py-3 font-display text-sm font-semibold uppercase tracking-wide text-navy">Team</th>
              <th className="px-4 py-3 font-display text-sm font-semibold uppercase tracking-wide text-navy">Feld</th>
            </tr>
          </thead>
          <tbody>
            {trainingPlan.map((slot) => {
              const field = slot.field as TrainingField | null;
              const stripe = field ? FIELD_STYLES[field].stripe : "bg-line";
              return (
                <tr
                  key={`${slot.day}-${slot.time}-${slot.team}`}
                  className="border-b border-line/70 last:border-b-0 hover:bg-club-tint/20 transition-colors"
                >
                  <td className="relative px-4 py-3">
                    <span className={cn("absolute left-0 top-0 bottom-0 w-1", stripe)} aria-hidden="true" />
                    <span className="pl-2 font-medium text-navy">{slot.day}</span>
                  </td>
                  <td className="px-4 py-3 font-display font-bold text-navy tabular-nums">{slot.time}</td>
                  <td className="px-4 py-3 text-muted">{slot.team}</td>
                  <td className="px-4 py-3">
                    <FieldBadge field={field} compact />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-line px-5 py-4 md:px-6 bg-club-tint/20">
        <p className="text-sm text-muted">
          {Object.entries(getTrainingFieldInfo())
            .map(([key, label]) => `${key}: ${label}`)
            .join(" · ")}
        </p>
      </div>
    </div>
  );
}
