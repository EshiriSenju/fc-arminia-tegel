import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const REVIEW_COOKIE = "admission_review_session";
export const REVIEW_CSRF_COOKIE = "admission_review_csrf";

function reviewSecret(): string {
  return process.env.ADMISSIONS_REVIEW_SECRET || process.env.ARMINIA_QUEUE_TOKEN || "";
}

export function reviewPasswordConfigured(): boolean {
  return Boolean(process.env.ADMISSIONS_REVIEW_PASSWORD && reviewSecret());
}

export function expectedReviewUser(): string {
  return process.env.ADMISSIONS_REVIEW_USER || "aufnahme-admin";
}

export function createReviewSession(username: string): string {
  const issued = Date.now().toString();
  const payload = `${username}.${issued}`;
  const signature = createHmac("sha256", reviewSecret()).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function verifyReviewSession(token?: string | null): string | null {
  if (!token || !reviewSecret()) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [username, issued, signature] = parts;
  const payload = `${username}.${issued}`;
  const expected = createHmac("sha256", reviewSecret()).update(payload).digest("hex");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  if (Date.now() - Number(issued) > 12 * 60 * 60 * 1000) return null;
  if (username !== expectedReviewUser()) return null;
  return username;
}

export async function currentReviewUser(): Promise<string | null> {
  const store = await cookies();
  return verifyReviewSession(store.get(REVIEW_COOKIE)?.value);
}

export function passwordMatches(username: string, password: string): boolean {
  const expectedPassword = process.env.ADMISSIONS_REVIEW_PASSWORD || "";
  if (!expectedPassword) return false;
  const userOk = username === expectedReviewUser();
  const left = Buffer.from(password);
  const right = Buffer.from(expectedPassword);
  if (left.length !== right.length) return false;
  return userOk && timingSafeEqual(left, right);
}

export function createCsrfToken(): string {
  return createHmac("sha256", reviewSecret()).update(`csrf.${Date.now()}.${Math.random()}`).digest("hex");
}

export async function csrfMatches(token?: string | null): Promise<boolean> {
  const store = await cookies();
  const expected = store.get(REVIEW_CSRF_COOKIE)?.value;
  if (!token || !expected) return false;
  const left = Buffer.from(token);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
