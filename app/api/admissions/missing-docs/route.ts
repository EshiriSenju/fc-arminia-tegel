import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";

const FUNCTIONS_URL =
  process.env.ADMISSIONS_FUNCTIONS_URL ||
  (process.env.SUPABASE_URL ? `${process.env.SUPABASE_URL.replace(/\/$/, "")}/functions/v1` : "");

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;
  if (!FUNCTIONS_URL) {
    return NextResponse.json({ error: "Nachreichung ist derzeit nicht verfügbar." }, { status: 503 });
  }
  try {
    const body = await request.json();
    const response = await fetch(`${FUNCTIONS_URL}/admissions-missing-docs`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "Die Antragsdatenbank ist derzeit nicht erreichbar. Bitte versuchen Sie es später erneut." },
      { status: 503 }
    );
  }
}
