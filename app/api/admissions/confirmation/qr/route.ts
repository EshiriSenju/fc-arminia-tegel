import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";
import { getApplicationForConfirmationAccess, getSiteUrl } from "@/lib/admissions/confirmationAccess";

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

  const siteUrl = getSiteUrl();
  const payload = [
    "F.C. Arminia Tegel — Spieleraufnahme",
    `Antragsnummer: ${app.applicationNumber ?? number}`,
    `${siteUrl}/spieleraufnahme/bestaetigung?number=${encodeURIComponent(number)}`,
  ].join("\n");

  try {
    const png = await QRCode.toBuffer(payload, {
      errorCorrectionLevel: "M",
      type: "png",
      margin: 2,
      width: 280,
    });

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[confirmation/qr]", err);
    return NextResponse.json({ error: "QR-Code konnte nicht erstellt werden." }, { status: 500 });
  }
}
