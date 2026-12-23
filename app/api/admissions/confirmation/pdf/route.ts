import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { applicationPdfFilename } from "@/lib/admissions/applicationPdfFilename";
import { readStoredApplicationPdf } from "@/lib/admissions/applicationPdfStorage";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";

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

  const pdf = await readStoredApplicationPdf(app);
  if (!pdf) {
    return NextResponse.json(
      {
        error:
          "PDF wird noch erstellt. Bitte warten Sie einen Moment und laden Sie erneut herunter.",
      },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${applicationPdfFilename(app)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
