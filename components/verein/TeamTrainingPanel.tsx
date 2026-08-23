import { cn } from "@/lib/utils";
import { TRAINING_LOCATION } from "@/lib/data/trainingPlan";
import { FIELD_STYLES } from "@/lib/training/fieldStyles";
import type { TeamTrainingSession } from "@/lib/data/teamProfiles";
import { FieldBadge } from "@/components/verein/FieldBadge";

export function TeamTrainingPanel({ sessions }: { sessions: TeamTrainingSession[] }) {
  if (sessions.length === 0) return null;

  return (
    <div className="mt-10 relative overflow-hidden rounded-sm border border-white/10 bg-navy shadow-[0_24px_60px_-28px_rgba(8,24,47,0.55)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative border-b border-club-blue/40 bg-gradient-to-r from-surface via-navy to-surface px-5 py-5 md:px-6">
        <p className="text-label text-club-blue mb-1">Auf dem Platz</p>
        <h2 className="font-display text-2xl font-bold uppercase text-white">Trainingszeiten</h2>
        <p className="mt-2 text-sm text-white/65">{TRAINING_LOCATION}</p>
        <div className="mt-3 h-1 w-14 bg-club-blue" aria-hidden="true" />
      </div>

      <ul className="relative divide-y divide-white/8">
        {sessions.map((session) => {
          const stripe = FIELD_STYLES[session.field].stripe;
          return (
            <li
              key={`${session.day}-${session.time}-${session.field}`}
              className="group relative flex flex-col gap-3 p-4 md:p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-white/[0.03] transition-colors"
            >
              <span className={cn("absolute left-0 top-0 bottom-0 w-1", stripe)} aria-hidden="true" />

              <div className="flex flex-wrap items-center gap-3 pl-2">
                <span className="inline-flex rounded-sm bg-club-blue/15 border border-club-blue/30 px-3 py-1.5 font-display text-xs font-bold uppercase text-club-blue">
                  {session.day}
                </span>
                <span className="font-display text-lg font-bold text-white tabular-nums">
                  {session.time}
                </span>
                {session.note && (
                  <span className="text-xs text-white/55 italic">{session.note}</span>
                )}
              </div>

              <FieldBadge field={session.field} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
