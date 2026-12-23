"use client";

import { Input } from "@/components/ui/Input";
import { DateInput } from "@/components/admissions/DateInput";
import { PrivateFileUpload } from "@/components/admissions/PrivateFileUpload";
import { AdmissionChecklistPanel } from "@/components/admissions/AdmissionChecklistPanel";
import { StepGuide } from "@/components/admissions/StepGuide";
import { FormSection } from "@/components/admissions/FormSection";
import { getCurrentSeason, getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { FieldAnchor } from "@/components/admissions/FieldAnchor";
import type { DocumentType } from "@/lib/admissions/types";

type Props = StepFormProps & { applicationId: string };

export function StepVereinsaufnahme({ app, applicationId, update, fieldErrors }: Props) {
  const mannschaft = getMannschaftForBirthdate(app.geburtsdatum);
  const season = getCurrentSeason();

  function doc(type: DocumentType) {
    return app.documents?.find((d) => d.type === type);
  }

  return (
    <div className="space-y-9">
      <StepGuide stepId="vereinsaufnahme" />

      <AdmissionChecklistPanel compact />

      <FormSection title="Mannschaft & Saison">
        <FieldAnchor
          fieldKey="mannschaft"
          error={fieldError(fieldErrors, "mannschaft") ?? fieldError(fieldErrors, "geburtsdatum")}
        >
          <div className="card-light p-5 space-y-2">
            <p className="font-display text-xl font-bold uppercase text-navy">
              {mannschaft || "— Bitte Geburtsdatum in Schritt 1 angeben —"}
            </p>
            <p className="text-sm text-muted">Saison {season.label}</p>
          </div>
        </FieldAnchor>
      </FormSection>

      <FormSection title="Eintritt">
        <DateInput
          label="Gewünschtes Eintrittsdatum *"
          fieldKey="eintrittsdatum"
          value={app.eintrittsdatum ?? ""}
          onChange={(v) => update({ eintrittsdatum: v })}
          error={fieldError(fieldErrors, "eintrittsdatum")}
          required
        />
      </FormSection>

      <FormSection title="Vereinswechsel">
        <label className="choice-row items-center text-base">
          <input
            type="checkbox"
            checked={!!app.istVereinswechsel}
            onChange={(e) =>
              update({
                istVereinswechsel: e.target.checked,
                ...(e.target.checked ? {} : { bisherigerVerein: undefined }),
              })
            }
            className="accent-club-blue"
          />
          Vereinswechsel (Spieler/in kommt von einem anderen Verein)
        </label>

        {app.istVereinswechsel && (
          <div className="card-light p-5 space-y-4 mt-4">
            <Input
              label="Bisheriger Verein *"
              fieldKey="bisherigerVerein"
              value={app.bisherigerVerein ?? ""}
              onChange={(e) => update({ bisherigerVerein: e.target.value })}
              error={fieldError(fieldErrors, "bisherigerVerein")}
            />
            <Input
              label="Bisherige Vereinsnummer"
              value={app.bisherigeVereinsnummer ?? ""}
              onChange={(e) => update({ bisherigeVereinsnummer: e.target.value })}
            />
            <DateInput
              label="Austrittsdatum"
              value={app.austrittDatum ?? ""}
              onChange={(v) => update({ austrittDatum: v })}
            />
            <DateInput
              label="Datum des letzten Spiels"
              value={app.letztesSpielDatum ?? ""}
              onChange={(v) => update({ letztesSpielDatum: v })}
            />
            <PrivateFileUpload
              label="Kündigungsbestätigung (optional)"
              type="kuendigungsbestaetigung"
              applicationId={applicationId}
              accept="application/pdf,image/jpeg,image/png"
              uploaded={doc("kuendigungsbestaetigung") ? { filename: doc("kuendigungsbestaetigung")!.filename } : undefined}
              onUploaded={(meta) => {
                const documents = [
                  ...(app.documents ?? []).filter((d) => d.type !== meta.type),
                  {
                    type: meta.type,
                    filename: meta.filename,
                    mimeType: meta.mimeType,
                    size: meta.size,
                    uploadedAt: new Date().toISOString(),
                  },
                ];
                update({ documents });
              }}
              onRemoved={() =>
                update({ documents: (app.documents ?? []).filter((d) => d.type !== "kuendigungsbestaetigung"), removedDocumentTypes: ["kuendigungsbestaetigung"] })
              }
            />
          </div>
        )}
      </FormSection>
    </div>
  );
}
