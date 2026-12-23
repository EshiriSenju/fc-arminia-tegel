"use client";

import { WarningBanner } from "@/components/admissions/WarningBanner";
import { MemberVerificationDocument } from "@/components/admissions/MemberVerificationDocument";
import type { MemberKeepDocument } from "@/lib/admissions/memberDocuments";
import { StepGuide } from "@/components/admissions/StepGuide";
import { getMemberKeepDocument } from "@/lib/admissions/memberDocuments";
import {
  ADMISSION_SUBMIT_BUTTON_LABEL,
  ADMISSION_SUBMIT_WARNING,
} from "@/lib/data/admission/warnings";
import {
  canSubmit,
  getSubmitStatus,
  STEPS,
  hasDocument,
  hasSignature,
  isInternational,
  isMinor,
  isAdult,
  ZAHLUNGSWEISE_LABELS,
} from "@/lib/admissions/application";
import { getCurrentSeason, getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import { guardianDisplayName } from "@/lib/admissions/bfvTemplates";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { cn } from "@/lib/utils";

type Props = StepFormProps & {
  onSubmit: () => void;
  submitting: boolean;
  error?: string;
};

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-6 border-b border-line/70 py-2 text-[0.9375rem] last:border-0">
      <span className="text-muted shrink-0">{label}</span>
      <span className="min-w-0 break-words text-right font-semibold text-navy">{value?.trim() ? value : "—"}</span>
    </div>
  );
}

function DocRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-3 py-1.5 text-[0.9375rem]">
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none",
          ok ? "bg-emerald-700 text-white" : "bg-club-tint text-muted"
        )}
      >{ok ? "✓" : "○"}</span>
      <span className="text-navy">{label}</span>
    </div>
  );
}

function DocAckRow({
  docId,
  checked,
  onChange,
  label,
  required,
  showViewer,
  fieldKey,
  validationError,
}: {
  docId: MemberKeepDocument["id"];
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  required?: boolean;
  showViewer?: boolean;
  fieldKey?: string;
  validationError?: string;
}) {
  const doc = getMemberKeepDocument(docId);
  return (
    <div className="space-y-3">
      <MemberVerificationDocument
        verificationId={doc.verificationId}
        title={`${doc.title}${required ? " *" : ""}`}
        description={doc.description}
        showPreview={showViewer}
        defaultOpenPreview={showViewer}
      />
      <label
        data-field-key={fieldKey}
        data-field-error={validationError ? "true" : undefined}
        className={cn(
          "choice-row p-4 text-[0.9375rem] scroll-mt-28",
          validationError && "ring-2 ring-red-400 ring-offset-2"
        )}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 accent-club-blue shrink-0"
        />
        <span className={cn("leading-relaxed", validationError ? "text-red-700" : "text-navy")}>
          {label}
          {validationError && (
            <span className="block text-red-700 mt-1">{validationError}</span>
          )}
        </span>
      </label>
    </div>
  );
}

export function StepReview({ app, update, fieldErrors, onSubmit, submitting, error }: Props) {
  const season = getCurrentSeason();
  const mannschaft = getMannschaftForBirthdate(app.geburtsdatum);
  const submitReady = canSubmit(app);
  const submitStatus = getSubmitStatus(app);
  const incompleteStepLabels = submitStatus.incompleteStepIds
    .map((id) => STEPS.find((s) => s.id === id)?.label)
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <StepGuide stepId="review" />

      <WarningBanner compact />

      <div className="rounded-sm border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 p-4 space-y-1">
        {ADMISSION_SUBMIT_WARNING.map((line, i) => (
          <p key={i} className={`text-sm ${i === 0 ? "font-semibold text-amber-900" : "text-amber-950/90"}`}>
            {line}
          </p>
        ))}
      </div>

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">Spieler/in</p>
        <Row label="Name" value={`${app.vorname ?? ""} ${app.nachname ?? ""}`} />
        <Row label="Geburtsdatum" value={app.geburtsdatum} />
        <Row label="Geburtsort" value={app.geburtsort} />
        <Row label="Adresse" value={`${app.strasse} ${app.hausnummer}, ${app.plz} ${app.ort}`} />
        <Row label="Staatsangehörigkeit" value={app.staatsangehoerigkeit} />
        <Row label="E-Mail" value={app.email} />
        <Row label="Handy/Telefon" value={app.handy || app.telefon} />
      </section>

      {isMinor(app.geburtsdatum) &&
        app.guardians?.map((g, i) => (
          <section key={i} className="card-light p-5 space-y-1">
            <p className="text-label text-club-blue mb-2">Erziehungsberechtigte/r {i + 1}</p>
            <Row label="Name" value={guardianDisplayName(g)} />
            <Row label="Verhältnis" value={g.verhaeltnis} />
            <Row label="Telefon" value={g.telefon} />
            <DocRow label="Unterschrift" ok={hasSignature(app, `eg_${i}`)} />
          </section>
        ))}

      {app.notfallkontakt?.vorname && (
        <section className="card-light p-5 space-y-1">
          <p className="text-label text-club-blue mb-2">Notfallkontakt</p>
          <Row
            label="Name"
            value={`${app.notfallkontakt.vorname} ${app.notfallkontakt.nachname ?? ""}`}
          />
          <Row label="Telefon" value={app.notfallkontakt.telefon} />
        </section>
      )}

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">Vereinsaufnahme</p>
        <Row label="Mannschaft" value={`${mannschaft} (Saison ${season.label})`} />
        <Row label="Eintrittsdatum" value={app.eintrittsdatum} />
        {app.istVereinswechsel && (
          <>
            <Row label="Bisheriger Verein" value={app.bisherigerVerein} />
            <DocRow label="Kündigungsbestätigung" ok={hasDocument(app, "kuendigungsbestaetigung")} />
          </>
        )}
      </section>

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">Datenschutz</p>
        <DocRow label="Art. 13 DSGVO Kenntnisnahme" ok={!!app.dsgvoKenntnisnahme} />
        <DocRow label="Werbeeinwilligung" ok={!!app.werbeeinwilligung} />
        <DocRow label="Newsletter / Social Media" ok={!!app.newsletterSocialMedia} />
        <DocRow label="Landessportbund / Fördermittel" ok={!!app.landessportbundWeitergabe} />
        <DocRow label="Fotos Vereinswebsite" ok={!!app.fotoVeroeffentlichung} />
        <DocRow label="Fernmeldegeheimnis" ok={!!app.dsgvoFernmeldegeheimnis} />
        <DocRow label="Wahrheitsversicherung" ok={!!app.dsgvoWahrheit} />
        <Row
          label="Ort, Datum (Datenschutz)"
          value={
            app.dsgvoOrt || app.dsgvoUnterschriftDatum
              ? `${app.dsgvoOrt ?? "—"}, ${app.dsgvoUnterschriftDatum ?? "—"}`
              : undefined
          }
        />
        <DocRow label="Unterschrift Datenschutz" ok={hasSignature(app, "spieler")} />
      </section>

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">Beitragszahlung</p>
        <Row
          label="Zahlungsweise"
          value={app.zahlungsweise ? ZAHLUNGSWEISE_LABELS[app.zahlungsweise] : undefined}
        />
        <Row label="Kontoinhaber" value={app.kontoinhaber} />
        <Row
          label="IBAN"
          value={
            app.iban && app.iban.length > 8
              ? `${app.iban.slice(0, 4)}••••••••${app.iban.slice(-4)}`
              : app.iban
          }
        />
        <Row label="Bank" value={app.geldinstitut} />
      </section>

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">Dokumente</p>
        <DocRow label="Passfoto" ok={hasDocument(app, "passfoto")} />
        {isAdult(app.geburtsdatum) ? (
          <DocRow label="Ausweis-Kopie" ok={hasDocument(app, "ausweiskopie")} />
        ) : (
          <DocRow label="Geburtsurkunde" ok={hasDocument(app, "geburtsurkunde")} />
        )}
        {isInternational(app) && (
          <>
            <DocRow label="Meldebescheinigung" ok={hasDocument(app, "meldebescheinigung")} />
            <DocRow label="Pass/Ausweis-Kopie" ok={hasDocument(app, "passkopie")} />
          </>
        )}
        <DocRow label="Unterschrift Spieler/in" ok={hasSignature(app, "spieler")} />
        <DocRow label="Vereinsregeln bestätigt" ok={!!app.vereinsregelnGelesen} />
      </section>

      <section className="card-light p-5 space-y-1">
        <p className="text-label text-club-blue mb-2">BFV-Unterlagen</p>
        <DocRow label="BFV Foto-Einverständnis" ok={app.bfvFotoNutzung === "ja"} />
        <Row label="BFV Zusatzoption" value={app.bfvZusatzoption ?? "—"} />
        <p className="text-xs text-muted mb-2 mt-2">
          Anmeldeformular: Angaben trägt der Verein ein — Unterschrift Spieler/in erforderlich.
        </p>
        {app.bfvTemplatesSnapshot?.map((tpl) => (
          <div key={tpl.id} className="mt-2">
            <p className="text-sm font-semibold text-navy">
              {tpl.name} (v{tpl.version})
            </p>
            {tpl.signatureRequirements.map((s) => (
              <DocRow key={s.key} label={s.label} ok={hasSignature(app, s.key)} />
            ))}
          </div>
        ))}
      </section>

      <section className="card-light p-5 space-y-4">
        <p className="text-label text-club-blue">Kenntnisnahme — zum eigenen Verbleib *</p>
        <p className="text-xs text-muted">
          Bitte laden Sie die Dokumente herunter, lesen Sie diese und bestätigen Sie die Kenntnisnahme
          vor dem Einreichen.
        </p>

        <DocAckRow
          required
          docId="satzung"
          fieldKey="satzungGelesen"
          showViewer
          checked={!!app.satzungGelesen}
          onChange={(v) => update({ satzungGelesen: v })}
          validationError={fieldError(fieldErrors, "satzungGelesen")}
          label="Ich habe die Satzung des Vereins zur Kenntnis genommen und erkenne diese bei Aufnahme an. Die Mitgliedschaft wird durch schriftlichen Antrag und Anerkennung der Satzung begründet; über die Aufnahme entscheidet der Vorstand."
        />
        <DocAckRow
          required
          docId="beitragsordnung"
          fieldKey="beitragsordnungGelesen"
          checked={!!app.beitragsordnungGelesen}
          onChange={(v) => update({ beitragsordnungGelesen: v })}
          validationError={fieldError(fieldErrors, "beitragsordnungGelesen")}
          label="Ich habe die Beitragsordnung 2026 zur Kenntnis genommen."
        />
        <DocAckRow
          required
          docId="vereinsregeln"
          fieldKey="vereinsregelnGelesen"
          checked={!!app.vereinsregelnGelesen}
          onChange={(v) => update({ vereinsregelnGelesen: v })}
          validationError={fieldError(fieldErrors, "vereinsregelnGelesen")}
          label="Ich habe die Hinweise und Vereinsregeln für Teammitglieder zur Kenntnis genommen."
        />
      </section>

      {error && (
        <p className="rounded-sm border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-4 text-sm text-red-800">{error}</p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center rounded-sm min-h-13 px-8 py-3 text-lg font-display font-semibold uppercase tracking-wide bg-club-blue text-white hover:bg-club-blue-dark border border-club-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Wird eingereicht…" : ADMISSION_SUBMIT_BUTTON_LABEL}
      </button>
      {!submitReady && (
        <div className="text-sm text-muted space-y-1">
          {incompleteStepLabels.length > 0 ? (
            <p>
              In {incompleteStepLabels.length === 1 ? "Schritt" : "den Schritten"}{" "}
              <strong className="text-navy">{incompleteStepLabels.join(", ")}</strong> fehlen
              noch Pflichtangaben. Nutzen Sie die Schrittleiste oben, um dorthin zu springen.
            </p>
          ) : submitStatus.missingReviewAcks ? (
            <p>
              Bitte bestätigen Sie unten die Kenntnisnahmen zu Satzung, Beitragsordnung und
              Vereinsregeln — danach können Sie einreichen.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
