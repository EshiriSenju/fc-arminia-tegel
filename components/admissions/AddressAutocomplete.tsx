"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/Input";
import type { FieldErrors } from "@/lib/admissions/fieldErrors";
import { fieldError } from "@/lib/admissions/fieldErrors";

type Address = {
  strasse?: string;
  hausnummer?: string;
  plz?: string;
  ort?: string;
};

type Props = {
  address: Address;
  onChange: (patch: Partial<Address>) => void;
  compact?: boolean;
  fieldErrors?: FieldErrors;
};

export function AddressAutocomplete({ address, onChange, compact, fieldErrors }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { label: string; strasse: string; hausnummer: string; plz: string; ort: string }[]
  >([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function search(q: string) {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 3) {
      setResults([]);
      return;
    }
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/admissions/address-search?query=${encodeURIComponent(q.trim())}`
        );
        const data = await res.json();
        setResults(data.results ?? []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
  }

  const gridClass = compact
    ? "grid gap-4 sm:grid-cols-2"
    : "grid gap-4 sm:grid-cols-4";

  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          label="Adresse suchen (Deutschland)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            search(e.target.value);
          }}
          placeholder="Straße, PLZ oder Ort eingeben…"
        />
        {loading && <p className="text-xs text-club-blue mt-1">Suche…</p>}
        {open && results.length > 0 && (
          <ul className="absolute z-20 mt-1 w-full rounded-sm border border-field bg-white shadow-lg max-h-56 overflow-y-auto">
            {results.map((r) => (
              <li key={r.label}>
                <button
                  type="button"
                  className="w-full text-left px-4 py-2 text-sm hover:bg-club-tint text-navy"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange({
                      strasse: r.strasse,
                      hausnummer: r.hausnummer,
                      plz: r.plz,
                      ort: r.ort,
                    });
                    setQuery(r.label);
                    setOpen(false);
                  }}
                >
                  {r.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={gridClass}>
        <Input
          label="Straße *"
          fieldKey="strasse"
          value={address.strasse ?? ""}
          onChange={(e) => onChange({ strasse: e.target.value })}
          error={fieldError(fieldErrors, "strasse")}
          className={compact ? "" : "sm:col-span-2"}
        />
        <Input
          label="Hausnr. *"
          fieldKey="hausnummer"
          value={address.hausnummer ?? ""}
          onChange={(e) => onChange({ hausnummer: e.target.value })}
          error={fieldError(fieldErrors, "hausnummer")}
        />
        <Input
          label="PLZ *"
          fieldKey="plz"
          value={address.plz ?? ""}
          onChange={(e) => onChange({ plz: e.target.value })}
          error={fieldError(fieldErrors, "plz")}
          inputMode="numeric"
        />
        <Input
          label="Ort *"
          fieldKey="ort"
          value={address.ort ?? ""}
          onChange={(e) => onChange({ ort: e.target.value })}
          error={fieldError(fieldErrors, "ort")}
          className={compact ? "" : "sm:col-span-2"}
        />
      </div>
    </div>
  );
}
