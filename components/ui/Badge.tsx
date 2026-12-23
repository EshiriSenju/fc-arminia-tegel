import { cn } from "@/lib/utils";

const darkColors: Record<string, string> = {
  Verein: "bg-club-blue/20 text-sky border-club-blue/30",
  Fußball: "bg-club-blue/20 text-sky border-club-blue/30",
  Jugend: "bg-light-blue/20 text-white border-light-blue/30",
  Veranstaltungen: "bg-surface-light text-sky border-light-blue/20",
  Spielberichte: "bg-club-blue/30 text-white border-club-blue/40",
  Spiel: "bg-club-blue/20 text-sky border-club-blue/30",
  Training: "bg-light-blue/20 text-white border-light-blue/30",
  Veranstaltung: "bg-surface-light text-sky border-light-blue/20",
};

export function Badge({
  children,
  category,
  className,
  tone = "dark",
}: {
  children: React.ReactNode;
  category?: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-sm border px-2 py-0.5 text-label-sm",
        tone === "light"
          ? "bg-club-tint text-club-blue border-club-blue/25"
          : category
            ? darkColors[category] || "bg-surface text-sky border-surface-light"
            : "bg-surface text-sky border-surface-light",
        className
      )}
    >
      {children}
    </span>
  );
}
