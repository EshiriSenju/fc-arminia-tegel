import { NextResponse } from "next/server";
import { syncAdmidioAnnouncements } from "@/lib/admidio/announcements";

export async function GET() {
  const result = await syncAdmidioAnnouncements();
  return NextResponse.json({
    ok: result.ok,
    count: result.posts.length,
    error: result.error ?? null,
    titles: result.posts.map((post) => post.title),
  });
}
