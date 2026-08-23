import type { FussballFixture, FussballTableRow } from "@/lib/fussball/types";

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

function clubNameFromCell(cellHtml: string): string {
  const match = cellHtml.match(/<div class="club-name">\s*([\s\S]*?)\s*<\/div>/);
  return match ? stripTags(match[1]) : stripTags(cellHtml);
}

function parseScore(scoreHtml: string): {
  home: string;
  away: string;
  obfuscationKey?: string;
  obfuscatedHome?: string;
  obfuscatedAway?: string;
} {
  const obfuscationKey = scoreHtml.match(/data-obfuscation="([^"]+)"/)?.[1];
  const leftRaw = scoreHtml.match(/score-left[^>]*>([\s\S]*?)<\/span/i)?.[1] ?? "";
  const rightRaw = scoreHtml.match(/score-right[^>]*>([\s\S]*?)<\/span/i)?.[1] ?? "";
  const stripInnerTags = (value: string) => value.replace(/<[^>]+>/g, "");
  const left = stripInnerTags(leftRaw).trim();
  const right = stripInnerTags(rightRaw).trim();

  const obfuscatedHome = left ? decodeHtml(left) : undefined;
  const obfuscatedAway = right ? decodeHtml(right) : undefined;

  if (/^\d+$/.test(left) && /^\d+$/.test(right)) {
    return { home: left, away: right };
  }

  return {
    home: "",
    away: "",
    obfuscationKey,
    obfuscatedHome,
    obfuscatedAway,
  };
}

function parseMatchLink(row: string): { matchId?: string; matchUrl?: string } {
  const href =
    row.match(/href="(https:\/\/www\.fussball\.de\/spiel\/[^"]+)"/i)?.[1] ??
    row.match(/href="(\/spiel\/[^"]+)"/i)?.[1];
  if (!href) return {};

  const cleanHref = href.split("#")[0]?.split("?")[0] ?? href;
  const matchId = cleanHref.match(/-\/spiel\/([A-Z0-9]+)$/i)?.[1];
  const matchUrl = cleanHref.startsWith("http")
    ? cleanHref
    : `https://www.fussball.de${cleanHref}`;

  return { matchId, matchUrl };
}

/** Parse FUSSBALL.DE ajax fixture HTML (next / prev games). */
export function parseFixturesHtml(html: string): FussballFixture[] {
  const fixtures: FussballFixture[] = [];
  const tbodyMatch = html.match(/<tbody>([\s\S]*?)<\/tbody>/);
  if (!tbodyMatch) return fixtures;

  const rows = tbodyMatch[1].split(/<tr\b/i).slice(1);
  let currentDate = "";
  let currentTime = "";
  let currentCompetition = "";

  for (const rowChunk of rows) {
    const row = `<tr${rowChunk}`;

    const headline = row.match(/<tr class="row-headline[^"]*"[^>]*>\s*<td[^>]*>([^<]+)</);
    if (headline) {
      const parts = stripTags(headline[1]).split("|").map((p) => p.trim());
      const dateTime = parts[0] ?? "";
      currentCompetition = parts[1] ?? currentCompetition;
      const timeMatch = dateTime.match(/(\d{1,2}:\d{2})\s*Uhr?/i);
      currentTime = timeMatch?.[1] ?? currentTime;
      currentDate = dateTime.replace(/\s*-\s*\d{1,2}:\d{2}(\s*Uhr)?/i, "").trim();
      continue;
    }

    if (row.includes('class="column-date"')) {
      const dateCell = row.match(/<td class="column-date"[^>]*>([\s\S]*?)<\/td>/);
      const compCell = row.match(/<td colspan="3" class="column-team"[^>]*>([\s\S]*?)<\/td>/);
      if (dateCell) {
        const raw = stripTags(dateCell[1]);
        const timeMatch = raw.match(/(\d{1,2}:\d{2})/);
        currentTime = timeMatch?.[1] ?? currentTime;
        currentDate = raw.replace(/\|.*$/, "").trim();
      }
      if (compCell) currentCompetition = stripTags(compCell[1]);
      continue;
    }

    const homeCell = row.match(/<td class="column-club">\s*([\s\S]*?)\s*<\/td>\s*<td class="column-colon">/);
    const awayCell = row.match(
      /<td class="column-colon">:<\/td>\s*<td class="column-club[^"]*">\s*([\s\S]*?)\s*<\/td>\s*<td class="column-score">/
    );
    const scoreCell = row.match(/<td class="column-score">\s*([\s\S]*?)\s*<\/td>/);

    if (!homeCell || !awayCell) continue;

    const homeTeam = clubNameFromCell(homeCell[1]);
    const awayTeam = clubNameFromCell(awayCell[1]);
    const score = scoreCell ? parseScore(scoreCell[1]) : { home: "", away: "" };

    if (!homeTeam || !awayTeam) continue;

    const { matchId, matchUrl } = parseMatchLink(row);

    fixtures.push({
      homeTeam,
      awayTeam,
      homeScore: score.home,
      awayScore: score.away,
      time: currentTime,
      date: currentDate,
      competition: currentCompetition,
      status: score.home && score.away ? "beendet" : "angesetzt",
      matchId,
      matchUrl,
      obfuscationKey: score.obfuscationKey,
      obfuscatedHomeScore: score.obfuscatedHome,
      obfuscatedAwayScore: score.obfuscatedAway,
    });
  }

  return fixtures;
}

/** Parse FUSSBALL.DE ajax league table HTML. */
export function parseTableHtml(html: string): FussballTableRow[] {
  const rows: FussballTableRow[] = [];
  const tbodyMatch = html.match(/<tbody>([\s\S]*?)<\/tbody>/);
  if (!tbodyMatch) return rows;

  const trMatches = tbodyMatch[1].matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi);

  for (const [, attrs, inner] of trMatches) {
    const rankMatch = inner.match(/<td class="column-rank">\s*(\d+)\.\s*<\/td>/);
    const nameMatch = inner.match(/<div class="club-name">\s*([\s\S]*?)\s*<\/div>/);
    if (!rankMatch || !nameMatch) continue;

    const cells = [...inner.matchAll(/<td(?:\s[^>]*)?>([\s\S]*?)<\/td>/gi)]
      .map((m) => stripTags(m[1]))
      .filter((text) => text.length > 0);

    // [icon, rank, name, sp, g, u, v, torv, diff, pkt] — filter icon/rank/name
    const stats = cells.filter(
      (c) => !c.endsWith(".") && !cells[2]?.includes(c) || c.includes(":")
    );

    // Reliable: numeric tds after club cell
    const numericCells = [...inner.matchAll(/<td(?:\s[^>]*)?>([\s\S]*?)<\/td>/gi)]
      .map((m) => stripTags(m[1]))
      .slice(3); // skip icon, rank, club

    if (numericCells.length < 7) continue;

    const [games, won, draw, lost, goal, goalDiff, points] = numericCells;

    rows.push({
      place: Number(rankMatch[1]),
      team: stripTags(nameMatch[1]),
      games: Number(games) || 0,
      won: Number(won) || 0,
      draw: Number(draw) || 0,
      lost: Number(lost) || 0,
      goal: goal ?? "0 : 0",
      goalDifference: Number(goalDiff) || 0,
      points: Number(points.replace(",", ".")) || 0,
      isPromotion: attrs.includes("row-promotion"),
      isRelegation: attrs.includes("row-relegation"),
    });
  }

  return rows;
}
