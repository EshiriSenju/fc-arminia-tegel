import { readFile, readdir, stat } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import type { AdmissionApplication } from "@/lib/admissions/types";

function dataRoot(): string {
  return path.join(process.cwd(), ADMISSIONS_DATA_DIR);
}

export async function getApplicationByNumber(
  number: string
): Promise<AdmissionApplication | null> {
  try {
    const entries = await readdir(dataRoot());
    for (const entry of entries) {
      const filePath = path.join(dataRoot(), entry, "application.json");
      try {
        const s = await stat(filePath);
        if (!s.isFile()) continue;
        const raw = await readFile(filePath, "utf-8");
        const app = JSON.parse(raw) as AdmissionApplication;
        if (app.applicationNumber === number) return app;
      } catch {
        continue;
      }
    }
  } catch {
    return null;
  }
  return null;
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
  const app = await getApplicationByNumber(number);
  if (!app || !app.confirmationToken || app.confirmationToken !== token) return null;
  if (!isSubmittedApplication(app)) return null;
  return app;
}

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
