import { cn } from "@/lib/utils";

const darkColors: Record<string, string> = {
  Verein: "bg-club-blue/20 text-light-blue border-club-blue/30",
  Fußball: "bg-club-blue/20 text-light-blue border-club-blue/30",
  Jugend: "bg-light-blue/20 text-white border-light-blue/30",
  Veranstaltungen: "bg-surface-light text-light-blue border-light-blue/20",
  Spielberichte: "bg-club-blue/30 text-white border-club-blue/40",
  Spiel: "bg-club-blue/20 text-light-blue border-club-blue/30",
  Training: "bg-light-blue/20 text-white border-light-blue/30",
  Veranstaltung: "bg-surface-light text-light-blue border-light-blue/20",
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
        "inline-block border px-2.5 py-0.5 text-label text-[0.65rem] font-semibold",
        tone === "light"
          ? "bg-club-blue/12 text-club-blue border-club-blue/25"
          : category
            ? darkColors[category] || "bg-surface text-light-blue border-surface-light"
            : "bg-surface text-light-blue border-surface-light",
        className
      )}
    >
      {children}
    </span>
  );
}
