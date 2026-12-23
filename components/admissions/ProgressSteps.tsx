"use client";

import {
  STEPS,
  isStepComplete,
  canNavigateToStep,
} from "@/lib/admissions/application";
import type { AdmissionApplication, WizardStepId } from "@/lib/admissions/types";
import { cn } from "@/lib/utils";

type Props = {
  app: Partial<AdmissionApplication>;
  currentStep: WizardStepId;
  onStepClick: (step: WizardStepId) => void;
};

export function ProgressSteps({ app, currentStep, onStepClick }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="mb-10 rounded-sm border border-line bg-white p-4 md:p-5">
      <div className="flex">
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
              aria-current={active ? "step" : undefined}
              className={cn(
                "group relative flex min-w-0 flex-1 flex-col items-center gap-2 rounded-sm px-0.5 pb-1 text-center",
                // Connector to the previous step
                "before:absolute before:right-1/2 before:top-[1.0625rem] before:h-0.5 before:w-full before:content-[''] first:before:hidden",
                idx <= currentIdx ? "before:bg-club-blue" : "before:bg-line"
              )}
            >
              <span
                className={cn(
                  "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-display text-base font-bold leading-none transition-colors",
                  active
                    ? "border-club-blue bg-club-blue text-white ring-4 ring-club-blue/15"
                    : complete
                      ? "border-emerald-700 bg-emerald-700 text-white group-hover:border-emerald-800 group-hover:bg-emerald-800"
                      : disabled
                        ? "border-line bg-cool-white text-muted"
                        : "border-club-blue bg-white text-club-blue group-hover:bg-club-tint"
                )}
              >
                {complete ? "✓" : step.number}
              </span>
              <span
                className={cn(
                  "hidden w-full px-1 font-display text-sm font-semibold uppercase leading-tight tracking-wide [overflow-wrap:anywhere] hyphens-auto md:block",
                  active ? "text-navy" : disabled ? "text-muted" : "text-navy/80 group-hover:text-club-blue"
                )}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 border-t border-line pt-3 font-display text-lg font-bold uppercase leading-tight tracking-wide text-club-blue">
        Schritt {STEPS.find((s) => s.id === currentStep)?.number} von {STEPS.length}:{" "}
        {STEPS.find((s) => s.id === currentStep)?.label}
      </p>
    </div>
  );
}
