import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { getApplicationForConfirmationAccess } from "@/lib/admissions/confirmationAccess";
import { confirmationQrPng } from "@/lib/admissions/confirmationQr";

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


  try {
    const png = await confirmationQrPng(app);

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="QR-${app.applicationNumber ?? number}.png"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[confirmation/qr]", err instanceof Error ? err.name : "error");
    return NextResponse.json({ error: "QR-Code konnte nicht erstellt werden." }, { status: 500 });
  }
}
