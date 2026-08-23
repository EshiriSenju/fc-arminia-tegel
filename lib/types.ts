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
