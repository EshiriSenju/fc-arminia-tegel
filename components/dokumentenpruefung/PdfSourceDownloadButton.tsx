"use client";

import { useState } from "react";

type Props = {
  docId: string;
  className?: string;
};

export function PdfSourceDownloadButton({ docId, className }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/dokumentenpruefung/pdf-source/${encodeURIComponent(docId)}`);
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Download fehlgeschlagen.");
      }
      const text = await res.text();
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${docId}-pdf-source.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[PdfSourceDownloadButton]", err);
      setError(err instanceof Error ? err.message : "Download fehlgeschlagen.");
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
          "inline-flex items-center justify-center px-4 py-2.5 text-xs font-display font-semibold uppercase tracking-wide bg-white text-club-blue border border-club-blue/40 hover:bg-club-tint/40 transition-colors shrink-0 disabled:opacity-60"
        }
      >
        {busy ? "Quellcode…" : "PDF-Quellcode"}
      </button>
      {error && <p className="text-xs text-red-600 max-w-xs text-right">{error}</p>}
    </div>
  );
}
