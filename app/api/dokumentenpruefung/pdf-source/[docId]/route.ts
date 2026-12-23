import {
  buildPdfSourceBundle,
  pdfSourceBundleFilename,
} from "@/lib/dokumentenpruefung/pdf/sourceBundle";

type RouteContext = { params: Promise<{ docId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  if (process.env.NODE_ENV === "production") {
    return Response.json({ error: "Nicht gefunden." }, { status: 404 });
  }
  const { docId } = await context.params;

  try {
    const body = await buildPdfSourceBundle(docId);
    const filename = pdfSourceBundleFilename(docId);

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Quellcode konnte nicht erstellt werden.";
    return Response.json({ error: message }, { status: 404 });
  }
}
