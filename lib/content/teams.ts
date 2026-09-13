import { fallbackTeams } from "@/lib/data/fallback";
import { getTeamProfile, teamProfiles } from "@/lib/data/teamProfiles";
import { getTeamBanner, getTeamCoaches } from "@/lib/data/teamCoaches";
import { getTeamFussballProfileUrl } from "@/lib/data/fussballWidgets";
import { sortTeamsByAge, getTeamShortLabel, TEAM_AGE_GROUPS } from "@/lib/data/teams";
import { fetchSanity } from "@/lib/content/providers/sanity";
import type { Team, TeamDetail, TeamProfile } from "@/lib/types";

export { getTeamShortLabel, TEAM_AGE_GROUPS, sortTeamsByAge };
export { getTeamProfile, teamProfiles };

export async function getTeams(): Promise<Team[]> {
  const data = await fetchSanity<Team[]>(
    `*[_type == "team"] | order(sortOrder asc, name asc){ ..., "slug": slug.current, coaches[]-> }`
  );
  return sortTeamsByAge(data || fallbackTeams);
}

export async function getTeamBySlug(slug: string): Promise<Team | null> {
  const data = await fetchSanity<Team>(
    `*[_type == "team" && slug.current == $slug][0]{ ..., "slug": slug.current, coaches[]-> }`,
    { slug }
  );
  if (data) return data;
  return fallbackTeams.find((t) => t.slug === slug) || null;
}

export async function getTeamSlugs(): Promise<string[]> {
  const data = await fetchSanity<{ slug: string }[]>(`*[_type == "team"]{ "slug": slug.current }`);
  if (data) return data.map((t) => t.slug);
  return fallbackTeams.map((t) => t.slug);
}

export async function getTeamDetail(slug: string): Promise<TeamDetail | null> {
  const team = await getTeamBySlug(slug);
  if (!team) return null;

  return {
    team,
    profile: getTeamProfile(slug),
    bannerUrl: getTeamBanner(slug),
    coaches: getTeamCoaches(slug, team.coaches),
    fussballProfileUrl: getTeamFussballProfileUrl(slug),
  };
}

export type { TeamProfile };
