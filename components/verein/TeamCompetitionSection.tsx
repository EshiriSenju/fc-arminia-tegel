import Link from "next/link";
import {
  FUSSBALL_CLUB_URL,
  getTeamFussballProfileUrl,
} from "@/lib/data/fussballWidgets";
import { getFussballTeamData } from "@/lib/fussball/client";
import { parseFussballTeamId } from "@/lib/fussball/parseTeamId";
import { teamSupportsMatchScores } from "@/lib/fussball/teamFeatures";
import { TeamFixturesPanel } from "@/components/verein/TeamFixturesPanel";
import { TeamStandingsTable } from "@/components/verein/TeamStandingsTable";

function FussballFallback({
  profileUrl,
  reason,
}: {
  profileUrl: string;
  reason: "no-url" | "no-data";
}) {
  const messages = {
    "no-url":
      "Die FUSSBALL.DE-Mannschaftsseite für dieses Team ist noch nicht hinterlegt.",
    "no-data":
      "Für diese Mannschaft konnten gerade keine Spieldaten von FUSSBALL.DE geladen werden — bitte später erneut versuchen.",
  };

  return (
    <section className="card-light p-6 md:p-8 border-l-4 border-l-club-blue">
      <p className="text-label text-club-blue mb-2">Spielplan & Tabelle</p>
      <h2 className="font-display text-xl font-bold uppercase text-navy mb-3">Live von FUSSBALL.DE</h2>
      <p className="text-sm text-muted leading-relaxed mb-5">{messages[reason]}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-sm bg-club-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy transition-colors"
        >
          Auf FUSSBALL.DE ansehen →
        </Link>
        <Link
          href={FUSSBALL_CLUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-sm border border-line px-4 py-2.5 text-sm font-semibold text-navy hover:border-club-blue hover:text-club-blue transition-colors"
        >
          Vereinsseite →
        </Link>
      </div>
    </section>
  );
}

export async function TeamCompetitionSection({ slug }: { slug: string }) {
  const profileUrl = getTeamFussballProfileUrl(slug) ?? FUSSBALL_CLUB_URL;
  const teamId = parseFussballTeamId(profileUrl);

  if (!getTeamFussballProfileUrl(slug) || !teamId) {
    return (
      <div className="mt-10">
        <FussballFallback profileUrl={profileUrl} reason="no-url" />
      </div>
    );
  }

  const data = await getFussballTeamData(teamId, {
    decodeScores: teamSupportsMatchScores(slug),
  });

  if (!data) {
    return (
      <div className="mt-10">
        <FussballFallback profileUrl={profileUrl} reason="no-data" />
      </div>
    );
  }

  const hasFixtures = data.fixtures.length > 0;
  const hasTable = data.table.length > 0;

  if (!hasFixtures && !hasTable) {
    return (
      <div className="mt-10">
        <FussballFallback profileUrl={profileUrl} reason="no-data" />
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-6">
      {hasFixtures && (
        <TeamFixturesPanel
          fixtures={data.fixtures}
          showScores={teamSupportsMatchScores(slug)}
        />
      )}
      {hasTable && <TeamStandingsTable rows={data.table} />}

      <p className="text-xs text-muted">
        Daten bereitgestellt von{" "}
        <Link
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-club-blue hover:underline"
        >
          FUSSBALL.DE
        </Link>
        . Aktualisierung ca. alle 30 Minuten.
      </p>
    </div>
  );
}
