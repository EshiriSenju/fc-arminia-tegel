import { randomBytes, randomUUID } from "crypto";
import { mkdir, readdir, readFile, rename, writeFile, appendFile } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import { canSubmit, getSubmitStatus, STEPS } from "@/lib/admissions/application";
import { mergeDraftPatch, stripServerManaged } from "@/lib/admissions/mergeDraftPatch";
import { getMannschaftForBirthdate } from "@/lib/admissions/ageGroups";
import { callAdmissionsFunction, uploadToSignedUrl } from "@/lib/admissions/supabaseBackend";
import type {
  AdmissionApplication,
  AuditEvent,
  DraftPatchPayload,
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

function auditFile(id: string): string {
  return path.join(appDir(id), "audit.jsonl");
}

// Shared across route bundles so that parallel requests of one applicant run one after another.
const locks = ((globalThis as { __admissionLocks?: Map<string, Promise<unknown>> }).__admissionLocks ??=
  new Map<string, Promise<unknown>>());

export async function withApplicationLock<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(task);
  locks.set(key, current);
  try {
    return await current;
  } finally {
    if (locks.get(key) === current) locks.delete(key);
  }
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

async function writeLocalApplication(app: AdmissionApplication): Promise<void> {
  await ensureDir(appDir(app.id));
  const temporary = `${appFile(app.id)}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temporary, JSON.stringify(app, null, 2), "utf-8");
  await rename(temporary, appFile(app.id));
}

function draftPayload(app: AdmissionApplication): Record<string, unknown> {
  const payload = { ...app } as Record<string, unknown>;
  delete payload.draftSecret;
  return payload;
}

async function saveRemoteDraft(app: AdmissionApplication): Promise<void> {
  await callAdmissionsFunction("admissions-submit", {
    action: "draft_save",
    id: app.id,
    draftSecret: app.draftSecret,
    payload: draftPayload(app),
  });
}

async function writeApplication(app: AdmissionApplication): Promise<void> {
  if (app.status === "draft" || app.status === "in_bearbeitung") {
    await saveRemoteDraft(app);
    return;
  }
  await writeLocalApplication(app);
}

export async function readDraftDocument(
  app: AdmissionApplication,
  docType: string
): Promise<Buffer> {
  const link = await callAdmissionsFunction("admissions-submit", {
    action: "draft_file",
    id: app.id,
    draftSecret: app.draftSecret,
    docType,
  });
  if (typeof link.url !== "string") throw new Error("draft_file_missing");
  const response = await fetch(link.url, { cache: "no-store", signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error("draft_file_missing");
  return Buffer.from(await response.arrayBuffer());
}

async function appendAudit(id: string, event: AuditEvent): Promise<void> {
  try {
    await ensureDir(appDir(id));
    await appendFile(auditFile(id), JSON.stringify(event) + "\n", "utf-8");
  } catch {
    // Production stores the application in Supabase. Local audit files are optional.
  }
}

async function highestQueuedSequence(year: number): Promise<number> {
  const queueUrl = process.env.ARMINIA_QUEUE_URL || "http://127.0.0.1:8091";
  const token = process.env.ARMINIA_QUEUE_TOKEN || "";
  if (!token) return 0;
  try {
    const response = await fetch(`${queueUrl}/applications`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return 0;
    const data = (await response.json()) as { applications?: Array<{ applicationNumber?: string }> };
    let max = 0;
    for (const application of data.applications ?? []) {
      const match = String(application.applicationNumber || "").match(new RegExp(`^AT-${year}-(\\d+)$`));
      if (match) max = Math.max(max, Number(match[1]));
    }
    return max;
  } catch {
    return 0;
  }
}

async function nextApplicationNumber(): Promise<string> {
  return withApplicationLock("counter", issueApplicationNumber);
}

async function issueApplicationNumber(): Promise<string> {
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
  sequence = Math.max(sequence, (await highestQueuedSequence(year)) + 1);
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
  await callAdmissionsFunction("admissions-submit", {
    action: "draft_create",
    id: application.id,
    draftSecret,
    payload: draftPayload(application),
  });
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
  try {
    const result = await callAdmissionsFunction("admissions-submit", {
      action: "draft_get",
      id,
      draftSecret,
    });
    if (!result.payload || typeof result.payload !== "object") return null;
    return { ...(result.payload as AdmissionApplication), id, draftSecret };
  } catch {
    return null;
  }
}

export async function updateDraft(
  id: string,
  draftSecret: string,
  patch: DraftPatchPayload
): Promise<AdmissionApplication | "submitted" | null> {
  return withApplicationLock(id, async () => {
    const app = await getDraft(id, draftSecret);
    if (!app) return null;
    if (app.status !== "draft" && app.status !== "in_bearbeitung") return "submitted";

    const clean = stripServerManaged(patch);
    const removed = new Set(Array.isArray(patch.removedDocumentTypes) ? patch.removedDocumentTypes : []);
    // Uploads own the stored files. A stale autosave must not drop a document that finished after the client snapshot.
    const documents = app.documents.filter((doc) => !removed.has(doc.type));
    const updated = {
      ...app,
      ...mergeDraftPatch(app, clean),
      documents,
      status: "in_bearbeitung",
      updatedAt: new Date().toISOString(),
    } as AdmissionApplication;
    delete (updated as AdmissionApplication & { removedDocumentTypes?: unknown }).removedDocumentTypes;
    await writeApplication(updated);
    return updated;
  });
}

export async function saveDocument(
  id: string,
  draftSecret: string,
  type: AdmissionApplication["documents"][number]["type"],
  extension: string,
  mimeType: string,
  buffer: Buffer
): Promise<AdmissionApplication | null> {
  return withApplicationLock(id, async () => {
    const app = await getDraft(id, draftSecret);
    if (!app || (app.status !== "draft" && app.status !== "in_bearbeitung")) return null;

    const filename = `${type}${extension}`;
    const prepared = await callAdmissionsFunction("admissions-submit", {
      action: "draft_upload",
      id,
      draftSecret,
      docType: type,
      mimeType,
      size: buffer.length,
    });
    if (typeof prepared.signedUrl !== "string") return null;
    await uploadToSignedUrl(prepared.signedUrl, buffer, mimeType);

    const now = new Date().toISOString();
    const updated: AdmissionApplication = {
      ...app,
      documents: [
        ...app.documents.filter((doc) => doc.type !== type),
        { type, filename, mimeType, size: buffer.length, uploadedAt: now },
      ],
      status: "in_bearbeitung",
      updatedAt: now,
    };
    await writeApplication(updated);
    return updated;
  });
}

/**
 * Checks a draft and prepares it for storage. The draft stays editable until storing has succeeded.
 * Must run inside withApplicationLock.
 */
export async function prepareSubmission(
  id: string,
  draftSecret: string,
  needsLocalNumber: boolean
): Promise<
  | { ok: true; application: AdmissionApplication; alreadySubmitted: boolean }
  | { ok: false; errors: Record<string, string> }
> {
  const app = await getDraft(id, draftSecret);
  if (!app) return { ok: false, errors: { _form: "Antrag nicht gefunden." } };
  if (app.status !== "draft" && app.status !== "in_bearbeitung") {
    return { ok: true, application: app, alreadySubmitted: true };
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
  const prepared: AdmissionApplication = {
    ...app,
    // Number and access code are kept when an earlier attempt was interrupted.
    applicationNumber: app.applicationNumber ?? (needsLocalNumber ? await nextApplicationNumber() : undefined),
    confirmationToken: app.confirmationToken ?? generateConfirmationToken(),
    mannschaft: getMannschaftForBirthdate(app.geburtsdatum),
    submittedAt: now,
    updatedAt: now,
  };
  await writeApplication(prepared);
  return { ok: true, application: prepared, alreadySubmitted: false };
}

/** Marks the prepared draft as submitted once it is stored. Must run inside withApplicationLock. */
export async function completeSubmission(
  app: AdmissionApplication,
  stored: { applicationNumber?: string; qrReference?: string }
): Promise<AdmissionApplication> {
  const now = new Date().toISOString();
  const submitted: AdmissionApplication = {
    ...app,
    applicationNumber: stored.applicationNumber ?? app.applicationNumber,
    qrReference: stored.qrReference ?? app.qrReference,
    status: "pending_trainer_approval",
    updatedAt: now,
  };
  // Confirmation pages read this private snapshot. Local disk is not the source of truth.
  await callAdmissionsFunction("admissions-submit", {
    action: "confirmation_save",
    id: submitted.id,
    applicationNumber: submitted.applicationNumber,
    confirmationToken: submitted.confirmationToken,
    payload: draftPayload(submitted),
  });
  await reserveLocalNumber(submitted.applicationNumber);
  await appendAudit(submitted.id, {
    at: now,
    actor: "parent",
    action: "submitted",
    status: "pending_trainer_approval",
    note: "awaiting_styled_pdf_on_confirmation",
  });
  try {
    await callAdmissionsFunction("admissions-submit", {
      action: "draft_delete",
      id: submitted.id,
      draftSecret: submitted.draftSecret,
    });
  } catch {
    // The submitted archive copy is already stored. A leftover private draft is not public.
  }
  return submitted;
}

/** Keeps the local counter at or above archive numbers, so the fallback queue never reuses one. */
async function reserveLocalNumber(applicationNumber?: string): Promise<void> {
  const match = applicationNumber?.match(/^AT-(\d{4})-(\d+)$/);
  if (!match || Number(match[1]) !== new Date().getFullYear()) return;
  try {
    await withApplicationLock("counter", async () => {
      let sequence = 0;
      try {
        const counter = JSON.parse(await readFile(counterFile(), "utf-8")) as { year: number; sequence: number };
        if (counter.year === Number(match[1])) sequence = counter.sequence;
      } catch {
        // fresh
      }
      if (Number(match[2]) > sequence) {
        await ensureDir(dataRoot());
        await writeFile(counterFile(), JSON.stringify({ year: Number(match[1]), sequence: Number(match[2]) }, null, 2), "utf-8");
      }
    });
  } catch {
    // Archive numbers come from Supabase. The local counter is only a fallback aid.
  }
}

export async function markArchived(app: AdmissionApplication): Promise<void> {
  if (!app.applicationNumber || !app.confirmationToken) return;
  await callAdmissionsFunction("admissions-submit", {
    action: "confirmation_mark",
    applicationNumber: app.applicationNumber,
    confirmationToken: app.confirmationToken,
    archived: true,
  });
  await appendAudit(app.id, { at: new Date().toISOString(), actor: "system", action: "archived", status: app.status });
}
export async function listApplications(): Promise<AdmissionApplication[]> {
  await ensureDir(dataRoot());
  const entries = await readdir(dataRoot(), { withFileTypes: true });
  const applications: AdmissionApplication[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const app = await readApplication(entry.name);
    if (app) applications.push(app);
  }
  return applications.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function markConfirmationEmailSent(app: AdmissionApplication): Promise<void> {
  if (!app.applicationNumber || !app.confirmationToken) return;
  await callAdmissionsFunction("admissions-submit", {
    action: "confirmation_mark",
    applicationNumber: app.applicationNumber,
    confirmationToken: app.confirmationToken,
    confirmationEmailSent: true,
  });
}

export { getApplicationByNumber } from "@/lib/admissions/confirmationAccess";
