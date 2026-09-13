"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  title: string;
  defaultOpen?: boolean;
  className?: string;
};

export function PdfViewer({ src, title, defaultOpen = false, className }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn("border border-line bg-white", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-club-blue hover:bg-club-tint/30 transition-colors"
        aria-expanded={open}
      >
        <span>{open ? "PDF ausblenden" : "PDF anzeigen"} — {title}</span>
        <span className="text-xs font-display uppercase tracking-wide shrink-0">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-line">
          <iframe
            src={`${src}#view=FitH`}
            title={title}
            className="w-full h-[min(70vh,640px)] bg-neutral-100"
          />
          <p className="px-4 py-2 text-xs text-muted border-t border-line/50">
            PDF wird im Browser angezeigt. Sie können parallel scrollen und die Felder im Antrag ausfüllen.
          </p>
        </div>
      )}
    </div>
  );
}
