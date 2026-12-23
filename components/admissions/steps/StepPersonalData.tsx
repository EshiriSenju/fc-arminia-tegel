"use client";

import { Input } from "@/components/ui/Input";
import { DateInput } from "@/components/admissions/DateInput";
import { NationalitySelect } from "@/components/admissions/NationalitySelect";
import { AddressAutocomplete } from "@/components/admissions/AddressAutocomplete";
import { GuardiansEditor } from "@/components/admissions/GuardiansEditor";
import { StepGuide } from "@/components/admissions/StepGuide";
import { FormSection } from "@/components/admissions/FormSection";
import { isMinor, isInternational } from "@/lib/admissions/application";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { FieldAnchor } from "@/components/admissions/FieldAnchor";
import { cn } from "@/lib/utils";

const NOTFALL_OPTIONS = [
  "Mutter",
  "Vater",
  "Großeltern",
  "Geschwister",
  "Onkel/Tante",
  "Trainer/Trainerin",
  "Nachbar/in",
  "Sonstige",
];

export function StepPersonalData({ app, update, fieldErrors }: StepFormProps) {
  const minor = isMinor(app.geburtsdatum);
  const international = isInternational(app);

  return (
    <div className="space-y-9">
      <StepGuide stepId="persoenliche_daten" />

      {international && (
        <p className="rounded-sm border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 px-4 py-3 text-[0.9375rem] text-amber-950">
          Bei ausländischer Staatsangehörigkeit werden in Schritt 5 zusätzlich Meldebescheinigung
          und Pass/Ausweis-Kopie benötigt.
        </p>
      )}

      <FormSection title="Spieler / Spielerin">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nachname des Spielers / der Spielerin *"
            fieldKey="nachname"
            value={app.nachname ?? ""}
            onChange={(e) => update({ nachname: e.target.value })}
            error={fieldError(fieldErrors, "nachname")}
          />
          <Input
            label="Vorname des Spielers / der Spielerin *"
            fieldKey="vorname"
            value={app.vorname ?? ""}
            onChange={(e) => update({ vorname: e.target.value })}
            error={fieldError(fieldErrors, "vorname")}
          />
          <DateInput
            label="Geburtsdatum"
            fieldKey="geburtsdatum"
            value={app.geburtsdatum ?? ""}
            onChange={(v) => update({ geburtsdatum: v })}
            error={fieldError(fieldErrors, "geburtsdatum")}
            required
            className="sm:col-span-2"
          />
          <Input
            label="Geburtsort"
            value={app.geburtsort ?? ""}
            onChange={(e) => update({ geburtsort: e.target.value })}
          />
          <div className="space-y-2 sm:col-span-2">
            <p className="text-label text-navy">Geschlecht</p>
            <div className="flex flex-wrap gap-3">
              {([
                { v: "m", l: "männlich" },
                { v: "w", l: "weiblich" },
                { v: "d", l: "divers" },
              ] as const).map((o) => (
                <label key={o.v} className="choice-row items-center py-3 pr-5 text-base">
                  <input
                    type="radio"
                    name="geschlecht"
                    checked={app.geschlecht === o.v}
                    onChange={() => update({ geschlecht: o.v })}
                    className="accent-club-blue"
                  />
                  {o.l}
                </label>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <p
              className={cn(
                "text-label mb-2",
                fieldError(fieldErrors, "staatsangehoerigkeit") ? "text-red-700" : "text-navy"
              )}
            >
              Staatsangehörigkeit *
            </p>
            <NationalitySelect
              fieldKey="staatsangehoerigkeit"
              value={app.staatsangehoerigkeit ?? ""}
              onChange={(v) => update({ staatsangehoerigkeit: v })}
              error={fieldError(fieldErrors, "staatsangehoerigkeit")}
              required
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Adresse">
        <AddressAutocomplete
          address={app}
          fieldErrors={fieldErrors}
          onChange={(patch) => update(patch)}
        />
      </FormSection>

      <FormSection title="Kontakt">
        <FieldAnchor fieldKey="kontakt" error={fieldError(fieldErrors, "kontakt")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Telefon"
              type="tel"
              value={app.telefon ?? ""}
              onChange={(e) => update({ telefon: e.target.value })}
            />
            <Input
              label="Handy *"
              type="tel"
              value={app.handy ?? ""}
              onChange={(e) => update({ handy: e.target.value })}
            />
            <Input
              label="E-Mail *"
              type="email"
              fieldKey="email"
              className="sm:col-span-2"
              value={app.email ?? ""}
              onChange={(e) => update({ email: e.target.value })}
              error={fieldError(fieldErrors, "email")}
            />
          </div>
        </FieldAnchor>
      </FormSection>

      {minor && (
        <FormSection title="Erziehungsberechtigte">
          <GuardiansEditor
            guardians={app.guardians ?? [{ adresseGleich: true }]}
            fieldErrors={fieldErrors}
            onChange={(guardians) => update({ guardians })}
          />
        </FormSection>
      )}

      <FormSection title="Notfallkontakt (optional)">
        <label className="choice-row items-center text-base">
          <input
            type="checkbox"
            checked={app.notfallkontakt !== undefined}
            onChange={(e) =>
              update({ notfallkontakt: e.target.checked ? {} : null })
            }
            className="accent-club-blue"
          />
          Notfallkontakt angeben
        </label>
        {app.notfallkontakt !== undefined && (
          <div className="card-light p-5 grid gap-4 sm:grid-cols-2 mt-4">
            <Input
              label="Vorname Notfallkontakt"
              value={app.notfallkontakt?.vorname ?? ""}
              onChange={(e) =>
                update({ notfallkontakt: { ...app.notfallkontakt, vorname: e.target.value } })
              }
            />
            <Input
              label="Nachname Notfallkontakt"
              value={app.notfallkontakt?.nachname ?? ""}
              onChange={(e) =>
                update({ notfallkontakt: { ...app.notfallkontakt, nachname: e.target.value } })
              }
            />
            <div className="space-y-2">
              <label className="text-label text-navy block">Verhältnis</label>
              <select
                value={app.notfallkontakt?.verhaeltnis ?? ""}
                onChange={(e) =>
                  update({
                    notfallkontakt: { ...app.notfallkontakt, verhaeltnis: e.target.value },
                  })
                }
                className="field-control"
              >
                <option value="">Bitte wählen…</option>
                {NOTFALL_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Telefon Notfallkontakt"
              type="tel"
              value={app.notfallkontakt?.telefon ?? ""}
              onChange={(e) =>
                update({ notfallkontakt: { ...app.notfallkontakt, telefon: e.target.value } })
              }
            />
          </div>
        )}
      </FormSection>
    </div>
  );
}
