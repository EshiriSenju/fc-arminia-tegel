import Link from "next/link";
import { ClubImage } from "@/components/ui/ClubImage";
import { assets } from "@/lib/assets";
import { getTeamProfile, getTeamShortLabel, TEAM_AGE_GROUPS } from "@/lib/content";
import type { Team } from "@/lib/types";

const GROUP_BANNERS: Record<string, string> = {
  g: assets.teamBannerGJugend,
  f: assets.teamBannerFJugend,
  e: assets.teamBannerEJugend,
  d: assets.teamBannerDJugend,
};

function TeamRow({ team }: { team: Team }) {
  const profile = getTeamProfile(team.slug);
  const label = getTeamShortLabel(team.slug);

  return (
    <Link
      href={`/mannschaften/${team.slug}`}
      className="group/row flex min-h-12 items-center justify-between gap-3 rounded-sm px-3 py-2.5 -mx-1 transition-colors hover:bg-white/[0.08]"
    >
      <div className="min-w-0">
        <p className="font-display text-base font-bold uppercase tracking-wide text-white transition-colors">
          {label}
        </p>
        {profile?.tagline && (
          <p className="mt-0.5 text-sm text-white/70 line-clamp-1">{profile.tagline}</p>
        )}
      </div>
      <span
        className="shrink-0 text-sky group-hover/row:translate-x-0.5 transition-transform"
        aria-hidden="true"
      >
        →
      </span>
    </Link>
  );
}

function AgeGroupCard({ group, teams }: { group: (typeof TEAM_AGE_GROUPS)[number]; teams: Team[] }) {
  const groupTeams = group.slugs
    .map((slug) => teams.find((t) => t.slug === slug))
    .filter((t): t is Team => Boolean(t));

  if (groupTeams.length === 0) return null;

  const banner = GROUP_BANNERS[group.id];

  return (
    <article className="flex flex-col overflow-hidden rounded-sm border border-white/15 bg-surface">
      <div className="relative aspect-[2.39/1] overflow-hidden">
        <ClubImage
          src={banner}
          alt=""
          fill
          className="object-cover object-center"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
      </div>
      <div className="border-b border-white/15 px-5 pb-3 pt-4">
        <p className="text-label text-sky">{group.ages}</p>
        <h3 className="mt-0.5 font-display text-2xl font-bold uppercase text-white">{group.label}</h3>
      </div>

      <div className="flex flex-1 flex-col p-3 pt-2">
        <ul className="divide-y divide-white/10">
          {groupTeams.map((team) => (
            <li key={team._id}>
              <TeamRow team={team} />
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function HomeTeamsGrid({ teams }: { teams: Team[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {TEAM_AGE_GROUPS.map((group) => (
        <AgeGroupCard key={group.id} group={group} teams={teams} />
      ))}
    </div>
  );
}
