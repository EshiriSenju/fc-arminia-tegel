"use client";

import { useState } from "react";
import { DocumentRenderer } from "@/components/dokumentenpruefung/DocumentRenderer";
import { PdfDownloadButton } from "@/components/dokumentenpruefung/PdfDownloadButton";
import { getVerificationDocument } from "@/lib/dokumentenpruefung/documents";
import { cn } from "@/lib/utils";

type Props = {
  verificationId: string;
  title: string;
  description?: string;
  /** Show collapsible in-page preview */
  showPreview?: boolean;
  defaultOpenPreview?: boolean;
  downloadButtonClassName?: string;
  variant?: "panel" | "compact";
};

export function MemberVerificationDocument({
  verificationId,
  title,
  description,
  showPreview = false,
  defaultOpenPreview = false,
  downloadButtonClassName,
  variant = "panel",
}: Props) {
  const doc = getVerificationDocument(verificationId);
  const [previewOpen, setPreviewOpen] = useState(defaultOpenPreview);

  const targetId = `doc-content-${verificationId}`;

  if (!doc) return null;

  const isFillable = doc.renderMode === "fillable-pdf" && doc.pdfPath;

  const downloadBtnClass =
    downloadButtonClassName ??
    (variant === "compact"
      ? "inline-flex shrink-0 items-center justify-center px-4 py-2 text-xs font-display font-semibold uppercase tracking-wide bg-white text-club-blue border border-club-blue/30 hover:border-club-blue hover:bg-club-tint/40 transition-colors disabled:opacity-60"
      : undefined);

  return (
    <div
      className={cn(
        "space-y-2",
        variant === "panel" && "border border-line bg-white/90 p-4"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-navy">{title}</p>
          {description && (
            <p className="text-xs text-muted leading-relaxed">{description}</p>
          )}
        </div>
        {isFillable ? (
          <a
            href={doc.pdfPath}
            target="_blank"
            rel="noopener noreferrer"
            download
            className={downloadBtnClass}
          >
            PDF herunterladen
          </a>
        ) : (
          <PdfDownloadButton
            targetId={targetId}
            filename={doc.id}
            mode="styled"
            className={downloadBtnClass}
          />
        )}
      </div>

      {showPreview && !isFillable && (
        <>
          <button
            type="button"
            onClick={() => setPreviewOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-club-blue hover:bg-club-tint/30 border border-line transition-colors"
            aria-expanded={previewOpen}
          >
            <span>{previewOpen ? "Vorschau ausblenden" : "Vorschau anzeigen"} — {title}</span>
            <span className="text-xs font-display uppercase tracking-wide shrink-0">
              {previewOpen ? "▲" : "▼"}
            </span>
          </button>
          {previewOpen && (
            <div
              id={targetId}
              className="border border-line bg-neutral-50 max-h-[min(70vh,720px)] overflow-y-auto p-3 md:p-4"
            >
              <DocumentRenderer doc={doc} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
