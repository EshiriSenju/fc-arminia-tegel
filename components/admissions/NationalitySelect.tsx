"use client";

import { useState } from "react";
import { NATIONALITIES } from "@/lib/admissions/nationalities";

type Props = {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  fieldKey?: string;
};

export function NationalitySelect({ value, onChange, required, error, fieldKey }: Props) {
  const [query, setQuery] = useState(value);
  const [focused, setFocused] = useState(false);

  const filtered = NATIONALITIES.filter((n) =>
    n.toLowerCase().includes((focused ? query : value).trim().toLowerCase())
  ).slice(0, 12);

  return (
    <div
      data-field-key={fieldKey}
      data-field-error={error ? "true" : undefined}
      className={`relative space-y-1 scroll-mt-28 ${error ? "rounded-sm ring-2 ring-red-400 ring-offset-2 p-0.5 -m-0.5" : ""}`}
    >
      <input
        type="text"
        value={focused ? query : value}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          setFocused(true);
          setQuery(value);
        }}
        onBlur={() =>
          setTimeout(() => {
            const exact = NATIONALITIES.find(
              (n) => n.toLowerCase() === query.trim().toLowerCase()
            );
            if (exact) {
              onChange(exact);
              setQuery(exact);
            }
            setFocused(false);
          }, 200)
        }
        placeholder="Staatsangehörigkeit suchen…"
        required={required}
        aria-invalid={!!error}
        className={`field-control ${error ? "border-red-600 focus:border-red-600" : ""}`}
      />
      {focused && filtered.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full rounded-sm border border-field bg-white shadow-lg max-h-56 overflow-y-auto">
          {filtered.map((n) => (
            <li key={n}>
              <button
                type="button"
                className="w-full text-left px-4 py-2 text-sm hover:bg-club-tint text-navy"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(n);
                  setQuery(n);
                  setFocused(false);
                }}
              >
                {n === value ? "✓ " : ""}
                {n}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
