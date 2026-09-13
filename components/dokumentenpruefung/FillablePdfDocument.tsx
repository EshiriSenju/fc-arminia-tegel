"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/Input";
import type { FillableField, FillablePdfSchema } from "@/lib/dokumentenpruefung/bfvFillableSchemas";
import {
  defaultFieldValues,
  downloadBytes,
  fillPdfWithValues,
  renderPdfPageImages,
} from "@/lib/dokumentenpruefung/fillablePdfClient";

type Props = {
  pdfUrl: string;
  schema: FillablePdfSchema;
  docId: string;
};

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FillableField;
  value: string;
  onChange: (v: string) => void;
}) {
  if (field.type === "select" && field.options) {
    return (
      <div className="space-y-1">
        <label className="text-label text-navy block">{field.label}</label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-black/10 bg-white px-4 py-3 text-navy text-sm"
        >
          <option value="">Bitte wählen…</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "textarea") {
    return (
      <div className="space-y-1">
        <label className="text-label text-navy block">{field.label}</label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          rows={3}
          className="w-full border border-black/10 bg-white px-4 py-3 text-navy text-sm"
        />
      </div>
    );
  }

  return (
    <Input
      label={field.label}
      type={field.type === "date" ? "date" : "text"}
      value={value}
      placeholder={field.placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function FillablePdfDocument({ pdfUrl, schema, docId }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => defaultFieldValues(schema));
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    renderPdfPageImages(pdfUrl)
      .then((imgs) => {
        if (!cancelled) setPageImages(imgs);
      })
      .catch(() => {
        if (!cancelled) setError("PDF-Vorschau konnte nicht geladen werden.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pdfUrl]);

  const sections = useMemo(() => {
    const map = new Map<string, FillableField[]>();
    for (const field of schema.fields) {
      const key = field.section ?? "Angaben";
      const list = map.get(key) ?? [];
      list.push(field);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [schema.fields]);

  function setField(id: string, value: string) {
    setValues((prev) => ({ ...prev, [id]: value }));
  }

  async function downloadFilled() {
    setBusy(true);
    try {
      const bytes = await fillPdfWithValues(pdfUrl, schema, values);
      downloadBytes(bytes, `${docId}-ausgefuellt.pdf`);
    } finally {
      setBusy(false);
    }
  }

  function downloadBlank() {
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = `${docId}.pdf`;
    a.click();
  }

  return (
    <div id={`doc-content-${docId}`} className="grid gap-6 xl:grid-cols-[1fr_24rem]">
      <div className="space-y-4 min-w-0">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadBlank}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-display font-semibold uppercase tracking-wide bg-white text-club-blue border border-club-blue/30 hover:bg-club-tint/40 transition-colors"
          >
            Leere Vorlage
          </button>
          <button
            type="button"
            onClick={downloadFilled}
            disabled={busy}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-display font-semibold uppercase tracking-wide bg-club-blue text-white border border-club-blue hover:bg-club-blue-dark transition-colors disabled:opacity-60"
          >
            {busy ? "PDF wird erstellt…" : "Ausgefüllte PDF"}
          </button>
        </div>

        {loading && (
          <p className="text-sm text-muted py-8 text-center">PDF-Vorschau wird geladen…</p>
        )}
        {error && (
          <p className="text-sm text-red-600 border border-red-200 bg-red-50 p-3">{error}</p>
        )}

        {pageImages.map((src, i) => (
          <figure key={i} className="border border-line bg-white shadow-sm">
            <figcaption className="px-4 py-2 text-xs font-semibold text-muted border-b border-line">
              Seite {i + 1} von {pageImages.length}
            </figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${schema.title} Seite ${i + 1}`} className="w-full h-auto" />
          </figure>
        ))}
      </div>

      <aside className="xl:sticky xl:top-24 xl:self-start space-y-4">
        <div className="card-light p-4 space-y-1 border-l-4 border-l-club-blue">
          <p className="text-label text-club-blue">Ausfüllbares Formular</p>
          {schema.clubFillsNote ? (
            <p className="text-xs text-muted leading-relaxed">{schema.clubFillsNote}</p>
          ) : (
            <p className="text-xs text-muted leading-relaxed">
              Tragen Sie die Angaben hier ein und laden Sie die ausgefüllte PDF herunter. Die Werte
              werden als Text auf die Vorlage gelegt (keine nativen PDF-Formularfelder).
            </p>
          )}
        </div>

        {sections.map(([section, fields]) => (
          <div key={section} className="card-light p-4 space-y-4">
            <p className="text-xs font-display font-bold uppercase text-navy tracking-wide">
              {section}
            </p>
            {fields.map((field) => (
              <FieldControl
                key={field.id}
                field={field}
                value={values[field.id] ?? ""}
                onChange={(v) => setField(field.id, v)}
              />
            ))}
          </div>
        ))}
      </aside>
    </div>
  );
}
