type Props = {
  href: string;
  label?: string;
  title: string;
  description?: string;
  variant?: "primary" | "outline";
};

export function DocumentDownload({
  href,
  label = "PDF herunterladen",
  title,
  description,
  variant = "outline",
}: Props) {
  const btnClass =
    variant === "primary"
      ? "bg-club-blue text-white border-club-blue hover:bg-club-blue-dark"
      : "bg-white text-club-blue border-club-blue/30 hover:border-club-blue hover:bg-club-tint/40";

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-sm border border-line bg-white/80 p-4">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-semibold text-navy">{title}</p>
        {description && <p className="text-xs text-muted leading-relaxed">{description}</p>}
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        download
        className={`inline-flex shrink-0 items-center justify-center rounded-sm min-h-10 px-4 py-2 text-sm font-display font-semibold uppercase tracking-wide border transition-colors ${btnClass}`}
      >
        {label}
      </a>
    </div>
  );
}

export function DocumentDownloadGroup({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      {title && <p className="text-label text-club-blue">{title}</p>}
      <div className="space-y-2">{children}</div>
    </div>
  );
}
