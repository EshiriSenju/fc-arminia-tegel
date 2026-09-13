"use client";

import type { VerificationDocument } from "@/lib/dokumentenpruefung/documents";

type Props = {
  documents: VerificationDocument[];
};

export function DocumentNav({ documents }: Props) {
  return (
    <nav className="card-light p-4 md:p-5 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
      <p className="text-label text-club-blue mb-3">Dokumente</p>
      <ol className="space-y-1 text-sm">
        {documents.map((doc, i) => (
          <li key={doc.id}>
            <a
              href={`#${doc.id}`}
              className="block py-1.5 px-2 text-navy hover:bg-club-tint hover:text-club-blue transition-colors leading-snug"
            >
              <span className="font-display font-bold text-club-blue mr-2">
                {String(i + 1).padStart(2, "0")}
              </span>
              {doc.title}
              <span className="text-muted ml-1">({doc.pageCount})</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
