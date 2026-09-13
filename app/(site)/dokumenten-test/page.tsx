"use client";

import { useEffect, useMemo, useState } from "react";
import { DocumentPreview } from "@/components/documents/DocumentPreview";
import { Container } from "@/components/ui/Container";
import { STYLED_DOCUMENT_IDS } from "@/lib/documents/registry";
import { buildDocumentLayout, generateDocumentPdf } from "@/lib/documents/generateDocument";
import type { AdmissionApplication } from "@/lib/admissions/types";

const MOCK_APP: Partial<AdmissionApplication> = {
  vorname: "Maximilian-Alexander",
  nachname: "Mustermann-Von-Der-Langenberg",
  geschlecht: "m",
  geburtsdatum: "2012-05-15",
  geburtsort: "Berlin",
  strasse: "Musterstraße mit sehr langem Straßennamen",
  hausnummer: "123a",
  plz: "13507",
  ort: "Berlin-Tegel",
  staatsangehoerigkeit: "Deutsch",
  telefon: "030-12345678",
  handy: "0151-98765432",
  email: "max.mustermann@example.com",
  eintrittsdatum: "2026-09-01",
  zahlungsweise: "monatlich",
  iban: "DE89370400440532013000",
  bic: "COBADEFFXXX",
  geldinstitut: "Commerzbank",
  kontoinhaber: "Max Mustermann",
  dsgvoOrt: "Berlin",
  dsgvoUnterschriftDatum: "2026-09-01",
  werbeeinwilligung: true,
  newsletterSocialMedia: false,
  landessportbundWeitergabe: true,
  fotoVeroeffentlichung: true,
  dsgvoFernmeldegeheimnis: true,
  dsgvoWahrheit: true,
  signatures: {
    spieler: { method: "getippt", value: "Max Mustermann", date: "2026-09-01" },
    eg_0: { method: "getippt", value: "Maria Mustermann", date: "2026-09-01" },
  },
};

export default function DokumentenTestPage() {
  const [docId, setDocId] = useState(STYLED_DOCUMENT_IDS[0] ?? "checkliste");
  const [filled, setFilled] = useState(false);
  const [scale, setScale] = useState(0.75);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const app = filled ? MOCK_APP : undefined;
  const layout = useMemo(() => buildDocumentLayout(docId, app), [docId, app]);

  useEffect(() => {
    let cancelled = false;
    setGenerating(true);
    void generateDocumentPdf(docId, app)
      .then((bytes) => {
        if (cancelled) return;
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      })
      .finally(() => {
        if (!cancelled) setGenerating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [docId, app]);

  if (process.env.NODE_ENV === "production") {
    return (
      <Container className="py-16">
        <p className="text-muted">Diese Seite ist nur in der Entwicklungsumgebung verfügbar.</p>
      </Container>
    );
  }

  return (
    <div className="section-padding section-light min-h-screen">
      <Container className="max-w-7xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase text-navy">Dokumenten-Test</h1>
          <p className="text-sm text-muted mt-2">
            Vergleich: Shared Layout Preview vs. generiertes PDF (gleiche Layout-Berechnung)
          </p>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <label className="text-sm">
            Dokument
            <select
              className="block mt-1 border border-line px-3 py-2 bg-white"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
            >
              {STYLED_DOCUMENT_IDS.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm flex items-center gap-2">
            <input type="checkbox" checked={filled} onChange={(e) => setFilled(e.target.checked)} />
            Mit Testdaten (lang)
          </label>
          <label className="text-sm">
            Skalierung
            <select
              className="block mt-1 border border-line px-3 py-2 bg-white"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
            >
              <option value={0.5}>50%</option>
              <option value={0.75}>75%</option>
              <option value={1}>100%</option>
            </select>
          </label>
        </div>

        <div className="border border-line bg-white p-4 text-sm space-y-1">
          <p>
            <strong>Preview-Seiten:</strong> {layout.pages.length} ·{" "}
            <strong>PDF:</strong> {generating ? "…" : pdfUrl ? "bereit" : "—"}
          </p>
          <p className="text-muted">Layout-Items gesamt: {layout.pages.reduce((n, p) => n + p.items.length, 0)}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-2">
            <h2 className="font-semibold text-navy">Browser Preview</h2>
            <div className="overflow-auto border border-line bg-neutral-100 p-4">
              <DocumentPreview docId={docId} app={app} scale={scale} />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="font-semibold text-navy">Generiertes PDF</h2>
            <div className="border border-line bg-white min-h-[600px]">
              {pdfUrl ? (
                <iframe src={pdfUrl} title="PDF Vorschau" className="w-full min-h-[800px]" />
              ) : (
                <p className="p-8 text-muted">PDF wird erstellt…</p>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
