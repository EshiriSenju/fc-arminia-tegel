import type { FussballFixture } from "@/lib/fussball/types";
import { isFixturePast } from "@/lib/fussball/fixtureDates";
import { fixtureHasResult } from "@/lib/fussball/decodeScores";
import { CURRENT_SEASON_LABEL } from "@/lib/fussball/season";

function FixtureRow({
  fixture,
  showScores,
}: {
  fixture: FussballFixture;
  showScores: boolean;
}) {
  const isPast = isFixturePast(fixture);
  const hasScore = fixtureHasResult(fixture);
  const showResult = showScores && isPast && hasScore;

  return (
    <li className="group relative flex flex-col gap-3 border-b border-white/8 p-4 md:p-5 last:border-b-0 hover:bg-white/[0.03] transition-colors sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <div className="shrink-0 rounded-sm bg-club-blue/15 border border-club-blue/30 px-3 py-2 text-center min-w-[92px]">
          <p className="font-display text-sm uppercase tracking-wide text-sky font-semibold">
            {fixture.date}
          </p>
          <p className="font-display text-sm font-bold text-white tabular-nums">{fixture.time}</p>
        </div>
        <div className="min-w-0">
          <p className="font-display text-base md:text-lg font-bold uppercase text-white leading-tight">
            {fixture.homeTeam}
            <span className="mx-2 text-sky font-normal">vs</span>
            {fixture.awayTeam}
          </p>
          {fixture.competition && (
            <p className="mt-1 text-sm text-white/75">{fixture.competition}</p>
          )}
          {fixture.venue && (
            <p className="mt-2 text-sm leading-relaxed">
              <span className="text-sky font-semibold uppercase tracking-wide font-display text-sm">
                Spielstätte ·{" "}
              </span>
              {fixture.mapsUrl ? (
                <a
                  href={fixture.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-sky transition-colors underline-offset-2 hover:underline"
                >
                  {fixture.venue}
                </a>
              ) : (
                <span className="text-white/70">{fixture.venue}</span>
              )}
            </p>
          )}
        </div>
      </div>

      {showResult ? (
        <div className="shrink-0 rounded-sm bg-white/10 px-4 py-2 font-display text-xl font-bold text-white tabular-nums">
          {fixture.homeScore}
          <span className="mx-2 text-sky">:</span>
          {fixture.awayScore}
        </div>
      ) : isPast ? (
        <span className="shrink-0 font-display text-sm uppercase tracking-wide text-white/70 font-semibold">
          Beendet
        </span>
      ) : (
        <span className="shrink-0 font-display text-sm uppercase tracking-wide text-sky font-semibold">
          Geplant
        </span>
      )}
    </li>
  );
}

export function TeamFixturesPanel({
  fixtures,
  showScores = false,
  seasonLabel = CURRENT_SEASON_LABEL,
}: {
  fixtures: FussballFixture[];
  showScores?: boolean;
  seasonLabel?: string;
}) {
  return (
    <section className="on-dark relative overflow-hidden rounded-sm border border-white/10 bg-navy">
      <div className="relative border-b border-club-blue/40 bg-surface px-5 py-5 md:px-6">
        <p className="text-label text-sky mb-1">Spielplan</p>
        <h2 className="font-display text-xl md:text-2xl font-bold uppercase text-white">
          Saison {seasonLabel}
        </h2>
        <p className="mt-1 text-sm text-white/75">
          {fixtures.length} {fixtures.length === 1 ? "Spiel" : "Spiele"} · chronologisch
        </p>
        <div className="mt-3 h-1 w-14 bg-light-blue" aria-hidden="true" />
      </div>

      {fixtures.length > 0 ? (
        <ul>
          {fixtures.map((fixture, i) => (
            <FixtureRow
              key={fixture.matchId ?? `${fixture.date}-${fixture.homeTeam}-${i}`}
              fixture={fixture}
              showScores={showScores}
            />
          ))}
        </ul>
      ) : (
        <p className="p-5 md:p-6 text-sm text-white/75 italic">
          Für diese Saison sind noch keine Spiele eingetragen.
        </p>
      )}
    </section>
  );
}
