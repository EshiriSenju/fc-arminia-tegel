"use client";

import { PrivateFileUpload } from "@/components/admissions/PrivateFileUpload";
import { SignatureInput } from "@/components/admissions/SignatureInput";
import { StepGuide } from "@/components/admissions/StepGuide";
import { FormSection } from "@/components/admissions/FormSection";
import {
  isMinor,
  isInternational,
  isAdult,
  requiredSignatureKeys,
} from "@/lib/admissions/application";
import { guardianDisplayName as gName } from "@/lib/admissions/bfvTemplates";
import { TEAM_RULES, TEAM_RULES_ACKNOWLEDGMENT } from "@/lib/data/admission";
import { fieldError } from "@/lib/admissions/fieldErrors";
import type { StepFormProps } from "@/lib/admissions/stepProps";
import { cn } from "@/lib/utils";
import type { AdmissionApplication, DocumentType } from "@/lib/admissions/types";

type Props = StepFormProps & { applicationId: string };

export function StepWeitereAngaben({ app, applicationId, update, fieldErrors }: Props) {
  const international = isInternational(app);
  const minor = isMinor(app.geburtsdatum);
  const adult = isAdult(app.geburtsdatum);

  function doc(type: DocumentType) {
    return app.documents?.find((d) => d.type === type);
  }

  function setDoc(meta: { type: DocumentType; filename: string; size: number; mimeType: string }) {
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
  }

  function removeDoc(type: DocumentType) {
    update({ documents: (app.documents ?? []).filter((d) => d.type !== type), removedDocumentTypes: [type] });
  }

  function saveSignature(key: string, entry: AdmissionApplication["signatures"][string]) {
    update({ signatures: { ...app.signatures, [key]: entry } });
  }

  const playerName = [app.vorname, app.nachname].filter(Boolean).join(" ") || "Spieler/in";

  return (
    <div className="space-y-8">
      <StepGuide stepId="dokumente_unterschriften" />

      <FormSection title="Dokumente hochladen">
        <p className="text-sm text-muted">
          Für die Anmeldung beim Berliner Fußball-Verband benötigen wir zusätzlich ein Passfoto
          {adult ? " und eine Kopie Ihres Ausweises (Seniorenbereich)." : " und eine Kopie der Geburtsurkunde (Jugendbereich)."}
        </p>
        <PrivateFileUpload
          label="Passfoto *"
          type="passfoto"
          fieldKey="doc_passfoto"
          applicationId={applicationId}
          accept="image/*"
          uploaded={doc("passfoto") ? { filename: doc("passfoto")!.filename } : undefined}
          validationError={fieldError(fieldErrors, "doc_passfoto")}
          onUploaded={setDoc}
          onRemoved={() => removeDoc("passfoto")}
        />
        {adult ? (
          <PrivateFileUpload
            label="Ausweis-Kopie (Personalausweis / Reisepass) *"
            type="ausweiskopie"
            fieldKey="doc_ausweiskopie"
            applicationId={applicationId}
            accept="application/pdf,image/jpeg,image/png"
            uploaded={doc("ausweiskopie") ? { filename: doc("ausweiskopie")!.filename } : undefined}
            validationError={fieldError(fieldErrors, "doc_ausweiskopie")}
            onUploaded={setDoc}
            onRemoved={() => removeDoc("ausweiskopie")}
          />
        ) : (
          <PrivateFileUpload
            label="Geburtsurkunde (Kopie) *"
            type="geburtsurkunde"
            fieldKey="doc_geburtsurkunde"
            applicationId={applicationId}
            uploaded={doc("geburtsurkunde") ? { filename: doc("geburtsurkunde")!.filename } : undefined}
            validationError={fieldError(fieldErrors, "doc_geburtsurkunde")}
            onUploaded={setDoc}
            onRemoved={() => removeDoc("geburtsurkunde")}
          />
        )}
        {international && (
          <>
            <PrivateFileUpload
              label="Meldebescheinigung *"
              type="meldebescheinigung"
              fieldKey="doc_meldebescheinigung"
              applicationId={applicationId}
              uploaded={
                doc("meldebescheinigung")
                  ? { filename: doc("meldebescheinigung")!.filename }
                  : undefined
              }
              validationError={fieldError(fieldErrors, "doc_meldebescheinigung")}
              onUploaded={setDoc}
              onRemoved={() => removeDoc("meldebescheinigung")}
            />
            <PrivateFileUpload
              label="Reisepass / Ausweis-Kopie *"
              type="passkopie"
              fieldKey="doc_passkopie"
              applicationId={applicationId}
              uploaded={doc("passkopie") ? { filename: doc("passkopie")!.filename } : undefined}
              validationError={fieldError(fieldErrors, "doc_passkopie")}
              onUploaded={setDoc}
              onRemoved={() => removeDoc("passkopie")}
            />
          </>
        )}
      </FormSection>

      <FormSection title="Hinweise und Vereinsregeln">
        <div className="card-light p-5 space-y-3 max-h-80 overflow-y-auto">
          {TEAM_RULES.map((rule) => (
            <div key={rule.title}>
              <p className="text-sm font-semibold text-navy">{rule.title}</p>
              <p className="text-sm text-muted">{rule.text}</p>
            </div>
          ))}
        </div>
        <label
          data-field-key="vereinsregelnGelesen"
          data-field-error={fieldError(fieldErrors, "vereinsregelnGelesen") ? "true" : undefined}
          className={cn(
            "choice-row p-4 mt-4 scroll-mt-28",
            fieldError(fieldErrors, "vereinsregelnGelesen") &&
              "ring-2 ring-red-400 ring-offset-2"
          )}
        >
          <input
            type="checkbox"
            checked={!!app.vereinsregelnGelesen}
            onChange={(e) => update({ vereinsregelnGelesen: e.target.checked })}
            className="mt-1 accent-club-blue shrink-0"
          />
          <span
            className={cn(
              "text-sm leading-relaxed",
              fieldError(fieldErrors, "vereinsregelnGelesen") ? "text-red-700" : "text-navy"
            )}
          >
            {TEAM_RULES_ACKNOWLEDGMENT.label}
            <span className="text-red-600 ml-1">*</span>
            {fieldError(fieldErrors, "vereinsregelnGelesen") && (
              <span className="block text-red-700 mt-1">
                {fieldError(fieldErrors, "vereinsregelnGelesen")}
              </span>
            )}
          </span>
        </label>
      </FormSection>

      <FormSection title="Unterschriften">
        <p className="text-sm text-muted">
          Unterschrift des Spielers / der Spielerin
          {minor ? " und der Erziehungsberechtigten" : ""}.
        </p>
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
      </FormSection>
    </div>
  );
}
