"use client";

import {
  ADMISSION_WARNING_TITLE,
  ADMISSION_WARNING_PARAGRAPHS,
} from "@/lib/data/admission/warnings";

export function WarningBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`border-l-4 border-l-amber-500 bg-amber-50 ${compact ? "p-4" : "p-6 md:p-8"}`}
      role="alert"
    >
      <p className="text-label text-amber-800 mb-2">{ADMISSION_WARNING_TITLE}</p>
      <div className="space-y-2 text-sm text-amber-950/90">
        {ADMISSION_WARNING_PARAGRAPHS.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </div>
  );
}
