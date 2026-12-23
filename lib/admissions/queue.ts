import { readDraftDocument } from "@/lib/admissions/store";
import { isAdult, isInternational } from "@/lib/admissions/application";
import {
  admissionsBackend,
  callAdmissionsFunction,
  pingAdmissionsHealth,
  SupabaseUnavailableError,
  uploadToSignedUrl,
} from "@/lib/admissions/supabaseBackend";
import type { AdmissionApplication } from "@/lib/admissions/types";

const QUEUE_URL = process.env.ARMINIA_QUEUE_URL || "http://127.0.0.1:8091";
const QUEUE_TOKEN = process.env.ARMINIA_QUEUE_TOKEN || "";

const SECRET_FIELDS = ["draftSecret", "reviewToken", "confirmationToken"] as const;

export class QueueUnavailableError extends Error {
  constructor(message = "Die Antragswarteschlange ist derzeit nicht erreichbar.") {
    super(message);
    this.name = "QueueUnavailableError";
  }
}

export class QueueConflictError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string) {
    super(code);
    this.name = "QueueConflictError";
    this.status = status;
    this.code = code;
  }
}

export interface QueueApplication {
  id: string;
  applicationNumber: string;
  submittedAt: string;
  status: string;
  receivedAt?: string | null;
  emailStatus?: string | null;
  updatedAt?: string;
  processingWorkflow?: string | null;
  selectedTeam?: string | null;
  exportBatchId?: string | null;
  importConfirmedAt?: string | null;
  importConfirmedBy?: string | null;
  payload: Record<string, unknown>;
  decision?: Record<string, unknown> | null;
  attachments: Array<{ type: string; filename: string; mimeType: string; size: number }>;
}

export interface QueueSettings {
  processingMode: "automatic" | "manual";
  retentionDays: {
    accepted: number;
    rejected: number;
    incomplete: number;
    withdrawn: number;
  };
}

function publicPayload(app: AdmissionApplication): Record<string, unknown> {
  const payload = { ...app } as Record<string, unknown>;
  for (const field of SECRET_FIELDS) {
    delete payload[field];
  }
  return payload;
}

function requiredDocumentTypes(app: AdmissionApplication): string[] {
  const types = ["passfoto"];
  if (isAdult(app.geburtsdatum)) {
    types.push("ausweiskopie");
  } else {
    types.push("geburtsurkunde");
  }
  if (isInternational(app)) {
    types.push("meldebescheinigung", "passkopie");
  }
  return types;
}

export async function queueRequest(pathname: string, init: RequestInit = {}) {
  if (!QUEUE_TOKEN) {
    throw new QueueUnavailableError("Die Antragswarteschlange ist nicht konfiguriert.");
  }
  try {
    const response = await fetch(`${QUEUE_URL}${pathname}`, {
      ...init,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${QUEUE_TOKEN}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    if (response.status === 409) {
      throw new QueueConflictError(409, data.error || "conflict");
    }
    if (!response.ok) {
      throw new QueueUnavailableError();
    }
    return data;
  } catch (error) {
    if (error instanceof QueueUnavailableError || error instanceof QueueConflictError) throw error;
    throw new QueueUnavailableError();
  }
}

async function queueFetch(pathname: string, init: RequestInit = {}) {
  return queueRequest(pathname, init);
}

async function persistApplicationToSupabase(app: AdmissionApplication): Promise<{
  applicationNumber: string;
  qrReference?: string;
}> {
  const files: Array<{ docType: string; filename: string; mimeType: string; size: number; bytes: Buffer }> = [];
  const present = new Set<string>();
  for (const doc of app.documents ?? []) {
    const bytes = await readDraftDocument(app, doc.type);
    files.push({
      docType: doc.type,
      filename: doc.filename,
      mimeType: doc.mimeType || "application/octet-stream",
      size: bytes.length,
      bytes,
    });
    present.add(doc.type);
  }
  for (const type of requiredDocumentTypes(app)) {
    if (!present.has(type)) {
      throw new Error(`Pflichtdokument fehlt: ${type}`);
    }
  }

  const started = await callAdmissionsFunction("admissions-submit", {
    action: "start",
    id: app.id,
    idempotencyKey: app.id,
    confirmationToken: app.confirmationToken,
    payload: publicPayload(app),
    templateVersions: {
      satzung: "existing",
      beitragsordnung: "existing",
    },
    consentRecords: {
      dsgvoKenntnisnahme: app.dsgvoKenntnisnahme ?? null,
      satzungGelesen: app.satzungGelesen ?? null,
      beitragsordnungGelesen: app.beitragsordnungGelesen ?? null,
      vereinsregelnGelesen: app.vereinsregelnGelesen ?? null,
    },
    files: files.map(({ bytes: _bytes, ...meta }) => meta),
    completeFileSet: true,
  });

  const uploads = (started.uploads as Array<{ docType: string; signedUrl: string }>) ?? [];
  if (started.status === "staging" && uploads.length !== files.length) {
    throw new SupabaseUnavailableError();
  }
  for (const upload of uploads) {
    const file = files.find((item) => item.docType === upload.docType);
    if (!file) continue;
    await uploadToSignedUrl(upload.signedUrl, file.bytes, file.mimeType);
  }

  return {
    applicationNumber: String(started.applicationNumber ?? app.applicationNumber ?? app.id),
    qrReference: typeof started.qrReference === "string" ? started.qrReference : undefined,
  };
}

export async function persistApplicationToQueue(app: AdmissionApplication): Promise<{
  applicationNumber?: string;
  qrReference?: string;
}> {
  if (admissionsBackend() === "supabase") {
    try {
      return await persistApplicationToSupabase(app);
    } catch (error) {
      if (error instanceof SupabaseUnavailableError) {
        throw new QueueUnavailableError(
          "Die Antragsdatenbank ist derzeit nicht erreichbar. Der Antrag wurde nicht bestätigt."
        );
      }
      throw error;
    }
  }

  const attachments = [];
  const present = new Set<string>();
  for (const doc of app.documents ?? []) {
    const bytes = await readDraftDocument(app, doc.type);
    attachments.push({
      type: doc.type,
      filename: doc.filename,
      mimeType: doc.mimeType || "application/octet-stream",
      contentBase64: bytes.toString("base64"),
    });
    present.add(doc.type);
  }

  for (const type of requiredDocumentTypes(app)) {
    if (!present.has(type)) {
      throw new Error(`Pflichtdokument fehlt: ${type}`);
    }
  }

  await queueFetch("/applications", {
    method: "POST",
    body: JSON.stringify({
      id: app.id,
      applicationNumber: app.applicationNumber,
      submittedAt: app.submittedAt,
      payload: publicPayload(app),
      attachments,
    }),
  });
  return { applicationNumber: app.applicationNumber };
}

/**
 * Archives the original PDF and completes the application. Returns the SHA-256 of the archived original
 * when an earlier attempt had already completed it (its answer was lost), otherwise null.
 */
export async function finalizeApplicationArchive(
  app: AdmissionApplication,
  pdfBytes: Uint8Array,
  beforeUpload: () => Promise<void>
): Promise<string | null> {
  if (admissionsBackend() !== "supabase") {
    await beforeUpload();
    return null;
  }
  const bytes = Buffer.from(pdfBytes);
  const started = await callAdmissionsFunction("admissions-submit", {
    action: "start",
    id: app.id,
    idempotencyKey: app.id,
    confirmationToken: app.confirmationToken,
    payload: publicPayload(app),
    files: [
      {
        docType: "original_pdf",
        filename: "antrag.pdf",
        mimeType: "application/pdf",
        size: bytes.length,
      },
    ],
  });
  if (started.status !== "staging") {
    return String(started.originalPdfSha256 ?? "");
  }
  await beforeUpload();
  const uploads = (started.uploads as Array<{ docType: string; signedUrl: string }>) ?? [];
  const pdfUpload = uploads.find((item) => item.docType === "original_pdf");
  if (!pdfUpload) {
    throw new QueueUnavailableError("Die Original-PDF konnte nicht vorbereitet werden.");
  }
  await uploadToSignedUrl(pdfUpload.signedUrl, bytes, "application/pdf");
  const finished = await callAdmissionsFunction("admissions-submit", {
    action: "finalize",
    id: app.id,
    idempotencyKey: app.id,
  });
  if (finished.ok !== true || finished.status === "staging") {
    throw new QueueUnavailableError("Der Antrag konnte nicht vollständig gespeichert werden.");
  }
  return null;
}

export async function queueHealth(): Promise<boolean> {
  if (admissionsBackend() === "supabase") {
    const result = await pingAdmissionsHealth();
    return result.ok;
  }
  try {
    const response = await fetch(`${QUEUE_URL}/health`, { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

export async function listQueueApplications(status?: string): Promise<QueueApplication[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const data = await queueRequest(`/applications${query}`);
  return data.applications ?? [];
}

export async function getQueueApplication(id: string): Promise<QueueApplication> {
  const data = await queueRequest(`/applications/${encodeURIComponent(id)}`);
  return data.application;
}

export async function getQueueSettings(): Promise<QueueSettings> {
  return queueRequest("/settings");
}

export async function updateQueueSettings(body: Record<string, unknown>): Promise<QueueSettings> {
  return queueRequest("/settings", { method: "POST", body: JSON.stringify(body) });
}

export async function claimQueueApplication(id: string, workflow: "automatic" | "manual") {
  return queueRequest(`/applications/${encodeURIComponent(id)}/claim`, {
    method: "POST",
    body: JSON.stringify({ workflow }),
  });
}

export async function updateQueueStatus(id: string, body: Record<string, unknown>) {
  return queueRequest(`/applications/${encodeURIComponent(id)}/status`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function createExportBatch(applicationIds: string[], createdBy: string, csvSha256: string) {
  return queueRequest("/export-batches", {
    method: "POST",
    body: JSON.stringify({ applicationIds, createdBy, csvSha256 }),
  });
}

/** Confirms one application of the batch, or all of them without an applicationId. Returns the confirmed ids. */
export async function confirmExportBatch(
  batchId: string,
  confirmedBy: string,
  applicationId?: string
): Promise<string[]> {
  const data = await queueRequest(`/export-batches/${encodeURIComponent(batchId)}/confirm`, {
    method: "POST",
    body: JSON.stringify({ confirmedBy, applicationId }),
  });
  return data.applicationIds ?? [];
}

export async function failExportBatch(batchId: string, actor: string) {
  return queueRequest(`/export-batches/${encodeURIComponent(batchId)}/fail`, {
    method: "POST",
    body: JSON.stringify({ actor }),
  });
}

export async function runQueueRetention() {
  return queueRequest("/retention", { method: "POST", body: JSON.stringify({}) });
}

export async function getQueueAttachment(id: string, type: string): Promise<Response> {
  if (!QUEUE_TOKEN) {
    throw new QueueUnavailableError("Die Antragswarteschlange ist nicht konfiguriert.");
  }
  const response = await fetch(
    `${QUEUE_URL}/applications/${encodeURIComponent(id)}/attachment?type=${encodeURIComponent(type)}`,
    {
      cache: "no-store",
      headers: { Authorization: `Bearer ${QUEUE_TOKEN}` },
    }
  );
  if (!response.ok) {
    throw new QueueUnavailableError();
  }
  return response;
}
