"use client";

import { useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { DateInput } from "@/components/admissions/DateInput";
import { SignatureInput } from "@/components/admissions/SignatureInput";
import { StepGuide } from "@/components/admissions/StepGuide";
import {
  DSGVO_ART13_AGREEMENT,
  DSGVO_ART13_INTRO,
  DSGVO_ART13_SECTIONS,
  DSGVO_ART13_TITLE,
  DSGVO_DSB_BOX,
  DSGVO_FERNMELDE,
  DSGVO_FOERDERMITTEL,
  DSGVO_FOTOS,
  DSGVO_MEMBER_INTRO,
  DSGVO_MEMBER_TITLE,
  DSGVO_OPTIONAL_CONSENTS,
  DSGVO_RESPONSIBLE_BOX,
  DSGVO_RIGHTS_PARAGRAPHS,
  DSGVO_STRIKE_NOTE,
  DSGVO_WAHRHEIT,
  type DsgvoConsentId,
} from "@/lib/data/admission";
import { isMinor, requiredSignatureKeys } from "@/lib/admissions/application";
import { guardianDisplayName as gName } from "@/lib/admissions/bfvTemplates";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { cn } from "@/lib/utils";
import type { AdmissionApplication, DraftPatchPayload } from "@/lib/admissions/types";

function DocHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-display text-base md:text-lg font-bold text-navy leading-snug">{children}</h3>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="text-sm font-semibold text-navy underline underline-offset-2 mt-6 mb-2">
      {children}
    </h4>
  );
}

function ContactBox({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="border border-line bg-white p-4 space-y-2">
      <p className="text-sm font-semibold text-navy">{title}</p>
      {lines.map((line) => (
        <p key={line} className="text-sm text-muted leading-relaxed">
          {line}
        </p>
      ))}
    </div>
  );
}

function BodyText({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-sm text-muted leading-relaxed whitespace-pre-line ${className ?? ""}`}>{children}</p>;
}

function ConsentCheckbox({
  label,
  checked,
  onChange,
  required,
  error,
  fieldKey,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  error?: string;
  fieldKey?: string;
}) {
  return (
    <label
      data-field-key={fieldKey}
      data-field-error={error ? "true" : undefined}
      className={cn(
        "flex gap-3 items-start cursor-pointer border bg-white p-4 hover:bg-club-tint/20 transition-colors scroll-mt-28",
        error ? "border-red-400 ring-2 ring-red-400 ring-offset-2" : "border-line"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 accent-club-blue shrink-0"
      />
      <span className={cn("text-sm leading-relaxed", error ? "text-red-700" : "text-navy")}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
        {error && <span className="block text-red-600 mt-1">{error}</span>}
      </span>
    </label>
  );
}

function consentChecked(app: Partial<AdmissionApplication>, id: DsgvoConsentId): boolean {
  switch (id) {
    case "dsgvo-marketing":
      return !!app.werbeeinwilligung;
    case "dsgvo-newsletter-social":
      return !!app.newsletterSocialMedia;
    case "dsgvo-foerdermittel":
      return !!app.landessportbundWeitergabe;
    case "dsgvo-fotos-web":
      return !!app.fotoVeroeffentlichung;
    default:
      return false;
  }
}

function setConsent(id: DsgvoConsentId, v: boolean): DraftPatchPayload {
  switch (id) {
    case "dsgvo-marketing":
      return { werbeeinwilligung: v };
    case "dsgvo-newsletter-social":
      return { newsletterSocialMedia: v };
    case "dsgvo-foerdermittel":
      return { landessportbundWeitergabe: v };
    case "dsgvo-fotos-web":
      return { fotoVeroeffentlichung: v };
    default:
      return {};
  }
}

export function StepDatenschutz({ app, update, fieldErrors }: StepFormProps) {
  const minor = isMinor(app.geburtsdatum);
  const playerName = [app.vorname, app.nachname].filter(Boolean).join(" ") || "Spieler/in";

  useEffect(() => {
    const patch: DraftPatchPayload = {};
    if (!app.dsgvoOrt?.trim() && app.ort?.trim()) {
      patch.dsgvoOrt = app.ort.trim();
    }
    if (!app.dsgvoUnterschriftDatum) {
      patch.dsgvoUnterschriftDatum = new Date().toISOString().slice(0, 10);
    }
    if (Object.keys(patch).length > 0) update(patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveSignature(key: string, entry: AdmissionApplication["signatures"][string]) {
    update({ signatures: { ...app.signatures, [key]: entry } });
  }

  return (
    <div className="space-y-6">
      <StepGuide stepId="datenschutz" />

      <div className="card-light p-5 md:p-8 space-y-4">
        <DocHeading>{DSGVO_ART13_TITLE}</DocHeading>
        <BodyText>{DSGVO_ART13_INTRO}</BodyText>

        <ContactBox title={DSGVO_RESPONSIBLE_BOX.title} lines={DSGVO_RESPONSIBLE_BOX.lines} />
        <ContactBox title={DSGVO_DSB_BOX.title} lines={DSGVO_DSB_BOX.lines} />

        {DSGVO_ART13_SECTIONS.map((section) => (
          <div key={section.title}>
            <SectionHeading>{section.title}</SectionHeading>
            {section.paragraphs.map((p) => (
              <BodyText key={p.slice(0, 48)} className="mb-3">
                {p}
              </BodyText>
            ))}
          </div>
        ))}

        <ConsentCheckbox
          required
          fieldKey="dsgvoKenntnisnahme"
          label={DSGVO_ART13_AGREEMENT}
          checked={!!app.dsgvoKenntnisnahme}
          onChange={(v) => update({ dsgvoKenntnisnahme: v })}
          error={fieldError(fieldErrors, "dsgvoKenntnisnahme")}
        />
      </div>

      <div className="card-light p-5 md:p-8 space-y-4">
        <DocHeading>{DSGVO_MEMBER_TITLE}</DocHeading>
        {DSGVO_MEMBER_INTRO.map((p) => (
          <BodyText key={p.slice(0, 48)}>{p}</BodyText>
        ))}
        <BodyText className="italic text-navy/80">{DSGVO_STRIKE_NOTE}</BodyText>

        {DSGVO_OPTIONAL_CONSENTS.map((c) => (
          <ConsentCheckbox
            key={c.id}
            label={c.label}
            checked={consentChecked(app, c.id)}
            onChange={(v) => update(setConsent(c.id, v))}
          />
        ))}

        {DSGVO_RIGHTS_PARAGRAPHS.map((p) => (
          <BodyText key={p.slice(0, 48)}>{p}</BodyText>
        ))}

        <SectionHeading>{DSGVO_FOERDERMITTEL.title}</SectionHeading>
        <ConsentCheckbox
          label={DSGVO_FOERDERMITTEL.checkboxLabel}
          checked={consentChecked(app, "dsgvo-foerdermittel")}
          onChange={(v) => update(setConsent("dsgvo-foerdermittel", v))}
        />
        {DSGVO_FOERDERMITTEL.paragraphs.map((p) => (
          <BodyText key={p.slice(0, 48)}>{p}</BodyText>
        ))}

        <SectionHeading>{DSGVO_FOTOS.title}</SectionHeading>
        <ConsentCheckbox
          label={DSGVO_FOTOS.checkboxLabel}
          checked={consentChecked(app, "dsgvo-fotos-web")}
          onChange={(v) => update(setConsent("dsgvo-fotos-web", v))}
        />
        {DSGVO_FOTOS.paragraphs.map((p) => (
          <BodyText key={p.slice(0, 48)}>{p}</BodyText>
        ))}

        <SectionHeading>{DSGVO_FERNMELDE.title}</SectionHeading>
        <BodyText>{DSGVO_FERNMELDE.intro}</BodyText>
        <ul className="list-disc pl-6 space-y-2">
          {DSGVO_FERNMELDE.bullets.map((b) => (
            <li key={b} className="text-sm text-muted leading-relaxed">
              {b}
            </li>
          ))}
        </ul>
        <ConsentCheckbox
          required
          fieldKey="dsgvoFernmeldegeheimnis"
          label={DSGVO_FERNMELDE.closing}
          checked={!!app.dsgvoFernmeldegeheimnis}
          onChange={(v) => update({ dsgvoFernmeldegeheimnis: v })}
          error={fieldError(fieldErrors, "dsgvoFernmeldegeheimnis")}
        />

        <ConsentCheckbox
          required
          fieldKey="dsgvoWahrheit"
          label={DSGVO_WAHRHEIT}
          checked={!!app.dsgvoWahrheit}
          onChange={(v) => update({ dsgvoWahrheit: v })}
          error={fieldError(fieldErrors, "dsgvoWahrheit")}
        />

        <div className="grid sm:grid-cols-2 gap-4 border border-line bg-white p-4 mt-6">
          <Input
            label="Ort"
            fieldKey="dsgvoOrt"
            value={app.dsgvoOrt ?? ""}
            onChange={(e) => update({ dsgvoOrt: e.target.value })}
            error={fieldError(fieldErrors, "dsgvoOrt")}
          />
          <DateInput
            label="Datum"
            fieldKey="dsgvoUnterschriftDatum"
            value={app.dsgvoUnterschriftDatum ?? ""}
            onChange={(v) => update({ dsgvoUnterschriftDatum: v })}
            error={fieldError(fieldErrors, "dsgvoUnterschriftDatum")}
            required
          />
        </div>

        <div className="space-y-3 border-t border-line pt-6">
          <p className="text-label text-club-blue">Unterschrift Spieler:innen (ggf. Erz.berechtigter)</p>
          <SignatureInput
            personLabel={`Unterschrift Spieler/in — ${playerName}`}
            fieldKey="sig_spieler"
            signature={app.signatures?.spieler}
            onSave={(entry) => saveSignature("spieler", entry)}
            error={fieldError(fieldErrors, "sig_spieler")}
          />
          {minor && (
            <>
              <SignatureInput
                personLabel={`Unterschrift Erziehungsberechtigte/r 1 — ${gName(app.guardians?.[0] ?? {})}`}
                fieldKey="sig_eg_0"
                signature={app.signatures?.eg_0}
                onSave={(entry) => saveSignature("eg_0", entry)}
                error={fieldError(fieldErrors, "sig_eg_0")}
              />
              {(app.guardians?.length ?? 0) > 1 && app.guardians?.[1]?.nachname && (
                <SignatureInput
                  personLabel={`Unterschrift Erziehungsberechtigte/r 2 — ${gName(app.guardians?.[1] ?? {})}`}
                  fieldKey="sig_eg_1"
                  signature={app.signatures?.eg_1}
                  onSave={(entry) => saveSignature("eg_1", entry)}
                  error={fieldError(fieldErrors, "sig_eg_1")}
                />
              )}
            </>
          )}
          <p className="text-xs text-muted">
            Erforderliche Unterschriften: {requiredSignatureKeys(app).join(", ")}
          </p>
        </div>
      </div>
    </div>
  );
}
