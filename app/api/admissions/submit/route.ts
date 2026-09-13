import { NextResponse } from "next/server";
import {
  getDraftSecretFromCookie,
  guardAdmissionsLocalMode,
} from "@/lib/admissions/api-utils";
import { submitApplication } from "@/lib/admissions/store";

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const { id } = body as { id: string };

    if (!id) {
      return NextResponse.json({ error: "Antrags-ID fehlt." }, { status: 400 });
    }

    const draftSecret = await getDraftSecretFromCookie(id);
    if (!draftSecret) {
      return NextResponse.json({ error: "Nicht autorisiert." }, { status: 403 });
    }

    const result = await submitApplication(id, draftSecret);
    if (!result.ok) {
      return NextResponse.json({ errors: result.errors }, { status: 400 });
    }

    return NextResponse.json(result.data);
  } catch {
    return NextResponse.json({ error: "Einreichen fehlgeschlagen." }, { status: 500 });
  }
}
