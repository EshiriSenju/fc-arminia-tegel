"use client";

import {
  STEPS,
  isStepComplete,
  canNavigateToStep,
} from "@/lib/admissions/application";
import type { AdmissionApplication, WizardStepId } from "@/lib/admissions/types";

type Props = {
  app: Partial<AdmissionApplication>;
  currentStep: WizardStepId;
  onStepClick: (step: WizardStepId) => void;
};

export function ProgressSteps({ app, currentStep, onStepClick }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="mb-8 overflow-x-auto">
      <div className="flex gap-2 min-w-max pb-2">
        {STEPS.map((step, idx) => {
          const complete = isStepComplete(step.id, app);
          const active = step.id === currentStep;
          const isPast = idx < currentIdx;
          const reachable = canNavigateToStep(step.id, app) || isPast || active;
          const disabled = !reachable;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => !disabled && onStepClick(step.id)}
              disabled={disabled}
              aria-disabled={disabled}
              title={
                disabled
                  ? "Bitte zuerst alle Pflichtfelder in den vorherigen Schritten ausfüllen"
                  : undefined
              }
              className={`flex items-center gap-2 px-3 py-2 text-left border transition-colors shrink-0 ${
                disabled
                  ? "border-black/5 bg-black/[0.02] opacity-50 cursor-not-allowed"
                  : active
                    ? "border-club-blue bg-club-tint cursor-pointer"
                    : complete
                      ? "border-emerald-300 bg-emerald-50 cursor-pointer hover:border-emerald-400"
                      : "border-black/10 bg-white cursor-pointer hover:border-club-blue/40"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center text-xs font-bold shrink-0 ${
                  complete
                    ? "bg-emerald-600 text-white"
                    : active
                      ? "bg-club-blue text-white"
                      : "bg-black/10 text-navy"
                }`}
              >
                {complete ? "✓" : step.number}
              </span>
              <span className="text-xs font-semibold uppercase text-navy hidden sm:inline max-w-[8rem] leading-tight">
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-label text-club-blue">
        Schritt {STEPS.find((s) => s.id === currentStep)?.number} von {STEPS.length}:{" "}
        {STEPS.find((s) => s.id === currentStep)?.label}
      </p>
    </div>
  );
}
