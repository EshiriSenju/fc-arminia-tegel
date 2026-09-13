import { randomBytes, randomUUID } from "crypto";
import { mkdir, readFile, writeFile, appendFile } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import { canSubmit, getSubmitStatus, STEPS } from "@/lib/admissions/application";
import { mergeDraftPatch } from "@/lib/admissions/mergeDraftPatch";
import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import type {
  AdmissionApplication,
  AuditEvent,
  DraftPatchPayload,
  SubmitResponse,
} from "@/lib/admissions/types";

function dataRoot(): string {
  return path.join(process.cwd(), ADMISSIONS_DATA_DIR);
}

function appDir(id: string): string {
  return path.join(dataRoot(), id);
}

function appFile(id: string): string {
  return path.join(appDir(id), "application.json");
}

function counterFile(): string {
  return path.join(dataRoot(), "counter.json");
}

function docsDir(id: string): string {
  return path.join(appDir(id), "documents");
}

function auditFile(id: string): string {
  return path.join(appDir(id), "audit.jsonl");
}

async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
}

function generateToken(): string {
  return randomBytes(24).toString("hex");
}

function generateDraftSecret(): string {
  return randomBytes(32).toString("hex");
}

function generateConfirmationToken(): string {
  return randomBytes(24).toString("hex");
}

function emptyApplication(now: string, draftSecret: string): AdmissionApplication {
  return {
    id: randomUUID(),
    reviewToken: generateToken(),
    draftSecret,
    status: "draft",
    currentStep: 1,
    createdAt: now,
    updatedAt: now,
    guardians: [{ adresseGleich: true }],
    documents: [],
    signatures: {},
    bfvEingaben: {},
    bfvTemplatesSnapshot: [],
    auditLog: [],
  };
}

async function readApplication(id: string): Promise<AdmissionApplication | null> {
  try {
    const raw = await readFile(appFile(id), "utf-8");
    return JSON.parse(raw) as AdmissionApplication;
  } catch {
    return null;
  }
}

async function writeApplication(app: AdmissionApplication): Promise<void> {
  await ensureDir(appDir(app.id));
  await writeFile(appFile(app.id), JSON.stringify(app, null, 2), "utf-8");
}

async function appendAudit(id: string, event: AuditEvent): Promise<void> {
  await ensureDir(appDir(id));
  await appendFile(auditFile(id), JSON.stringify(event) + "\n", "utf-8");
}

async function nextApplicationNumber(): Promise<string> {
  await ensureDir(dataRoot());
  const year = new Date().getFullYear();
  let sequence = 1;
  try {
    const raw = await readFile(counterFile(), "utf-8");
    const counter = JSON.parse(raw) as { year: number; sequence: number };
    if (counter.year === year) sequence = counter.sequence + 1;
  } catch {
    // fresh
  }
  await writeFile(counterFile(), JSON.stringify({ year, sequence }, null, 2), "utf-8");
  return `AT-${year}-${String(sequence).padStart(6, "0")}`;
}

export async function createDraft(): Promise<{
  application: AdmissionApplication;
  draftSecret: string;
}> {
  const now = new Date().toISOString();
  const draftSecret = generateDraftSecret();
  const application = emptyApplication(now, draftSecret);
  await writeApplication(application);
  await appendAudit(application.id, {
    at: now,
    actor: "parent",
    action: "draft_created",
    status: "draft",
  });
  return { application, draftSecret };
}

export async function getDraft(
  id: string,
  draftSecret: string
): Promise<AdmissionApplication | null> {
  const app = await readApplication(id);
  if (!app || app.draftSecret !== draftSecret) return null;
  return app;
}

export async function updateDraft(
  id: string,
  draftSecret: string,
  patch: DraftPatchPayload
): Promise<AdmissionApplication | null> {
  const app = await getDraft(id, draftSecret);
  if (!app) return null;
  if (app.status !== "draft" && app.status !== "in_bearbeitung") return null;

  const now = new Date().toISOString();
  const nextStatus =
    app.status === "draft" ? "in_bearbeitung" : app.status;

  const merged = mergeDraftPatch(app, patch);
  const updated: AdmissionApplication = {
    ...app,
    ...merged,
    status: nextStatus,
    updatedAt: now,
  } as AdmissionApplication;

  await writeApplication(updated);
  return updated;
}

export async function saveDocument(
  id: string,
  draftSecret: string,
  type: string,
  filename: string,
  mimeType: string,
  buffer: Buffer
): Promise<AdmissionApplication | null> {
  const app = await getDraft(id, draftSecret);
  if (!app) return null;

  const ext = path.extname(filename) || ".bin";
  await ensureDir(docsDir(id));
  const storedName = `${type}${ext}`;
  await writeFile(path.join(docsDir(id), storedName), buffer);

  const meta = {
    type: type as AdmissionApplication["documents"][number]["type"],
    filename: storedName,
    mimeType,
    size: buffer.length,
    uploadedAt: new Date().toISOString(),
  };

  const documents = [...app.documents.filter((d) => d.type !== meta.type), meta];
  return updateDraft(id, draftSecret, { documents });
}

export async function submitApplication(
  id: string,
  draftSecret: string
): Promise<{ ok: true; data: SubmitResponse } | { ok: false; errors: Record<string, string> }> {
  const app = await getDraft(id, draftSecret);
  if (!app) return { ok: false, errors: { _form: "Antrag nicht gefunden." } };
  if (app.status === "pending_trainer_approval" || app.status === "submitted") {
    return { ok: false, errors: { _form: "Antrag wurde bereits eingereicht." } };
  }

  if (!canSubmit(app)) {
    const status = getSubmitStatus(app);
    if (status.incompleteStepIds.length > 0) {
      const labels = status.incompleteStepIds
        .map((id) => STEPS.find((s) => s.id === id)?.label)
        .filter(Boolean)
        .join(", ");
      return {
        ok: false,
        errors: {
          _form: `Bitte vervollständigen Sie zuerst: ${labels}.`,
        },
      };
    }
    if (status.missingReviewAcks) {
      return {
        ok: false,
        errors: {
          _form:
            "Bitte bestätigen Sie auf der Seite „Kontrolle & Abschluss“ die Kenntnisnahmen (Satzung, Beitragsordnung, Vereinsregeln).",
        },
      };
    }
    return { ok: false, errors: { _form: "Bitte vervollständigen Sie alle Pflichtfelder." } };
  }

  const now = new Date().toISOString();
  const applicationNumber = await nextApplicationNumber();
  const mannschaft = getMannschaftForBirthdate(app.geburtsdatum);
  const confirmationToken = generateConfirmationToken();

  const submitted: AdmissionApplication = {
    ...app,
    applicationNumber,
    confirmationToken,
    mannschaft,
    status: "pending_trainer_approval",
    submittedAt: now,
    updatedAt: now,
  };

  await writeApplication(submitted);
  await appendAudit(app.id, {
    at: now,
    actor: "parent",
    action: "submitted",
    status: "pending_trainer_approval",
    note: "awaiting_styled_pdf_on_confirmation",
  });

  return {
    ok: true,
    data: {
      applicationNumber,
      status: "pending_trainer_approval",
      confirmationToken,
      emailSent: false,
      recipientEmail: submitted.email,
    },
  };
}

export async function markConfirmationEmailSent(id: string): Promise<void> {
  const app = await readApplication(id);
  if (!app) return;
  await writeApplication({
    ...app,
    confirmationEmailSent: true,
    updatedAt: new Date().toISOString(),
  });
}

export { getApplicationByNumber } from "@/lib/admissions/confirmationAccess";
