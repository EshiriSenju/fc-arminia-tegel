"use client";

import { Input } from "@/components/ui/Input";
import {
  BEITRAGSORDNUNG_META,
  BEITRAG_TARIFE,
  BEITRAG_TABLE_COLUMNS,
  BEITRAG_FREQUENCIES,
  BEITRAG_AGE_TRANSITION_NOTE,
  BEITRAG_DUE_DATES,
  BEITRAG_NEW_MEMBER_NOTE,
  BEITRAG_PAYMENT_INFO,
  BEITRAG_RABATTE_INFO,
  BEITRAG_FEES_INFO,
  BEITRAG_LEGAL_COMPLIANCE_NOTE,
  BEITRAG_SEPA_MANDATE_INTRO,
  formatEuro,
} from "@/lib/data/admission";
import { StepGuide } from "@/components/admissions/StepGuide";
import { FormSection } from "@/components/admissions/FormSection";
import { isValidBic, isValidIban } from "@/lib/admissions/application";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { FieldAnchor } from "@/components/admissions/FieldAnchor";
import { cn } from "@/lib/utils";

export function StepBeitragszahlung({ app, update, fieldErrors }: StepFormProps) {
  const ibanErr = fieldError(fieldErrors, "iban");
  const bicErr = fieldError(fieldErrors, "bic");
  const ibanInvalid = app.iban && !isValidIban(app.iban);
  const bicInvalid = app.bic && !isValidBic(app.bic);

  return (
    <div className="space-y-6">
      <StepGuide stepId="beitragszahlung" />

      <FormSection title="Beitragsordnung 2026">
        <div className="card-light p-5 space-y-4 text-sm">
          <div>
            <p className="font-display font-bold uppercase text-navy">{BEITRAGSORDNUNG_META.title}</p>
            <p className="text-muted mt-1">{BEITRAGSORDNUNG_META.validFromLabel}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[28rem]">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-2 pr-4 font-semibold text-navy">Mitgliedskategorie</th>
                  {BEITRAG_TABLE_COLUMNS.map((col) => (
                    <th key={col.id} className="text-right py-2 px-2 font-semibold text-navy whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.values(BEITRAG_TARIFE).map((tarif) => (
                  <tr key={tarif.label} className="border-b border-line/50 last:border-0">
                    <td className="py-2 pr-4 text-navy">{tarif.label}</td>
                    {BEITRAG_TABLE_COLUMNS.map((col) => (
                      <td key={col.id} className="text-right py-2 px-2 text-muted whitespace-nowrap">
                        {formatEuro(tarif[col.id])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-muted">{BEITRAG_AGE_TRANSITION_NOTE}</p>

          <div>
            <p className="text-label text-club-blue mb-2">Fälligkeit (§ 3)</p>
            <ul className="list-disc pl-4 text-muted space-y-1">
              {BEITRAG_DUE_DATES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="text-muted mt-2">{BEITRAG_NEW_MEMBER_NOTE}</p>
          </div>

          <div>
            <p className="text-label text-club-blue mb-2">Vorauszahlungsrabatte (§ 6)</p>
            <ul className="list-disc pl-4 text-muted space-y-1">
              {BEITRAG_RABATTE_INFO.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-label text-club-blue mb-2">Zahlungsmodalitäten (§ 4)</p>
            <ul className="list-disc pl-4 text-muted space-y-1">
              {BEITRAG_PAYMENT_INFO.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-label text-club-blue mb-2">Gebühren (§ 8)</p>
            <ul className="list-disc pl-4 text-muted space-y-1">
              {BEITRAG_FEES_INFO.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-muted italic">{BEITRAG_LEGAL_COMPLIANCE_NOTE}</p>
        </div>
        <p className="text-xs text-muted mt-2">
          Die verbindliche Kenntnisnahme der Beitragsordnung bestätigen Sie abschließend in Schritt 7.
        </p>
      </FormSection>

      <FormSection title="SEPA-Lastschriftmandat">
        <p className="text-sm text-muted">{BEITRAG_SEPA_MANDATE_INTRO}</p>

        <FieldAnchor fieldKey="zahlungsweise" error={fieldError(fieldErrors, "zahlungsweise")}>
          <div className="space-y-2 mt-4">
            <p
              className={cn(
                "text-label",
                fieldError(fieldErrors, "zahlungsweise") ? "text-red-700" : "text-navy"
              )}
            >
              Zahlungsweise *
            </p>
            <div className="flex flex-wrap gap-3">
              {BEITRAG_FREQUENCIES.map(({ id, label }) => (
                <label key={id} className="choice-row items-center py-3 pr-5 text-base">
                  <input
                    type="radio"
                    name="zahlungsweise"
                    checked={app.zahlungsweise === id}
                    onChange={() => update({ zahlungsweise: id })}
                    className="accent-club-blue"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </FieldAnchor>

        <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mt-4">
          <Input
            label="Geldinstitut *"
            fieldKey="geldinstitut"
            value={app.geldinstitut ?? ""}
            onChange={(e) => update({ geldinstitut: e.target.value })}
            error={fieldError(fieldErrors, "geldinstitut")}
          />
          <Input
            label="Kontoinhaber *"
            fieldKey="kontoinhaber"
            value={app.kontoinhaber ?? ""}
            onChange={(e) => update({ kontoinhaber: e.target.value })}
            error={fieldError(fieldErrors, "kontoinhaber")}
          />
          <Input
            label="IBAN *"
            fieldKey="iban"
            value={app.iban ?? ""}
            onChange={(e) =>
              update({ iban: e.target.value.replace(/\s/g, "").toUpperCase() })
            }
            error={ibanErr ?? (ibanInvalid ? "Ungültige IBAN" : undefined)}
          />
          <Input
            label="BIC *"
            fieldKey="bic"
            value={app.bic ?? ""}
            onChange={(e) =>
              update({ bic: e.target.value.replace(/\s/g, "").toUpperCase() })
            }
            error={bicErr ?? (bicInvalid ? "Ungültiger BIC" : undefined)}
          />
        </div>
      </FormSection>
    </div>
  );
}
