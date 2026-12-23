const FUNCTIONS_URL =
  process.env.ADMISSIONS_FUNCTIONS_URL ||
  (process.env.SUPABASE_URL ? `${process.env.SUPABASE_URL.replace(/\/$/, "")}/functions/v1` : "");

export function admissionsBackend(): "supabase" | "local_queue" {
  return process.env.ADMISSIONS_BACKEND === "local_queue" ? "local_queue" : "supabase";
}

export function supabaseConfigured(): boolean {
  return Boolean(FUNCTIONS_URL && process.env.ADMISSIONS_SUBMIT_SECRET);
}

export class SupabaseUnavailableError extends Error {
  constructor(message = "Die Antragsdatenbank ist derzeit nicht erreichbar.") {
    super(message);
    this.name = "SupabaseUnavailableError";
  }
}

export async function callAdmissionsFunction(
  name: string,
  body: Record<string, unknown>,
  secret = process.env.ADMISSIONS_SUBMIT_SECRET || ""
): Promise<Record<string, unknown>> {
  if (!FUNCTIONS_URL || !secret) {
    throw new SupabaseUnavailableError("Die Antragsdatenbank ist nicht konfiguriert.");
  }
  try {
    const response = await fetch(`${FUNCTIONS_URL}/${name}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "x-admissions-secret": secret,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45_000),
    });
    const text = await response.text();
    const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    if (!response.ok) {
      const error = new SupabaseUnavailableError(
        typeof data.error === "string" ? data.error : "Die Antragsdatenbank ist derzeit nicht erreichbar."
      );
      (error as SupabaseUnavailableError & { status?: number }).status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error instanceof SupabaseUnavailableError) throw error;
    throw new SupabaseUnavailableError();
  }
}

export async function uploadToSignedUrl(
  signedUrl: string,
  bytes: Buffer,
  mimeType: string
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(signedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new SupabaseUnavailableError("Eine Datei konnte nicht gespeichert werden.");
  }
  if (!response.ok) {
    throw new SupabaseUnavailableError("Eine Datei konnte nicht gespeichert werden.");
  }
}

export async function pingAdmissionsHealth(): Promise<{ ok: boolean; checkedAt?: string }> {
  if (!FUNCTIONS_URL) return { ok: false };
  try {
    const response = await fetch(`${FUNCTIONS_URL}/admissions-health`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(15_000),
    });
    const data = (await response.json()) as { ok?: boolean; checkedAt?: string };
    return { ok: Boolean(data.ok), checkedAt: data.checkedAt };
  } catch {
    return { ok: false };
  }
}
