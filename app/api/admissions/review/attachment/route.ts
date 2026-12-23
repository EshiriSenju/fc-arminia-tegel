import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "Nicht gefunden." }, { status: 404 });
}
