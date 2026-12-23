import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMISSIONS_DRAFT_COOKIE, ADMISSIONS_LOCAL_MODE } from "@/lib/admissions/config";
import { supabaseConfigured } from "@/lib/admissions/supabaseBackend";

export function admissionsDisabledResponse(): NextResponse {
  return NextResponse.json(
    { error: "Spieleraufnahme ist derzeit nicht verfügbar." },
    { status: 503 }
  );
}

export function guardAdmissionsLocalMode(): NextResponse | null {
  if (ADMISSIONS_LOCAL_MODE || supabaseConfigured()) {
    return null;
  }
  return admissionsDisabledResponse();
}

export async function getDraftSecretFromCookie(
  applicationId: string
): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMISSIONS_DRAFT_COOKIE)?.value;
  if (!raw) return null;
  try {
    const map = JSON.parse(raw) as Record<string, string>;
    return map[applicationId] ?? null;
  } catch {
    return null;
  }
}

export function setDraftSecretCookie(
  response: NextResponse,
  applicationId: string,
  draftSecret: string
): void {
  const existing = response.cookies.get(ADMISSIONS_DRAFT_COOKIE)?.value;
  let map: Record<string, string> = {};
  if (existing) {
    try {
      map = JSON.parse(existing);
    } catch {
      map = {};
    }
  }
  map[applicationId] = draftSecret;
  response.cookies.set(ADMISSIONS_DRAFT_COOKIE, JSON.stringify(map), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function zodErrorsToRecord(
  issues: { path: (string | number)[]; message: string }[]
): Record<string, string> {
  const errors: Record<string, string> = {};
  issues.forEach((issue) => {
    errors[issue.path.join(".")] = issue.message;
  });
  return errors;
}
