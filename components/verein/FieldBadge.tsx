import { cn } from "@/lib/utils";
import { getTrainingFieldInfo } from "@/lib/content";
import type { TrainingField } from "@/lib/types";
import { FIELD_STYLES } from "@/lib/training/fieldStyles";

export function FieldBadge({
  field,
  compact = false,
}: {
  field: TrainingField | null;
  compact?: boolean;
}) {
  if (!field) {
    return (
      <span className="inline-flex items-center rounded-sm border border-dashed border-line px-3 py-1.5 text-xs font-medium text-muted">
        Feld folgt
      </span>
    );
  }

  const info = getTrainingFieldInfo()[field];
  const styles = FIELD_STYLES[field];

  return (
    <span
      title={info}
      className={cn(
        "inline-flex flex-col items-start rounded-sm border",
        compact ? "px-2.5 py-1 min-w-[64px]" : "px-3 py-1.5 min-w-[72px]",
        styles.badge
      )}
    >
      <span className={cn("font-display font-bold uppercase tracking-wide", compact ? "text-[0.65rem]" : "text-xs")}>
        {field}
      </span>
      {!compact && (
        <span
          className={cn(
            "text-[0.65rem] leading-tight mt-0.5",
            field === "KF" ? "text-club-blue/80" : "text-white/75"
          )}
        >
          {info}
        </span>
      )}
    </span>
  );
}
