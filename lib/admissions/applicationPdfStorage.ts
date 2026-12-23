import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import { readConfirmationPdf } from "@/lib/admissions/confirmationAccess";
import type { AdmissionApplication } from "@/lib/admissions/types";

function dataRoot(): string {
  return path.join(process.cwd(), ADMISSIONS_DATA_DIR);
}

export function applicationPdfPath(id: string): string {
  return path.join(dataRoot(), id, "antrag.pdf");
}

export async function readApplicationPdf(id: string): Promise<Buffer | null> {
  try {
    return await readFile(applicationPdfPath(id));
  } catch {
    return null;
  }
}

export async function readStoredApplicationPdf(app: AdmissionApplication): Promise<Buffer | null> {
  const remote = await readConfirmationPdf(app);
  if (remote) return remote;
  return readApplicationPdf(app.id);
}

export async function writeApplicationPdf(id: string, bytes: Uint8Array): Promise<void> {
  try {
    const filePath = applicationPdfPath(id);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, bytes);
  } catch {
    // The archived PDF is stored in Supabase. A local copy is optional.
  }
}
