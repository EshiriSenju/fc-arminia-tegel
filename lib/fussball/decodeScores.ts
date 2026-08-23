import type { FussballFixture } from "@/lib/fussball/types";
import { decodeObfuscatedScore, parseMatchScoreFromHtml } from "@/lib/fussball/scoreObfuscation";

const FUSSBALL_ORIGIN = "https://www.fussball.de";

const FETCH_HEADERS = {
  Accept: "text/html,application/xhtml+xml",
  "User-Agent": "FC-Arminia-Tegel-Website/1.0",
};

async function fetchMatchHtml(matchUrl: string): Promise<string | null> {
  try {
    const res = await fetch(matchUrl, {
      headers: FETCH_HEADERS,
      next: { revalidate: 30 * 60 },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function decodeSingleFixture(fixture: FussballFixture): Promise<FussballFixture> {
  if (fixture.homeScore && fixture.awayScore) {
    return { ...fixture, status: "beendet" };
  }

  if (
    fixture.obfuscationKey &&
    fixture.obfuscatedHomeScore &&
    fixture.obfuscatedAwayScore
  ) {
    const [home, away] = await Promise.all([
      decodeObfuscatedScore(fixture.obfuscationKey, fixture.obfuscatedHomeScore),
      decodeObfuscatedScore(fixture.obfuscationKey, fixture.obfuscatedAwayScore),
    ]);

    if (home !== "" && away !== "") {
      return {
        ...fixture,
        homeScore: home,
        awayScore: away,
        status: "beendet",
      };
    }
  }

  if (fixture.matchUrl) {
    const html = await fetchMatchHtml(fixture.matchUrl);
    if (html) {
      const scores = await parseMatchScoreFromHtml(html);
      if (scores.home !== "" && scores.away !== "") {
        return {
          ...fixture,
          homeScore: scores.home,
          awayScore: scores.away,
          status: "beendet",
        };
      }
    }
  }

  return fixture;
}

export async function decodeFixtureScores(
  fixtures: FussballFixture[]
): Promise<FussballFixture[]> {
  return Promise.all(fixtures.map(decodeSingleFixture));
}

export function fixtureHasResult(fixture: FussballFixture): boolean {
  return fixture.homeScore !== "" && fixture.awayScore !== "";
}
