import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  theme = "light",
}: {
  title: string;
  description?: string;
  theme?: "light" | "dark";
}) {
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "border border-dashed px-6 py-12 text-center",
        isDark ? "border-white/15 bg-white/5" : "border-line bg-white"
      )}
    >
      <p
        className={cn(
          "font-display text-lg font-bold uppercase",
          isDark ? "text-white/60" : "text-navy/45"
        )}
      >
        {title}
      </p>
      {description && (
        <p className={cn("mt-2 text-sm max-w-md mx-auto", isDark ? "text-light-blue/60" : "text-muted")}>
          {description}
        </p>
      )}
    </div>
  );
}
