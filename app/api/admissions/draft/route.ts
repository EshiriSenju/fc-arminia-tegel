import { NextResponse } from "next/server";
import {
  getDraftSecretFromCookie,
  guardAdmissionsLocalMode,
  setDraftSecretCookie,
} from "@/lib/admissions/api-utils";
import { createDraft, updateDraft } from "@/lib/admissions/store";
import type { DraftPatchPayload } from "@/lib/admissions/types";

export async function POST() {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  const { application, draftSecret } = await createDraft();
  const response = NextResponse.json({
    id: application.id,
    reviewToken: application.reviewToken,
  });
  setDraftSecretCookie(response, application.id, draftSecret);
  return response;
}

export async function PATCH(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const { id, ...patch } = body as { id: string } & DraftPatchPayload;

    if (!id) {
      return NextResponse.json({ error: "Antrags-ID fehlt." }, { status: 400 });
    }

    const draftSecret = await getDraftSecretFromCookie(id);
    if (!draftSecret) {
      return NextResponse.json({ error: "Nicht autorisiert." }, { status: 403 });
    }

    const updated = await updateDraft(id, draftSecret, patch);
    if (!updated) {
      return NextResponse.json({ error: "Antrag nicht gefunden." }, { status: 404 });
    }

    if (updated === "submitted") {
      return NextResponse.json({ submitted: true }, { status: 409 });
    }

    const { draftSecret: _, ...safe } = updated;
    return NextResponse.json(safe);
  } catch {
    return NextResponse.json({ error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
