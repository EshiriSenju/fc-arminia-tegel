"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ProgressSteps } from "@/components/admissions/ProgressSteps";
import {
  AdmissionWizardProvider,
  useAdmissionWizard,
} from "@/components/admissions/AdmissionWizardContext";
import { StepPersonalData } from "@/components/admissions/steps/StepPersonalData";
import { StepVereinsaufnahme } from "@/components/admissions/steps/StepVereinsaufnahme";
import { StepDatenschutz } from "@/components/admissions/steps/StepDatenschutz";
import { StepBeitragszahlung } from "@/components/admissions/steps/StepBeitragszahlung";
import { StepWeitereAngaben } from "@/components/admissions/steps/StepWeitereAngaben";
import { StepBfvUnterlagen } from "@/components/admissions/steps/StepBfvUnterlagen";
import { StepReview } from "@/components/admissions/steps/StepReview";
import {
  STEPS,
  canNavigateToStep,
  canSubmit,
  getSubmitStatus,
  isStepComplete,
} from "@/lib/admissions/application";
import {
  getFirstInvalidStep,
  getStepErrors,
  getStepFieldErrors,
  scrollToFirstFieldError,
  type FieldErrors,
} from "@/lib/admissions/fieldErrors";
import type { WizardStepId } from "@/lib/admissions/types";

function StepValidationBanner({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <div
      className="mb-6 border border-red-200 bg-red-50 p-4 space-y-2"
      role="alert"
    >
      <p className="text-sm font-semibold text-red-800">
        Bitte vervollständigen Sie alle Pflichtfelder, bevor Sie fortfahren:
      </p>
      <ul className="list-disc pl-5 text-sm text-red-700 space-y-0.5">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

function WizardInner() {
  const router = useRouter();
  const {
    applicationId,
    currentStep,
    app,
    saving,
    initDraft,
    update,
    goToStep,
    nextStep,
    prevStep,
    submit,
    submitError,
  } = useAdmissionWizard();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    initDraft().finally(() => setLoading(false));
  }, [initDraft]);

  function showValidationForStep(step: WizardStepId, scroll = true) {
    const errors = getStepFieldErrors(step, app);
    setFieldErrors(errors);
    setStepErrors(getStepErrors(step, app));
    if (scroll) scrollToFirstFieldError();
  }

  function navigateToValidation(step: WizardStepId) {
    if (step !== currentStep) {
      goToStep(step);
      window.setTimeout(() => showValidationForStep(step), 0);
    } else {
      showValidationForStep(step);
    }
  }

  useEffect(() => {
    if (loading) return;
    if (currentStep !== "review") return;
    if (canNavigateToStep("review", app)) return;
    const first = getFirstInvalidStep(app);
    if (first && first !== "review") goToStep(first);
  }, [loading, currentStep, app, goToStep]);

  async function handleSubmit() {
    if (!canSubmit(app)) {
      const first = getFirstInvalidStep(app);
      if (first) {
        navigateToValidation(first);
      } else {
        const status = getSubmitStatus(app);
        if (status.missingReviewAcks) {
          navigateToValidation("review");
        }
      }
      return;
    }
    setSubmitting(true);
    const result = await submit();
    setSubmitting(false);
    if (result) {
      const params = new URLSearchParams({
        number: result.applicationNumber,
        token: result.confirmationToken,
        emailSent: result.emailSent ? "1" : "0",
      });
      if (result.recipientEmail) {
        params.set("email", result.recipientEmail);
      }
      router.push(`/spieleraufnahme/bestaetigung?${params.toString()}`);
    }
  }

  function validateAndProceed(action: () => void, stepToValidate: WizardStepId) {
    if (!isStepComplete(stepToValidate, app)) {
      showValidationForStep(stepToValidate);
      return;
    }
    setStepErrors([]);
    setFieldErrors({});
    action();
  }

  function handleNext() {
    validateAndProceed(nextStep, currentStep);
  }

  function handleStepClick(target: WizardStepId) {
    if (target === currentStep) return;

    const targetIdx = STEPS.findIndex((s) => s.id === target);
    const currentIdx = STEPS.findIndex((s) => s.id === currentStep);

    if (targetIdx > currentIdx) {
      if (!isStepComplete(currentStep, app)) {
        showValidationForStep(currentStep);
        return;
      }
      if (!canNavigateToStep(target, app)) {
        const first = getFirstInvalidStep(app);
        if (first && first !== currentStep) {
          navigateToValidation(first);
        } else {
          setStepErrors([
            "Bitte vervollständigen Sie alle Pflichtfelder in den vorherigen Schritten.",
          ]);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
    }

    setStepErrors([]);
    setFieldErrors({});
    goToStep(target);
  }

  function handlePrev() {
    setStepErrors([]);
    setFieldErrors({});
    prevStep();
  }

  if (loading && !applicationId) {
    return <p className="text-muted text-sm py-8">Antrag wird vorbereitet…</p>;
  }

  const isReview = currentStep === "review";
  const isFirst = currentStep === "persoenliche_daten";

  function renderStep() {
    if (!applicationId) return null;
    const props = { app, update, fieldErrors };
    switch (currentStep as WizardStepId) {
      case "persoenliche_daten":
        return <StepPersonalData {...props} />;
      case "vereinsaufnahme":
        return <StepVereinsaufnahme {...props} applicationId={applicationId} />;
      case "datenschutz":
        return <StepDatenschutz {...props} />;
      case "beitragszahlung":
        return <StepBeitragszahlung {...props} />;
      case "dokumente_unterschriften":
        return <StepWeitereAngaben {...props} applicationId={applicationId} />;
      case "bfv_unterlagen":
        return <StepBfvUnterlagen {...props} />;
      case "review":
        return (
          <StepReview
            {...props}
            onSubmit={handleSubmit}
            submitting={submitting}
            error={submitError ?? undefined}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div>
      <ProgressSteps
        app={app}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />
      <StepValidationBanner errors={stepErrors} />
      {renderStep()}

      {!isReview && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          {!isFirst ? (
            <Button type="button" variant="ghost" onClick={handlePrev}>
              Zurück
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-col items-end gap-1">
            <Button type="button" onClick={handleNext}>
              Weiter
            </Button>
            <p className="text-xs text-muted">
              {saving ? "Speichert…" : "Alle Änderungen gespeichert"}
            </p>
          </div>
        </div>
      )}

      {isReview && !isFirst && (
        <div className="mt-6">
          <Button type="button" variant="ghost" onClick={handlePrev}>
            Zurück
          </Button>
        </div>
      )}
    </div>
  );
}

export function AdmissionWizard() {
  return (
    <AdmissionWizardProvider>
      <WizardInner />
    </AdmissionWizardProvider>
  );
}
