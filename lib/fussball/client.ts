import { parseFixturesHtml, parseTableHtml } from "@/lib/fussball/parseHtml";
import { enrichFixturesWithVenues } from "@/lib/fussball/matchVenue";
import { decodeFixtureScores } from "@/lib/fussball/decodeScores";
import {
  dedupeFixtures,
  isFixtureInSeason,
  isFixturePast,
  sortFixturesChronologically,
} from "@/lib/fussball/fixtureDates";
import { CURRENT_SEASON_RANGE } from "@/lib/fussball/season";
import type { FussballFixture, FussballTeamData } from "@/lib/fussball/types";

const FUSSBALL_ORIGIN = "https://www.fussball.de";
const REVALIDATE_SECONDS = 30 * 60;
const MATCHPLAN_PAGE_SIZE = 100;
const MATCHPLAN_MAX_PAGES = 5;

const FETCH_HEADERS = {
  Accept: "text/html,application/xhtml+xml",
  "User-Agent": "FC-Arminia-Tegel-Website/1.0",
};

async function fetchFussballAjax(path: string): Promise<string | null> {
  try {
    const res = await fetch(`${FUSSBALL_ORIGIN}${path}`, {
      headers: FETCH_HEADERS,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function fetchMatchplanPage(
  teamId: string,
  offset: number
): Promise<string | null> {
  const { from, to } = CURRENT_SEASON_RANGE;
  const path =
    `/ajax.team.matchplan/-/datum-von/${from}/datum-bis/${to}` +
    `/max/${MATCHPLAN_PAGE_SIZE}/offset/${offset}` +
    `/wettkampftyp/-1/show-venues/false/mime-type/JSON/mode/PAGE` +
    `/prev-season-allowed/false/show-filter/false/team-id/${teamId}`;

  try {
    const res = await fetch(`${FUSSBALL_ORIGIN}${path}`, {
      headers: { ...FETCH_HEADERS, Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { html?: string };
    return json.html ?? null;
  } catch {
    return null;
  }
}

async function fetchSeasonFixtures(teamId: string): Promise<FussballFixture[]> {
  const batches: FussballFixture[] = [];

  for (let page = 0; page < MATCHPLAN_MAX_PAGES; page++) {
    const html = await fetchMatchplanPage(teamId, page * MATCHPLAN_PAGE_SIZE);
    if (!html) break;

    const batch = parseFixturesHtml(html);
    if (batch.length === 0) break;

    batches.push(...batch);
    if (batch.length < MATCHPLAN_PAGE_SIZE) break;
  }

  if (batches.length > 0) {
    return sortFixturesChronologically(
      dedupeFixtures(
        batches.filter((f) =>
          isFixtureInSeason(f, CURRENT_SEASON_RANGE.from, CURRENT_SEASON_RANGE.to)
        )
      )
    );
  }

  // Fallback: merge prev + next feeds if matchplan is empty
  const [nextHtml, prevHtml] = await Promise.all([
    fetchFussballAjax(`/ajax.team.next.games/-/team-id/${teamId}`),
    fetchFussballAjax(`/ajax.team.prev.games/-/team-id/${teamId}`),
  ]);

  const merged = dedupeFixtures([
    ...(prevHtml ? parseFixturesHtml(prevHtml) : []),
    ...(nextHtml ? parseFixturesHtml(nextHtml) : []),
  ]).filter((f) =>
    isFixtureInSeason(f, CURRENT_SEASON_RANGE.from, CURRENT_SEASON_RANGE.to)
  );

  return sortFixturesChronologically(merged);
}

export async function getFussballTeamData(
  teamId: string,
  options?: { decodeScores?: boolean }
): Promise<FussballTeamData | null> {
  const [fixturesRaw, tableHtml] = await Promise.all([
    fetchSeasonFixtures(teamId),
    fetchFussballAjax(`/ajax.team.table/-/team-id/${teamId}`),
  ]);

  let fixtures = fixturesRaw;

  if (options?.decodeScores) {
    const pastFixtures = fixtures.filter((f) => isFixturePast(f));

    const decodedPast = pastFixtures.length
      ? await decodeFixtureScores(pastFixtures)
      : [];

    const decodedByKey = new Map(
      decodedPast.map((f) => [
        f.matchId ?? `${f.date}|${f.time}|${f.homeTeam}|${f.awayTeam}`,
        f,
      ])
    );

    fixtures = fixtures.map((f) => {
      const key = f.matchId ?? `${f.date}|${f.time}|${f.homeTeam}|${f.awayTeam}`;
      return decodedByKey.get(key) ?? f;
    });

    fixtures = sortFixturesChronologically(fixtures);
  }

  fixtures = await enrichFixturesWithVenues(fixtures);
  const table = tableHtml ? parseTableHtml(tableHtml) : [];

  if (fixtures.length === 0 && table.length === 0) {
    return null;
  }

  return { fixtures, table };
}
