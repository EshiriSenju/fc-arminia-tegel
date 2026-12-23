export type PostCategory =
  | "Verein"
  | "Fußball"
  | "Jugend"
  | "Veranstaltungen"
  | "Spielberichte";

export interface SanityImage {
  _type: "image";
  asset: {
    _ref: string;
    _type: "reference";
  };
  alt?: string;
}

export interface Person {
  _id: string;
  name: string;
  role: string;
  phone?: string;
  email?: string;
  image?: SanityImage | string;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  category: PostCategory;
  featuredImage?: SanityImage | string;
  excerpt: string;
  body?: unknown[];
  htmlBody?: string;
  publishedAt: string;
  author?: Person;
  status: "draft" | "published";
}

export type TeamCategory = "Herren" | "Frauen" | "Junioren" | "Juniorinnen";

export interface Team {
  _id: string;
  name: string;
  slug: string;
  category?: TeamCategory;
  image?: SanityImage | string;
  description?: unknown[];
  trainingInfo?: string;
  coaches?: Person[];
  sortOrder?: number;
}

export interface ClubDocument {
  _id: string;
  title: string;
  category?: string;
  description?: string;
  fileUrl?: string;
}

export interface LegalPage {
  _id: string;
  slug: string;
  title: string;
  content?: unknown[];
}

export interface SiteSettings {
  clubName: string;
  slogan: string;
  identityLine: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
  contactName: string;
  heroHeadline: string;
  heroSubheadline?: string;
  heroIntro: string;
  instagram?: string;
  facebook?: string;
  shopUrl?: string;
  openingHours?: string;
  officeLabel?: string;
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  seoTitle: string;
  seoDescription: string;
  aboutContent?: unknown[];
  membershipContent?: unknown[];
}

// --- Content domain types (local data + future Supabase) ---

export interface Trainer {
  id: string;
  /** Formal / board display name */
  name: string;
  /** Team page display when different from `name` (e.g. disambiguation) */
  teamDisplayName?: string;
  phone?: string;
  email?: string;
}

export interface TeamCoach {
  id: string;
  name: string;
  role: string;
  phone?: string;
  email?: string;
}

export type TrainingField = "HF A" | "HF B" | "KF";

export interface TeamTrainingSession {
  day: "Dienstag" | "Donnerstag";
  time: string;
  field: TrainingField;
  note?: string;
}

export interface TeamProfile {
  tagline?: string;
  vibe: string;
  sessions: TeamTrainingSession[];
}

export interface TeamDetail {
  team: Team;
  profile?: TeamProfile;
  bannerUrl: string;
  coaches: TeamCoach[];
  fussballProfileUrl?: string;
}

export interface BoardMember {
  id: string;
  role: string;
  name?: string;
  trainerId?: string;
}

export interface BoardMeta {
  electionDate: string;
  termYears: number;
}

export type SponsorTier = "sponsor" | "partner";

export interface Sponsor {
  id: string;
  name: string;
  logo: string;
  href?: string;
  tier?: SponsorTier;
}

export interface PostArticleBody {
  paragraphs: string[];
  quotes?: string[];
}

export interface HistoryEntry {
  id: string;
  label: string;
  text: string;
}

export interface TrainingSlot {
  day: "Dienstag" | "Donnerstag";
  time: string;
  team: string;
  field: TrainingField | null;
}

export interface PageLinkCard {
  href: string;
  label: string;
  text: string;
}

export interface MitmachenPath {
  kicker: string;
  title: string;
  text: string;
  cta: string;
  href: string;
}

export interface IdentityStripItem {
  title: string;
  text: string;
}
