import type { FussballFixture } from "@/lib/fussball/types";

/** Parse German fixture date strings from FUSSBALL.DE (e.g. "Sa, 05.09.26"). */
export function parseFixtureDate(dateStr: string, timeStr?: string): Date | null {
  const match = dateStr.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += 2000;

  const timeMatch = timeStr?.match(/(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : 23;
  const minutes = timeMatch ? Number(timeMatch[2]) : 59;

  const date = new Date(year, month - 1, day, hours, minutes);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Match is past once kickoff + 2h buffer has elapsed. */
export function isFixturePast(fixture: FussballFixture, now = new Date()): boolean {
  const kickoff = parseFixtureDate(fixture.date, fixture.time);
  if (!kickoff) return false;
  return kickoff.getTime() + 2 * 60 * 60 * 1000 < now.getTime();
}

export function fixtureTimestamp(fixture: FussballFixture): number {
  return parseFixtureDate(fixture.date, fixture.time)?.getTime() ?? 0;
}

export function sortFixturesChronologically(fixtures: FussballFixture[]): FussballFixture[] {
  return [...fixtures].sort((a, b) => fixtureTimestamp(a) - fixtureTimestamp(b));
}

export function dedupeFixtures(fixtures: FussballFixture[]): FussballFixture[] {
  const seen = new Set<string>();
  const result: FussballFixture[] = [];

  for (const fixture of fixtures) {
    const key =
      fixture.matchId ??
      `${fixture.date}|${fixture.time}|${fixture.homeTeam}|${fixture.awayTeam}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(fixture);
  }

  return result;
}

export function isFixtureInSeason(
  fixture: FussballFixture,
  seasonFrom: string,
  seasonTo: string
): boolean {
  const kickoff = parseFixtureDate(fixture.date, fixture.time);
  if (!kickoff) return true;

  const from = new Date(seasonFrom);
  from.setHours(0, 0, 0, 0);
  const to = new Date(seasonTo);
  to.setHours(23, 59, 59, 999);

  return kickoff >= from && kickoff <= to;
}
