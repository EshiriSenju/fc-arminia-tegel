import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Team } from "@/lib/types";
import { sortTeamsByAge } from "@/lib/data/teams";
import { getTeamProfile } from "@/lib/data/teamProfiles";

export function TeamRosterList({ teams }: { teams: Team[] }) {
  const sorted = sortTeamsByAge(teams);

  return (
    <ol className="space-y-3">
      {sorted.map((team, index) => {
        const profile = getTeamProfile(team.slug);
        return (
          <li key={team._id}>
            <Link
              href={`/mannschaften/${team.slug}`}
              className="group card-light flex flex-col gap-3 p-5 md:p-6 sm:flex-row sm:items-center sm:justify-between transition-all hover:border-club-blue/50 hover:shadow-[0_12px_32px_-20px_rgba(30,85,165,0.45)]"
            >
              <div className="flex items-start gap-4 min-w-0">
                <span className="font-display text-2xl font-bold text-club-blue/30 leading-none shrink-0 w-8">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg md:text-xl font-bold uppercase text-navy group-hover:text-club-blue transition-colors">
                    {team.name}
                  </p>
                  {profile?.tagline && (
                    <p className="mt-1 text-sm text-club-blue font-medium">{profile.tagline}</p>
                  )}
                  {profile && (
                    <p className="mt-2 text-sm text-muted line-clamp-2">{profile.vibe}</p>
                  )}
                </div>
              </div>
              <span className="text-label text-club-blue shrink-0 group-hover:translate-x-0.5 transition-transform">
                Team ansehen →
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
