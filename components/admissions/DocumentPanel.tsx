import { PdfViewer } from "@/components/admissions/PdfViewer";

type Props = {
  href: string;
  title: string;
  description?: string;
  /** Inline PDF preview — only for documents members should read before confirming */
  showViewer?: boolean;
  defaultOpenViewer?: boolean;
  downloadLabel?: string;
};

/** Download (+ optional viewer) for member-keep documents only. */
export function DocumentPanel({
  href,
  title,
  description,
  showViewer = false,
  defaultOpenViewer = false,
  downloadLabel = "PDF herunterladen",
}: Props) {
  return (
    <div className="space-y-2 rounded-sm border border-line bg-white/90 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-navy">{title}</p>
          {description && <p className="text-xs text-muted leading-relaxed">{description}</p>}
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="inline-flex shrink-0 items-center justify-center rounded-sm min-h-10 px-4 py-2 text-sm font-display font-semibold uppercase tracking-wide bg-white text-club-blue border border-club-blue/30 hover:border-club-blue hover:bg-club-tint/40 transition-colors"
        >
          {downloadLabel}
        </a>
      </div>
      {showViewer && (
        <PdfViewer src={href} title={title} defaultOpen={defaultOpenViewer} />
      )}
    </div>
  );
}
