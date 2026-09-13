import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { getApplicationByNumber } from "@/lib/admissions/store";

export async function GET(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const number = searchParams.get("number");

  if (!number) {
    return NextResponse.json({ error: "Antragsnummer fehlt." }, { status: 400 });
  }

  const app = await getApplicationByNumber(number);
  if (!app) {
    return NextResponse.json({ error: "Antrag nicht gefunden." }, { status: 404 });
  }

  return NextResponse.json({
    applicationNumber: app.applicationNumber,
    status: app.status,
    submittedAt: app.submittedAt,
    mannschaft: app.mannschaft,
  });
}
