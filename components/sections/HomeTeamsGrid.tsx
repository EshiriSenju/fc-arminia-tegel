import Link from "next/link";
import { ClubImage } from "@/components/ui/ClubImage";
import { assets } from "@/lib/assets";
import { getTeamProfile } from "@/lib/data/teamProfiles";
import { getTeamShortLabel, TEAM_AGE_GROUPS } from "@/lib/data/teams";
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
      className="group flex items-center justify-between gap-3 rounded-sm px-3 py-2.5 -mx-1 transition-colors hover:bg-white/[0.06]"
    >
      <div className="min-w-0">
        <p className="font-display text-sm font-bold uppercase text-white group-hover:text-club-blue transition-colors">
          {label}
        </p>
        {profile?.tagline && (
          <p className="mt-0.5 text-xs text-white/55 line-clamp-1">{profile.tagline}</p>
        )}
      </div>
      <span
        className="shrink-0 text-white/35 group-hover:text-club-blue group-hover:translate-x-0.5 transition-all text-sm"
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
    <article className="group flex flex-col overflow-hidden rounded-sm border border-white/10 bg-white/[0.03] shadow-[0_20px_50px_-28px_rgba(0,0,0,0.55)]">
      <div className="relative aspect-[2.2/1] overflow-hidden">
        <ClubImage
          src={banner}
          alt=""
          fill
          className="object-cover object-center scale-105 transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/20"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-label text-club-blue">{group.ages}</p>
          <h3 className="font-display text-xl font-bold uppercase text-white">{group.label}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3 pt-2">
        <ul className="divide-y divide-white/8">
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
