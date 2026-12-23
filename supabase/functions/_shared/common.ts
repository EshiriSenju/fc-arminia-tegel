import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "null",
  "Access-Control-Allow-Headers": "authorization, content-type, x-admissions-secret, x-idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export function adminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !key) {
    throw new Error("missing_service_config");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function requireSecret(request: Request, envName: string): Response | null {
  const expected = Deno.env.get(envName) ?? "";
  const provided = request.headers.get("x-admissions-secret") ?? "";
  if (!expected || !provided || expected.length !== provided.length) {
    return json({ error: "unauthorized" }, 401);
  }
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(provided);
  if (a.length !== b.length) return json({ error: "unauthorized" }, 401);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return json({ error: "unauthorized" }, 401);
  return null;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function randomToken(bytes = 24): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return Array.from(buffer).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function detectMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return "application/pdf";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  ) {
    return "image/png";
  }
  return null;
}

export const SECRET_FIELDS = ["draftSecret", "reviewToken", "confirmationToken"] as const;

export function stripSecrets(payload: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...payload };
  for (const field of SECRET_FIELDS) delete copy[field];
  return copy;
}

/** Calendar age, identical to the website rule (a fixed day count is wrong on some 18th birthdays). */
export function ageOn(birthday: string, now = new Date()): number {
  const match = birthday.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return 0;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(now).split("-").map(Number);
  let age = today[0] - year;
  if (today[1] < month || (today[1] === month && today[2] < day)) age--;
  return age;
}

/** Database errors must never look like an empty result. */
export function must<T>(result: { data: T; error: unknown }): T {
  if (result.error) throw new Error("database_error");
  return result.data;
}

export const BUCKET = "admission-documents";

/** Removes every private object of one application, including uploads that were never registered. */
export async function purgeObjects(supabase: SupabaseClient, applicationId: string): Promise<boolean> {
  for (;;) {
    const listed = await supabase.storage.from(BUCKET).list(applicationId, { limit: 100 });
    if (listed.error) return false;
    if (!listed.data?.length) return true;
    const removed = await supabase.storage.from(BUCKET).remove(listed.data.map((o) => `${applicationId}/${o.name}`));
    if (removed.error || !removed.data?.length) return false;
  }
}

export async function sha256Bytes(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
