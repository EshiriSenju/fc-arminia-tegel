import { NextResponse } from "next/server";
import path from "path";
import {
  getDraftSecretFromCookie,
  guardAdmissionsLocalMode,
} from "@/lib/admissions/api-utils";
import {
  ADMISSIONS_ALLOWED_MIME_TYPES,
  ADMISSIONS_MAX_UPLOAD_BYTES,
} from "@/lib/admissions/config";
import { saveDocument } from "@/lib/admissions/store";
import type { DocumentType } from "@/lib/admissions/types";

const VALID_TYPES: DocumentType[] = [
  "passfoto",
  "geburtsurkunde",
  "ausweiskopie",
  "meldebescheinigung",
  "passkopie",
  "kuendigungsbestaetigung",
];

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const formData = await request.formData();
    const id = formData.get("id") as string;
    const type = formData.get("type") as DocumentType;
    const file = formData.get("file") as File | null;

    if (!id || !type || !file) {
      return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
    }

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json({ error: "Ungültiger Dokumenttyp." }, { status: 400 });
    }

    if (file.size > ADMISSIONS_MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Datei ist zu groß (max. 5 MB)." },
        { status: 400 }
      );
    }

    if (
      !ADMISSIONS_ALLOWED_MIME_TYPES.includes(
        file.type as (typeof ADMISSIONS_ALLOWED_MIME_TYPES)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Dateityp nicht erlaubt (PDF, JPEG, PNG)." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const allowedExt = [".pdf", ".jpg", ".jpeg", ".png"];
    if (!allowedExt.includes(ext)) {
      return NextResponse.json({ error: "Dateiendung nicht erlaubt." }, { status: 400 });
    }

    const draftSecret = await getDraftSecretFromCookie(id);
    if (!draftSecret) {
      return NextResponse.json({ error: "Nicht autorisiert." }, { status: 403 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const updated = await saveDocument(
      id,
      draftSecret,
      type,
      file.name,
      file.type,
      buffer
    );

    if (!updated) {
      return NextResponse.json({ error: "Antrag nicht gefunden." }, { status: 404 });
    }

    const doc = updated.documents.find((d) => d.type === type);
    return NextResponse.json({ document: doc });
  } catch {
    return NextResponse.json({ error: "Upload fehlgeschlagen." }, { status: 500 });
  }
}
