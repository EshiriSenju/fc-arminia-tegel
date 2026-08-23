import { cn } from "@/lib/utils";

export function SectionHeader({
  label,
  title,
  description,
  className,
  align = "left",
  theme = "light",
}: {
  label?: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
}) {
  const isDark = theme === "dark";

  return (
    <div className={cn("mb-8 md:mb-10", align === "center" && "text-center", className)}>
      {label && (
        <p className={cn("text-label mb-2", isDark ? "text-club-blue" : "text-club-blue")}>
          {label}
        </p>
      )}
      <h2
        className={cn(
          "text-display-md font-display font-bold uppercase",
          isDark ? "text-white" : "text-navy"
        )}
      >
        {title}
      </h2>
      <div className={cn("heading-accent", align === "center" && "mx-auto")} aria-hidden="true" />
      {description && (
        <p
          className={cn(
            "mt-3 max-w-2xl text-base leading-relaxed",
            isDark ? "text-light-blue/80" : "text-muted"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
