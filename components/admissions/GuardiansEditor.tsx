"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AddressAutocomplete } from "@/components/admissions/AddressAutocomplete";
import type { FieldErrors } from "@/lib/admissions/fieldErrors";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { GuardianSection } from "@/lib/admissions/types";
import { cn } from "@/lib/utils";

const VERHAELTNIS_OPTIONS = [
  "Mutter",
  "Vater",
  "Sorgerechtsinhaber/in",
  "Pflegemutter",
  "Pflegevater",
  "Vormund/Vormünderin",
  "Sonstige",
];

type Props = {
  guardians: Partial<GuardianSection>[];
  onChange: (guardians: Partial<GuardianSection>[]) => void;
  fieldErrors?: FieldErrors;
};

export function GuardiansEditor({ guardians, onChange, fieldErrors }: Props) {
  function updateGuardian(index: number, patch: Partial<GuardianSection>) {
    onChange(guardians.map((g, i) => (i === index ? { ...g, ...patch } : g)));
  }

  function addGuardian() {
    if (guardians.length < 3) {
      onChange([...guardians, { adresseGleich: true }]);
    }
  }

  function removeGuardian(index: number) {
    if (guardians.length > 1) onChange(guardians.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-8">
      {guardians.map((g, index) => (
        <div key={index} className="card-light p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-display font-bold uppercase text-navy text-sm">
              Erziehungsberechtigte/r {index + 1}
              {index === 0 && <span className="text-red-500 ml-1">*</span>}
            </p>
            {index > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeGuardian(index)}>
                Entfernen
              </Button>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Vorname *"
              fieldKey={index === 0 ? "guardian_0_vorname" : undefined}
              value={g.vorname ?? ""}
              onChange={(e) => updateGuardian(index, { vorname: e.target.value })}
              error={index === 0 ? fieldError(fieldErrors, "guardian_0_vorname") : undefined}
            />
            <Input
              label="Nachname *"
              fieldKey={index === 0 ? "guardian_0_nachname" : undefined}
              value={g.nachname ?? ""}
              onChange={(e) => updateGuardian(index, { nachname: e.target.value })}
              error={index === 0 ? fieldError(fieldErrors, "guardian_0_nachname") : undefined}
            />
            <div
              data-field-key={index === 0 ? "guardian_0_verhaeltnis" : undefined}
              data-field-error={
                index === 0 && fieldError(fieldErrors, "guardian_0_verhaeltnis") ? "true" : undefined
              }
              className={cn(
                "space-y-2 scroll-mt-28",
                index === 0 &&
                  fieldError(fieldErrors, "guardian_0_verhaeltnis") &&
                  "rounded-sm ring-2 ring-red-400 ring-offset-2 p-0.5 -m-0.5"
              )}
            >
              <label
                className={cn(
                  "text-label block",
                  index === 0 && fieldError(fieldErrors, "guardian_0_verhaeltnis")
                    ? "text-red-700"
                    : "text-navy"
                )}
              >
                Verhältnis *
              </label>
              <select
                value={g.verhaeltnis ?? ""}
                onChange={(e) => updateGuardian(index, { verhaeltnis: e.target.value })}
                className={cn(
                  "w-full border bg-white px-4 py-3 text-navy",
                  index === 0 && fieldError(fieldErrors, "guardian_0_verhaeltnis")
                    ? "border-red-400"
                    : "border-black/10"
                )}
              >
                <option value="">Bitte wählen…</option>
                {VERHAELTNIS_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {index === 0 && fieldError(fieldErrors, "guardian_0_verhaeltnis") && (
                <p className="text-sm text-red-600">{fieldError(fieldErrors, "guardian_0_verhaeltnis")}</p>
              )}
            </div>
            <Input
              label="Telefon *"
              type="tel"
              fieldKey={index === 0 ? "guardian_0_telefon" : undefined}
              value={g.telefon ?? ""}
              onChange={(e) => updateGuardian(index, { telefon: e.target.value })}
              error={index === 0 ? fieldError(fieldErrors, "guardian_0_telefon") : undefined}
            />
            <Input
              label="E-Mail"
              type="email"
              value={g.email ?? ""}
              onChange={(e) => updateGuardian(index, { email: e.target.value })}
              className="sm:col-span-2"
            />
          </div>
          <label className="flex items-center gap-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={g.adresseGleich !== false}
              onChange={(e) => updateGuardian(index, { adresseGleich: e.target.checked })}
              className="accent-club-blue"
            />
            Adresse wie beim Spieler / bei der Spielerin
          </label>
          {g.adresseGleich === false && (
            <AddressAutocomplete
              compact
              address={g}
              onChange={(patch) => updateGuardian(index, patch)}
            />
          )}
        </div>
      ))}
      {guardians.length < 3 && (
        <Button type="button" variant="ghost" size="sm" onClick={addGuardian}>
          + Weiteren Erziehungsberechtigten hinzufügen
        </Button>
      )}
    </div>
  );
}
