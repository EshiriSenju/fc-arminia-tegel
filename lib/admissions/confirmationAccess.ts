import { readFile, readdir, stat } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import { callAdmissionsFunction } from "@/lib/admissions/supabaseBackend";
import type { AdmissionApplication } from "@/lib/admissions/types";

function dataRoot(): string {
  return path.join(process.cwd(), ADMISSIONS_DATA_DIR);
}

async function readLocalApplicationByNumber(
  number: string,
  token?: string
): Promise<AdmissionApplication | null> {
  try {
    const entries = await readdir(dataRoot());
    let fallback: AdmissionApplication | null = null;
    for (const entry of entries) {
      const filePath = path.join(dataRoot(), entry, "application.json");
      try {
        const s = await stat(filePath);
        if (!s.isFile()) continue;
        const raw = await readFile(filePath, "utf-8");
        const app = JSON.parse(raw) as AdmissionApplication;
        if (app.applicationNumber !== number) continue;
        if (token && app.confirmationToken === token) return app;
        if (!fallback) fallback = app;
      } catch {
        continue;
      }
    }
    return token ? null : fallback;
  } catch {
    return null;
  }
}

async function readRemoteConfirmation(
  number: string,
  token: string
): Promise<AdmissionApplication | null> {
  try {
    const result = await callAdmissionsFunction("admissions-submit", {
      action: "confirmation_get",
      applicationNumber: number,
      confirmationToken: token,
    });
    if (!result.payload || typeof result.payload !== "object") return null;
    return {
      ...(result.payload as AdmissionApplication),
      applicationNumber: number,
      confirmationToken: token,
    };
  } catch {
    return null;
  }
}

export async function getApplicationByNumber(
  number: string,
  token?: string
): Promise<AdmissionApplication | null> {
  if (token) {
    const remote = await readRemoteConfirmation(number, token);
    if (remote) return remote;
  }
  return readLocalApplicationByNumber(number, token);
}

export function isSubmittedApplication(app: AdmissionApplication): boolean {
  return (
    app.status === "pending_trainer_approval" ||
    app.status === "submitted" ||
    app.status === "trainer_approved" ||
    app.status === "trainer_rejected" ||
    app.status === "pending_board_approval" ||
    app.status === "board_approved" ||
    app.status === "board_rejected" ||
    app.status === "registered"
  );
}

export async function getApplicationForConfirmationAccess(
  number: string,
  token: string
): Promise<AdmissionApplication | null> {
  const app = await getApplicationByNumber(number, token);
  if (!app || !app.confirmationToken || app.confirmationToken !== token) return null;
  if (!isSubmittedApplication(app)) return null;
  return app;
}

export async function readConfirmationDocument(
  app: AdmissionApplication,
  docType: string
): Promise<{ bytes: Buffer; mimeType: string } | null> {
  if (!app.applicationNumber || !app.confirmationToken) return null;
  try {
    const link = await callAdmissionsFunction("admissions-submit", {
      action: "confirmation_file",
      applicationNumber: app.applicationNumber,
      confirmationToken: app.confirmationToken,
      docType,
    });
    if (typeof link.url !== "string") return null;
    const response = await fetch(link.url, { cache: "no-store", signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return null;
    return {
      bytes: Buffer.from(await response.arrayBuffer()),
      mimeType: typeof link.mimeType === "string" ? link.mimeType : "application/octet-stream",
    };
  } catch {
    return null;
  }
}

export async function readConfirmationPdf(app: AdmissionApplication): Promise<Buffer | null> {
  if (!app.applicationNumber || !app.confirmationToken) return null;
  try {
    const link = await callAdmissionsFunction("admissions-submit", {
      action: "confirmation_pdf",
      applicationNumber: app.applicationNumber,
      confirmationToken: app.confirmationToken,
    });
    if (typeof link.url !== "string") return null;
    const response = await fetch(link.url, { cache: "no-store", signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return null;
    return Buffer.from(await response.arrayBuffer());
  } catch {
    return null;
  }
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
