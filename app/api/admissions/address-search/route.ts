import { NextResponse } from "next/server";
import { guardAdmissionsLocalMode } from "@/lib/admissions/api-utils";

type NominatimResult = {
  display_name: string;
  address?: {
    road?: string;
    pedestrian?: string;
    neighbourhood?: string;
    house_number?: string;
    postcode?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
  };
};

export async function GET(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim() ?? "";

  if (query.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("countrycodes", "de");
    url.searchParams.set("limit", "6");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "FC-Arminia-Tegel/1.0 (digitale Spieleraufnahme)",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) return NextResponse.json({ results: [] });

    const data = (await res.json()) as NominatimResult[];
    const results = data
      .map((item) => {
        const a = item.address ?? {};
        const strasse = a.road ?? a.pedestrian ?? a.neighbourhood ?? "";
        const plz = a.postcode ?? "";
        const ort = a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? "";
        if (!strasse || !plz) return null;
        return {
          label: item.display_name,
          strasse,
          hausnummer: a.house_number ?? "",
          plz,
          ort,
        };
      })
      .filter(Boolean);

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
