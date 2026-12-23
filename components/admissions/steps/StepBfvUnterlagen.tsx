"use client";

import { useEffect } from "react";
import { SignatureInput } from "@/components/admissions/SignatureInput";
import { StepGuide } from "@/components/admissions/StepGuide";
import { FormSection } from "@/components/admissions/FormSection";
import {
  BFV_FALLBACK_TEMPLATES,
  resolveFieldValue,
  resolveSignatureRequirements,
  guardianDisplayName,
} from "@/lib/admissions/bfvTemplates";
import { BFV_CLUB_NUMBER, BFV_CONSENTS, BFV_INFO_SECTIONS } from "@/lib/data/admission";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { FieldAnchor } from "@/components/admissions/FieldAnchor";
import { cn } from "@/lib/utils";
import type { AdmissionApplication } from "@/lib/admissions/types";

export function StepBfvUnterlagen({ app, update, fieldErrors }: StepFormProps) {
  useEffect(() => {
    if (app.bfvTemplatesSnapshot?.length) return;
    const snapshot = BFV_FALLBACK_TEMPLATES.map((tpl) => ({
      id: tpl.id,
      name: tpl.name,
      version: tpl.version,
      signatureRequirements: resolveSignatureRequirements(tpl.signatureRequirements, app).map(
        (r) => ({ key: r.key, label: r.label })
      ),
    }));
    update({ bfvTemplatesSnapshot: snapshot });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveSignature(key: string, entry: AdmissionApplication["signatures"][string]) {
    update({ signatures: { ...app.signatures, [key]: entry } });
  }

  function personLabel(key: string): string {
    if (key === "spieler") {
      return `Spieler/in — ${[app.vorname, app.nachname].filter(Boolean).join(" ")}`;
    }
    const idx = Number(key.replace("eg_", ""));
    return `Erziehungsberechtigte/r ${idx + 1} — ${guardianDisplayName(app.guardians?.[idx] ?? {})}`;
  }

  return (
    <div className="space-y-8">
      <StepGuide stepId="bfv_unterlagen" />

      <div className="card-light p-5 space-y-2 text-sm">
        <p className="text-muted">
          Vereinsnummer: <strong className="text-navy">{BFV_CLUB_NUMBER}</strong> (F.C. Arminia Tegel
          1977 e.V.)
        </p>
      </div>

      <FormSection title="BFV Foto-Einverständnis">
        {BFV_INFO_SECTIONS.map((s) => (
          <div key={s.title} className="card-light p-4 mb-3">
            <p className="text-sm font-semibold text-navy mb-1">{s.title}</p>
            <p className="text-sm text-muted">{s.text}</p>
          </div>
        ))}
        {BFV_CONSENTS.map((c) => {
          const isMandatory = c.id === "bfv-photo-mandatory";
          const consentError = isMandatory ? fieldError(fieldErrors, "bfvFotoNutzung") : undefined;
          return (
            <FieldAnchor
              key={c.id}
              fieldKey={isMandatory ? "bfvFotoNutzung" : c.id}
              error={consentError}
            >
              <div className="card-light p-4 space-y-3">
                <p
                  className={cn(
                    "text-sm leading-relaxed",
                    consentError ? "text-red-700" : "text-navy"
                  )}
                >
                  {c.label}
                  {c.required && <span className="text-red-600 ml-1">*</span>}
                </p>
                <div className="flex flex-wrap gap-3">
                  {(["ja", "nein"] as const).map((o) => (
                    <label key={o} className="choice-row items-center py-3 pr-5 text-base">
                      <input
                        type="radio"
                        name={c.id}
                        checked={
                          (isMandatory ? app.bfvFotoNutzung : app.bfvZusatzoption) === o
                        }
                        onChange={() =>
                          update(
                            isMandatory ? { bfvFotoNutzung: o } : { bfvZusatzoption: o }
                          )
                        }
                        className="accent-club-blue"
                      />
                      <span className="uppercase font-semibold">{o === "ja" ? "Ja" : "Nein"}</span>
                    </label>
                  ))}
                </div>
              </div>
            </FieldAnchor>
          );
        })}
      </FormSection>

      {BFV_FALLBACK_TEMPLATES.filter((t) => t.id !== "bfv_spielberechtigung").map((tpl) => (
        <FormSection key={tpl.id} title={tpl.name}>
          {tpl.fields.length > 0 && (
            <div className="space-y-1 rounded-sm border border-line bg-cool-white p-4 md:p-5">
              <p className="text-label text-club-blue mb-2">
                Übernommene Angaben
              </p>
              {tpl.fields.map((field) => (
                <div
                  key={field.key}
                  className="flex justify-between gap-6 text-[0.9375rem] py-2 border-b border-line/70 last:border-0"
                >
                  <span className="text-muted">{field.label}</span>
                  <span className="min-w-0 break-words text-right font-semibold text-navy">
                    {resolveFieldValue(app, field.sourcePath) || "—"}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3 border-t border-line pt-4">
            <p className="text-label text-club-blue">Unterschriften</p>
            {resolveSignatureRequirements(tpl.signatureRequirements, app).map((req) => (
              <SignatureInput
                key={`${tpl.id}-${req.key}`}
                personLabel={personLabel(req.key)}
                fieldKey={`sig_${req.key}`}
                signature={app.signatures?.[req.key]}
                onSave={(entry) => saveSignature(req.key, entry)}
                error={fieldError(fieldErrors, `sig_${req.key}`)}
              />
            ))}
          </div>
        </FormSection>
      ))}

      <FormSection title="BFV Anmeldeformular / Spielberechtigung">
        <p className="text-sm text-muted">
          Alle Felder auf dem Anmeldeformular trägt der Verein ein. Bitte unterschreiben Sie
          ausschließlich als Spieler/in.
        </p>
        <div className="border-t border-line pt-4">
          <SignatureInput
            personLabel={personLabel("spieler")}
            fieldKey="sig_spieler"
            signature={app.signatures?.spieler}
            onSave={(entry) => saveSignature("spieler", entry)}
            error={fieldError(fieldErrors, "sig_spieler")}
          />
          <p className="text-xs text-muted mt-2">
            Dieselbe Spieler-Unterschrift wie in Schritt 5 gilt auch für diesen Antrag.
          </p>
        </div>
      </FormSection>
    </div>
  );
}
