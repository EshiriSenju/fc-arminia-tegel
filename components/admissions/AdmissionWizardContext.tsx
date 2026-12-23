"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AUTOSAVE_DEBOUNCE_MS, stepIdFromNumber, stepNumberFromId } from "@/lib/admissions/config";
import { appToDraftPatch, mergePendingPatches } from "@/lib/admissions/mergeDraftPatch";
import type {
  AdmissionApplication,
  DraftPatchPayload,
  WizardStepId,
} from "@/lib/admissions/types";

const SESSION_KEY = "admission_wizard_state";

type WizardContextValue = {
  applicationId: string | null;
  currentStep: WizardStepId;
  app: Partial<AdmissionApplication>;
  saving: boolean;
  initDraft: () => Promise<void>;
  update: (patch: DraftPatchPayload) => void;
  goToStep: (step: WizardStepId) => void;
  nextStep: () => void;
  prevStep: () => void;
  submit: () => Promise<{
    applicationNumber: string;
    confirmationToken: string;
    emailSent: boolean;
    recipientEmail?: string;
  } | null>;
  submitError: string | null;
};

const WizardContext = createContext<WizardContextValue | null>(null);

function loadSession(): {
  applicationId: string | null;
  currentStep: WizardStepId;
  app: Partial<AdmissionApplication>;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AdmissionWizardProvider({ children }: { children: React.ReactNode }) {
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<WizardStepId>("persoenliche_daten");
  const [app, setApp] = useState<Partial<AdmissionApplication>>({
    guardians: [{ adresseGleich: true }],
    documents: [],
    signatures: {},
    bfvEingaben: {},
    bfvTemplatesSnapshot: [],
  });
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  const pendingPatch = useRef<DraftPatchPayload>({});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoredFromSession = useRef(false);

  const flushSave = useCallback(
    async (id: string, patch: DraftPatchPayload, step?: number): Promise<boolean> => {
      setSaving(true);
      try {
        const res = await fetch("/api/admissions/draft", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, currentStep: step, ...patch }),
        });
        // 409: an earlier attempt already submitted this draft but its answer was lost.
        return res.ok || res.status === 409;
      } catch {
        return false;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const scheduleSave = useCallback(
    (patch: DraftPatchPayload) => {
      pendingPatch.current = mergePendingPatches(pendingPatch.current, patch);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        if (!applicationId) return;
        const merged = pendingPatch.current;
        pendingPatch.current = {};
        await flushSave(applicationId, merged);
      }, AUTOSAVE_DEBOUNCE_MS);
    },
    [applicationId, flushSave]
  );

  useEffect(() => {
    const saved = loadSession();
    if (saved?.applicationId) {
      restoredFromSession.current = true;
      setApplicationId(saved.applicationId);
      setCurrentStep(saved.currentStep);
      setApp(saved.app);
    }
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized || !applicationId || !restoredFromSession.current) return;
    restoredFromSession.current = false;
    void flushSave(applicationId, appToDraftPatch(app));
  }, [initialized, applicationId, app, flushSave]);

  useEffect(() => {
    if (!initialized || !applicationId) return;
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ applicationId, currentStep, app })
    );
  }, [applicationId, currentStep, app, initialized]);

  const initDraft = useCallback(async () => {
    if (applicationId) return;
    const res = await fetch("/api/admissions/draft", { method: "POST" });
    if (!res.ok) throw new Error("Draft konnte nicht erstellt werden.");
    const data = await res.json();
    setApplicationId(data.id);
  }, [applicationId]);

  const update = useCallback(
    (patch: DraftPatchPayload) => {
      setApp((prev) => ({
        ...prev,
        ...patch,
        guardians: patch.guardians ?? prev.guardians,
        documents: patch.documents ?? prev.documents,
        signatures: patch.signatures ? { ...prev.signatures, ...patch.signatures } : prev.signatures,
        bfvEingaben: patch.bfvEingaben
          ? { ...prev.bfvEingaben, ...patch.bfvEingaben }
          : prev.bfvEingaben,
        notfallkontakt:
          "notfallkontakt" in patch
            ? patch.notfallkontakt == null
              ? undefined
              : { ...(prev.notfallkontakt ?? {}), ...patch.notfallkontakt }
            : prev.notfallkontakt,
      }));
      scheduleSave(patch);
    },
    [scheduleSave]
  );

  const goToStep = useCallback(
    (step: WizardStepId) => {
      setCurrentStep(step);
      if (applicationId) {
        const stepNum = stepNumberFromId(step);
        flushSave(applicationId, {}, stepNum);
        setApp((prev) => ({ ...prev, currentStep: stepNum }));
      }
    },
    [applicationId, flushSave]
  );

  const nextStep = useCallback(() => {
    const steps: WizardStepId[] = [
      "persoenliche_daten",
      "vereinsaufnahme",
      "datenschutz",
      "beitragszahlung",
      "dokumente_unterschriften",
      "bfv_unterlagen",
      "review",
    ];
    const idx = steps.indexOf(currentStep);
    if (idx < steps.length - 1) goToStep(steps[idx + 1]);
  }, [currentStep, goToStep]);

  const prevStep = useCallback(() => {
    const steps: WizardStepId[] = [
      "persoenliche_daten",
      "vereinsaufnahme",
      "datenschutz",
      "beitragszahlung",
      "dokumente_unterschriften",
      "bfv_unterlagen",
      "review",
    ];
    const idx = steps.indexOf(currentStep);
    if (idx > 0) goToStep(steps[idx - 1]);
  }, [currentStep, goToStep]);

  const submit = useCallback(async () => {
    if (!applicationId) return null;
    setSubmitError(null);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    pendingPatch.current = {};

    const saved = await flushSave(applicationId, appToDraftPatch(app));
    if (!saved) {
      setSubmitError(
        "Ihre Angaben konnten nicht gespeichert werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut. Ihre Eingaben bleiben in diesem Fenster erhalten."
      );
      return null;
    }

    const res = await fetch("/api/admissions/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: applicationId }),
    }).catch(() => null);
    const result = await res?.json().catch(() => null);
    if (!res || !result) {
      setSubmitError(
        "Die Verbindung wurde unterbrochen. Der Antrag wurde nicht bestätigt. Bitte klicken Sie erneut auf Einreichen – es entsteht kein doppelter Antrag."
      );
      return null;
    }
    if (!res.ok) {
      const msg = result.errors?._form ?? result.error ?? "Einreichen fehlgeschlagen.";
      setSubmitError(msg);
      return null;
    }
    sessionStorage.removeItem(SESSION_KEY);
    return {
      applicationNumber: result.applicationNumber,
      confirmationToken: result.confirmationToken,
      emailSent: Boolean(result.emailSent),
      recipientEmail: result.recipientEmail,
    };
  }, [applicationId, app, flushSave]);

  const value = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useAdmissionWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("useAdmissionWizard must be used within AdmissionWizardProvider");
  return ctx;
}

export { stepIdFromNumber };
