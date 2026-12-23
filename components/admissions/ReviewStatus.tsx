import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-900",
  incomplete: "border-orange-300 bg-orange-50 text-orange-900",
  approved_for_import: "border-club-blue/40 bg-club-tint text-club-blue-dark",
  exported: "border-indigo-300 bg-indigo-50 text-indigo-900",
  import_failed: "border-red-300 bg-red-50 text-red-900",
  accepted: "border-emerald-300 bg-emerald-50 text-emerald-900",
  imported: "border-emerald-300 bg-emerald-50 text-emerald-900",
  sent: "border-emerald-300 bg-emerald-50 text-emerald-900",
  rejected: "border-red-300 bg-red-50 text-red-900",
  failed: "border-red-300 bg-red-50 text-red-900",
};

/** Colours a queue status. The status text itself is shown unchanged. */
export function ReviewStatus({ status }: { status: string }) {
  return (
    <strong
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-0.5 text-sm font-semibold",
        "before:h-2 before:w-2 before:rounded-full before:bg-current before:content-['']",
        TONES[status] ?? "border-line bg-cool-white text-navy"
      )}
    >
      {status}
    </strong>
  );
}
