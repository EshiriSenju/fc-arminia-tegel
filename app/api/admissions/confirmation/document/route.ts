import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { ADMISSIONS_DATA_DIR } from "@/lib/admissions/config";
import {
  getApplicationForConfirmationAccess,
  readConfirmationDocument,
} from "@/lib/admissions/confirmationAccess";
import type { DocumentType } from "@/lib/admissions/types";

const ALLOWED: DocumentType[] = [
  "passfoto",
  "geburtsurkunde",
  "ausweiskopie",
  "meldebescheinigung",
  "passkopie",
  "kuendigungsbestaetigung",
];

export async function GET(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const number = searchParams.get("number")?.trim();
  const token = searchParams.get("token")?.trim();
  const type = searchParams.get("type")?.trim() as DocumentType | undefined;

  if (!number || !token || !type || !ALLOWED.includes(type)) {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  const app = await getApplicationForConfirmationAccess(number, token);
  if (!app) {
    return NextResponse.json({ error: "Antrag nicht gefunden oder Zugang ungültig." }, { status: 404 });
  }

  const meta = app.documents.find((d) => d.type === type);
  if (!meta) {
    return NextResponse.json({ error: "Dokument nicht gefunden." }, { status: 404 });
  }

  const remote = await readConfirmationDocument(app, type);
  if (remote) {
    return new NextResponse(new Uint8Array(remote.bytes), {
      headers: {
        "Content-Type": remote.mimeType || meta.mimeType || "application/octet-stream",
        "Cache-Control": "private, no-store",
      },
    });
  }

  const filePath = path.join(process.cwd(), ADMISSIONS_DATA_DIR, app.id, "documents", meta.filename);
  try {
    const bytes = await readFile(filePath);
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": meta.mimeType || "application/octet-stream",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Datei nicht verfügbar." }, { status: 404 });
  }
}
