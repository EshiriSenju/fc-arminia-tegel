/**
 * Content access layer — single entry point for pages and components.
 *
 * UI code should import from here (or specific `@/lib/content/*` modules),
 * not from `@/lib/data/*` directly.
 *
 * Future Supabase integration replaces the local/Sanity providers behind
 * these functions without rewriting the frontend.
 */

export { getSiteSettings, getLocalSiteSettings } from "@/lib/content/site";

export {
  getPosts,
  getPostBySlug,
  getPostSlugs,
  getPostArticleBody,
  hasLocalPostBody,
  resolvePostBodySource,
  getPostHref,
  getPostRedirectHref,
} from "@/lib/content/posts";
export type { PostBodySource } from "@/lib/content/posts";

export {
  getTeams,
  getTeamBySlug,
  getTeamSlugs,
  getTeamDetail,
  getTeamProfile,
  getTeamShortLabel,
  TEAM_AGE_GROUPS,
  sortTeamsByAge,
} from "@/lib/content/teams";
export type { TeamProfile } from "@/lib/content/teams";

export {
  getTrainers,
  getTrainer,
  getTrainerMap,
  getTeamCoaches,
  getTeamCoachesForSlug,
} from "@/lib/content/trainers";

export { getBoardMembers, getBoardMeta, BOARD_ELECTION_DATE, BOARD_TERM_YEARS } from "@/lib/content/board";

export { getSponsors, getSponsorTierLabel } from "@/lib/content/sponsors";
export type { Sponsor, SponsorTier } from "@/lib/content/sponsors";

export {
  getClubHistory,
  getTrainingPlan,
  getTrainingFieldInfo,
  getTrainingLocation,
  getTeamCountLabel,
  getIdentityStripItems,
  getVereinSections,
  getVereinHeroSubtitle,
  getMitmachenPaths,
  getMitmachenHeroSubtitle,
  getTeamFussballProfileUrl,
  FUSSBALL_CLUB_URL,
} from "@/lib/content/club";

export { getDocuments } from "@/lib/content/documents";

export { getLegalPage } from "@/lib/content/legal";

// Re-export domain types for convenience
export type {
  Post,
  Team,
  TeamDetail,
  TeamCoach,
  Trainer,
  BoardMember,
  SiteSettings,
  HistoryEntry,
  PostArticleBody,
} from "@/lib/types";
