import type { FussballFixture } from "@/lib/fussball/types";

const FUSSBALL_ORIGIN = "https://www.fussball.de";
/** Venues rarely change — cache longer than fixture lists */
const VENUE_REVALIDATE_SECONDS = 24 * 60 * 60;

const FETCH_HEADERS = {
  Accept: "text/html,application/xhtml+xml",
  "User-Agent": "FC-Arminia-Tegel-Website/1.0",
};

function decodeHtml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(parseInt(num, 10)))
    .trim();
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
}

export function parseMatchVenueHtml(html: string): Pick<FussballFixture, "venue" | "mapsUrl"> {
  const match =
    html.match(
      /<a\s+href="([^"]+)"[^>]*class="location"[^>]*>([\s\S]*?)<\/a>/i
    ) ??
    html.match(
      /<a[^>]*class="location"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
    );

  if (!match) return {};

  const mapsUrl = decodeHtml(match[1]);
  const venue = stripTags(match[2]);

  if (!venue) return {};
  return { venue, mapsUrl: mapsUrl || undefined };
}

async function fetchMatchVenue(matchUrl: string): Promise<Pick<FussballFixture, "venue" | "mapsUrl">> {
  try {
    const url = matchUrl.startsWith("http") ? matchUrl : `${FUSSBALL_ORIGIN}${matchUrl}`;
    const res = await fetch(url, {
      headers: FETCH_HEADERS,
      next: { revalidate: VENUE_REVALIDATE_SECONDS },
    });
    if (!res.ok) return {};
    const html = await res.text();
    return parseMatchVenueHtml(html);
  } catch {
    return {};
  }
}

export async function enrichFixturesWithVenues(
  fixtures: FussballFixture[]
): Promise<FussballFixture[]> {
  const withMatchUrl = fixtures.filter((f) => f.matchUrl);
  if (withMatchUrl.length === 0) return fixtures;

  const uniqueUrls = [...new Set(withMatchUrl.map((f) => f.matchUrl!))];
  const venueByUrl = new Map<string, Pick<FussballFixture, "venue" | "mapsUrl">>();

  await Promise.all(
    uniqueUrls.map(async (url) => {
      venueByUrl.set(url, await fetchMatchVenue(url));
    })
  );

  return fixtures.map((fixture) => {
    if (!fixture.matchUrl) return fixture;
    const venue = venueByUrl.get(fixture.matchUrl);
    if (!venue?.venue) return fixture;
    return { ...fixture, ...venue };
  });
}
