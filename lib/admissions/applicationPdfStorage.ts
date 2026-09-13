import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";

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

export async function writeApplicationPdf(id: string, bytes: Uint8Array): Promise<void> {
  const filePath = applicationPdfPath(id);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, bytes);
}
