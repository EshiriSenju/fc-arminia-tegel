import Image from "next/image";
import { DocumentRenderer } from "@/components/dokumentenpruefung/DocumentRenderer";
import { FillablePdfDocument } from "@/components/dokumentenpruefung/FillablePdfDocument";
import { PdfDownloadButton } from "@/components/dokumentenpruefung/PdfDownloadButton";
import { PdfSourceDownloadButton } from "@/components/dokumentenpruefung/PdfSourceDownloadButton";
import { FILLABLE_PDF_SCHEMAS } from "@/lib/dokumentenpruefung/bfvFillableSchemas";
import type { VerificationDocument } from "@/lib/dokumentenpruefung/documents";
import { pageImagePath } from "@/lib/dokumentenpruefung/documents";

type Props = {
  doc: VerificationDocument;
  index: number;
};

function modeLabel(mode: VerificationDocument["renderMode"]): string {
  switch (mode) {
    case "fillable-pdf":
      return "BFV-Vorlage (ausfüllbar)";
    case "scan":
      return "BFV-Originalscan";
    default:
      return "Club-Design";
  }
}

export function DocumentSection({ doc, index }: Props) {
  const isScan = doc.renderMode === "scan";
  const isFillable = doc.renderMode === "fillable-pdf";
  const schema = isFillable ? FILLABLE_PDF_SCHEMAS[doc.id] : undefined;

  return (
    <section id={doc.id} className="scroll-mt-28 border border-line bg-white">
      <div className="border-b border-line bg-club-tint/50 px-5 py-4 md:px-8 md:py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-label text-club-blue mb-1">
              Dokument {index + 1} — {doc.pageCount}{" "}
              {doc.pageCount === 1 ? "Seite" : "Seiten"} ({modeLabel(doc.renderMode)})
            </p>
            <h2 className="font-display text-xl md:text-2xl font-bold uppercase text-navy">
              {doc.title}
            </h2>
            <p className="text-xs text-muted mt-2">
              Eintrittsmappe Seite(n): {doc.sourcePages.join(", ")}
            </p>
          </div>
          <div className="flex flex-wrap items-start justify-end gap-2">
            {!isFillable && (
              <PdfDownloadButton
                targetId={`doc-content-${doc.id}`}
                filename={doc.id}
                mode={isScan ? "scan" : "styled"}
                scanPdfUrl={doc.pdfPath}
              />
            )}
            <PdfSourceDownloadButton docId={doc.id} />
          </div>
        </div>
        {doc.note && (
          <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 mt-4">
            {doc.note}
          </p>
        )}
      </div>

      <div className="p-4 md:p-6 bg-neutral-50">
        {isFillable && doc.pdfPath && schema ? (
          <FillablePdfDocument pdfUrl={doc.pdfPath} schema={schema} docId={doc.id} />
        ) : isScan ? (
          <div id={`doc-content-${doc.id}`} className="space-y-4">
            {doc.sourcePages.map((pageNum) => (
              <figure key={pageNum} className="border border-line bg-white shadow-sm">
                <figcaption className="px-4 py-2 text-xs font-semibold text-muted border-b border-line bg-white">
                  BFV-Original — Eintrittsmappe Seite {pageNum}
                </figcaption>
                <div className="relative w-full overflow-x-auto">
                  <Image
                    src={pageImagePath(pageNum)}
                    alt={`${doc.title} — Seite ${pageNum}`}
                    width={1654}
                    height={2339}
                    className="w-full h-auto"
                    unoptimized
                  />
                </div>
              </figure>
            ))}
          </div>
        ) : (
          <div id={`doc-content-${doc.id}`}>
            <DocumentRenderer doc={doc} />
          </div>
        )}
      </div>
    </section>
  );
}
