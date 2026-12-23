import { NextResponse } from "next/server";
import { pingAdmissionsHealth } from "@/lib/admissions/supabaseBackend";

let lastCheck = 0;
let lastResult: { ok: boolean; checkedAt?: string } = { ok: false };

export async function GET() {
  const now = Date.now();
  if (now - lastCheck < 5 * 60 * 1000) {
    return NextResponse.json(
      { ok: lastResult.ok, cached: true },
      { status: lastResult.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  lastCheck = now;
  lastResult = await pingAdmissionsHealth();
  return NextResponse.json(
    { ok: lastResult.ok },
    { status: lastResult.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
