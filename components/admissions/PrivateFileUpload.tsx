"use client";

import { useRef, useState } from "react";
import type { DocumentType } from "@/lib/admissions/types";

type Props = {
  label: string;
  type: DocumentType;
  applicationId: string;
  uploaded?: { filename: string };
  accept?: string;
  validationError?: string;
  fieldKey?: string;
  onUploaded: (meta: { type: DocumentType; filename: string; size: number; mimeType: string }) => void;
  onRemoved: () => void;
};

export function PrivateFileUpload({
  label,
  type,
  applicationId,
  uploaded,
  accept = "image/*,.pdf",
  validationError,
  fieldKey,
  onUploaded,
  onRemoved,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("id", applicationId);
    formData.append("type", type);
    formData.append("file", file);
    try {
      const res = await fetch("/api/admissions/upload", { method: "POST", body: formData });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? "Upload fehlgeschlagen.");
        return;
      }
      onUploaded({
        type,
        filename: result.document.filename,
        size: result.document.size,
        mimeType: result.document.mimeType || file.type,
      });
    } catch {
      setError("Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const showValidation = !!validationError && !uploaded;

  return (
    <div
      data-field-key={fieldKey}
      data-field-error={showValidation ? "true" : undefined}
      className={`rounded-sm border border-dashed p-4 md:p-5 space-y-3 scroll-mt-28 ${
        showValidation
          ? "border-red-400 ring-2 ring-red-400 ring-offset-2"
          : "border-field bg-cool-white/60"
      }`}
    >
      <p className={`text-sm font-semibold ${showValidation ? "text-red-700" : "text-navy"}`}>
        {label}
      </p>
      {uploaded ? (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0 break-words text-emerald-800">
            <span aria-hidden>✓</span> Hochgeladen — {uploaded.filename}
          </span>
          <button
            type="button"
            onClick={onRemoved}
            className="shrink-0 font-display text-sm uppercase tracking-wide font-semibold text-club-blue underline-offset-4 hover:underline"
          >
            Datei ersetzen
          </button>
        </div>
      ) : (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFile}
            disabled={uploading}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center justify-center rounded-sm min-h-11 px-5 py-2.5 text-sm font-display font-semibold uppercase tracking-wide bg-white text-club-blue border border-club-blue/40 hover:bg-club-blue hover:text-white hover:border-club-blue transition-colors disabled:opacity-50"
          >
            {uploading ? "Wird hochgeladen…" : "Datei auswählen"}
          </button>
          <p className="text-xs text-muted">PDF, JPEG oder PNG, max. 5 MB</p>
        </>
      )}
      {uploading && <p className="text-xs text-club-blue">Wird hochgeladen…</p>}
      {showValidation && <p className="text-sm text-red-700">{validationError}</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
