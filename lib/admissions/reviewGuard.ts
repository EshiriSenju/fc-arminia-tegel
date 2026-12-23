import { NextResponse } from "next/server";
import { csrfMatches, currentReviewUser } from "@/lib/admissions/reviewAuth";

export async function requireReviewUser() {
  const user = await currentReviewUser();
  if (!user) {
    return { user: null, response: NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 }) };
  }
  return { user, response: null };
}

export async function requireReviewMutation(request: Request) {
  const auth = await requireReviewUser();
  if (auth.response) return auth;
  const token = request.headers.get("x-csrf-token") || "";
  if (!(await csrfMatches(token))) {
    return { user: null, response: NextResponse.json({ error: "Ungültiges CSRF-Token." }, { status: 403 }) };
  }
  return auth;
}
