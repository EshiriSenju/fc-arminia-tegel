import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import type { AdmissionApplication } from "@/lib/admissions/types";

function sanitizeApplication(app: AdmissionApplication): AdmissionApplication {
  const { draftSecret: _d, reviewToken: _r, confirmationToken: _c, ...rest } = app;
  return rest as AdmissionApplication;
}

export async function GET(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const number = searchParams.get("number")?.trim();
  const token = searchParams.get("token")?.trim();

  if (!number || !token) {
    return NextResponse.json({ error: "Antragsnummer oder Zugangscode fehlt." }, { status: 400 });
  }

  const app = await getApplicationForConfirmationAccess(number, token);
  if (!app) {
    return NextResponse.json({ error: "Antrag nicht gefunden oder Zugang ungültig." }, { status: 404 });
  }

  return NextResponse.json({ application: sanitizeApplication(app) });
}
