import { cn } from "@/lib/utils";
import { trainingPlan, TRAINING_LOCATION, type TrainingField } from "@/lib/data/trainingPlan";
import { FIELD_STYLES } from "@/lib/training/fieldStyles";
import { FieldBadge } from "@/components/verein/FieldBadge";

const days = ["Dienstag", "Donnerstag"] as const;

function DaySchedule({ day }: { day: (typeof days)[number] }) {
  const slots = trainingPlan.filter((s) => s.day === day);
  const short = day === "Dienstag" ? "Di" : "Do";

  return (
    <div className="relative overflow-hidden rounded-sm border border-white/10 bg-navy shadow-[0_24px_60px_-28px_rgba(8,24,47,0.65)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative border-b border-club-blue/40 bg-gradient-to-r from-surface via-navy to-surface px-5 py-5 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-label text-club-blue mb-1">Trainingstag</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold uppercase text-white leading-none">
              {day}
            </h2>
          </div>
          <span className="font-display text-4xl md:text-5xl font-bold text-white/10 leading-none">
            {short}
          </span>
        </div>
        <div className="mt-3 h-1 w-16 bg-club-blue" aria-hidden="true" />
      </div>

      <ul className="relative divide-y divide-white/8">
        {slots.map((slot) => {
          const stripe =
            slot.field != null ? FIELD_STYLES[slot.field].stripe : "bg-white/20";

          return (
            <li
              key={`${day}-${slot.time}-${slot.team}`}
              className="group relative flex flex-col gap-3 p-4 md:p-5 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-white/[0.03]"
            >
              <span
                className={cn("absolute left-0 top-0 bottom-0 w-1", stripe)}
                aria-hidden="true"
              />

              <div className="flex items-center gap-4 pl-2 min-w-0">
                <div className="shrink-0 rounded-sm bg-club-blue/15 border border-club-blue/30 px-3 py-2 text-center min-w-[108px]">
                  <p className="text-[0.6rem] uppercase tracking-widest text-club-blue font-semibold">
                    Zeit
                  </p>
                  <p className="font-display text-sm md:text-base font-bold text-white whitespace-nowrap tabular-nums">
                    {slot.time}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[0.6rem] uppercase tracking-widest text-white/45 mb-0.5">
                    Mannschaft
                  </p>
                  <p className="font-display text-lg md:text-xl font-bold uppercase text-white group-hover:text-club-blue transition-colors">
                    {slot.team}
                  </p>
                </div>
              </div>

              <div className="pl-2 sm:pl-0 sm:shrink-0">
                <FieldBadge field={slot.field} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TrainingScheduleTable() {
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-sm border border-club-blue/25 bg-gradient-to-r from-club-tint via-white to-club-tint p-5 md:p-6">
        <div
          className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-club-blue/10 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-label text-club-blue mb-1">Trainingsort</p>
            <p className="font-display text-lg md:text-xl font-bold uppercase text-navy">
              {TRAINING_LOCATION}
            </p>
          </div>
          <p className="text-sm text-muted sm:text-right max-w-xs">
            Dienstag & Donnerstag · Borsigpark · HF = Großfeld · KF = Kleinfeld
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        {days.map((day) => (
          <DaySchedule key={day} day={day} />
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(["HF A", "HF B", "KF"] as TrainingField[]).map((key) => (
          <div
            key={key}
            className="card-light p-4 flex items-start gap-3 border-t-2 border-t-club-blue"
          >
            <span
              className={cn("mt-1 h-3 w-3 rounded-full shrink-0", FIELD_STYLES[key].dot)}
              aria-hidden="true"
            />
            <div>
              <p className="font-display font-bold uppercase text-navy">{key}</p>
              <p className="text-sm text-muted mt-0.5">
                {key === "HF A"
                  ? "Großfeld, Hälfte A"
                  : key === "HF B"
                    ? "Großfeld, Hälfte B"
                    : "Kleinfeld"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
