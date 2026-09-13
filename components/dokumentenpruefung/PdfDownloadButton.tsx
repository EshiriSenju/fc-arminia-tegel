"use client";

import { useState } from "react";

type Props = {
  targetId: string;
  filename: string;
  mode: "styled" | "scan";
  scanPdfUrl?: string;
  beforeCapture?: () => Promise<void>;
  className?: string;
};

export function PdfDownloadButton({
  targetId,
  filename,
  mode,
  scanPdfUrl,
  beforeCapture,
  className,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    if (mode === "scan" && scanPdfUrl) {
      const a = document.createElement("a");
      a.href = scanPdfUrl;
      a.download = `${filename}.pdf`;
      a.click();
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (beforeCapture) await beforeCapture();

      const { generateDocumentPdf, downloadPdfBytes } = await import(
        "@/lib/documents/generateDocument"
      );
      const docId = targetId.replace(/^doc-content-/, "");
      const bytes = await generateDocumentPdf(docId);
      downloadPdfBytes(bytes, filename);
    } catch (err) {
      console.error("[PdfDownloadButton]", err);
      setError("PDF konnte nicht erstellt werden. Bitte erneut versuchen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void handleDownload()}
        disabled={busy}
        className={
          className ??
          "inline-flex items-center justify-center px-5 py-2.5 text-xs font-display font-semibold uppercase tracking-wide bg-club-blue text-white border border-club-blue hover:bg-club-blue-dark transition-colors shrink-0 disabled:opacity-60"
        }
      >
        {busy ? "PDF wird erstellt…" : "PDF herunterladen"}
      </button>
      {error && <p className="text-xs text-red-600 max-w-xs text-right">{error}</p>}
    </div>
  );
}
