import { assets } from "@/lib/assets";
import {
  CLUB_OPENING_HOURS,
  CLUB_OFFICE_LABEL,
  CLUB_SHOP_URL,
  CLUB_SOCIAL,
} from "@/lib/club";
import { fallbackTeams } from "@/lib/data/teams";
import type { Post, SiteSettings } from "@/lib/types";

export { fallbackTeams };

export const fallbackSiteSettings: SiteSettings = {
  clubName: "F.C. Arminia Tegel 1977 e.V.",
  slogan: "AUS TEGEL. FÜR TEGEL.",
  identityLine: "BERLIN · TEGEL · SEIT 1977",
  address: "Berliner Straße 71",
  postalCode: "13507",
  city: "Berlin",
  phone: "0151 67798145",
  email: "geschaeftsstelle.Arminia-Tegel77@outlook.com",
  contactName: "Ralf Dietrich",
  heroHeadline: "AUS TEGEL.\nFÜR TEGEL.\nSEIT 1977.",
  heroSubheadline: "Herzlich Willkommen beim F.C. Arminia Tegel 1977 e.V.",
  heroIntro:
    "In einer familiären Gemeinschaft fördern wir Talente und bieten Freude beim Fußball – für leistungsorientierte Spielerinnen und Spieler ebenso wie für Freizeitkicker.",
  instagram: CLUB_SOCIAL.instagram,
  facebook: CLUB_SOCIAL.facebook,
  shopUrl: CLUB_SHOP_URL,
  openingHours: CLUB_OPENING_HOURS,
  officeLabel: CLUB_OFFICE_LABEL,
  maintenanceMode: false,
  seoTitle: "F.C. Arminia Tegel 1977 e.V. – Fußball aus Tegel",
  seoDescription:
    "F.C. Arminia Tegel 1977 e.V. – Dein Fußballverein in Tegel, Berlin. Jugendfußball mit 9 Junioren-Teams am Borsigpark. Gemeinschaft seit 1977.",
};

export const fallbackPosts: Post[] = [
  {
    _id: "post-wir",
    title: "WIR! Gemeinsam! Aus Tegel Für Tegel!",
    slug: "wir-gemeinsam-aus-tegel-fuer-tegel",
    category: "Verein",
    featuredImage: assets.newsWirGemeinsam,
    excerpt:
      "Wir möchten den Amateurfußballverein in Tegel etablieren! Daher war uns als Erstes ein Gemeinschaftsgefühl wichtig!",
    publishedAt: "2023-10-04T12:00:00.000Z",
    author: { _id: "author-admin", name: "Vorstand", role: "Redaktion" },
    status: "published",
  },
  {
    _id: "post-sommerfest",
    title: "Unser Sommerfest für ein guten Zweck",
    slug: "sommerfest-2023",
    category: "Veranstaltungen",
    featuredImage: assets.newsSommerfest,
    excerpt:
      "Am 08.07.2023 fand unser Sommerfest 2023 und Cup der guten Hoffnung als Charity-Turnier für das Haus Conradshöhe statt.",
    publishedAt: "2023-11-13T12:00:00.000Z",
    author: { _id: "author-tomislav", name: "Tomislav Presicek", role: "Redaktion" },
    status: "published",
  },
  {
    _id: "post-alt-jung",
    title: "Aus ALT machen wir Jung!",
    slug: "aus-alt-machen-wir-jung",
    category: "Verein",
    featuredImage: assets.newsAusAltJung,
    excerpt:
      "Flashback: Am 20.05.2022 hat sich einiges in unserem Verein verändert — ein Meilenstein in unserer Vereinsgeschichte.",
    publishedAt: "2023-11-13T11:00:00.000Z",
    author: { _id: "author-tomislav", name: "Tomislav Presicek", role: "Redaktion" },
    status: "published",
  },
  {
    _id: "post-trainingszeiten",
    title: "Unsere Trainingszeiten",
    slug: "trainingszeiten",
    category: "Verein",
    featuredImage: assets.tactics,
    excerpt:
      "Du willst wissen, wann welche Mannschaft wo trainiert? Hier findest du alle aktuellen Trainingszeiten.",
    publishedAt: "2023-09-01T12:00:00.000Z",
    status: "published",
  },
  {
    _id: "post-spielberichte",
    title: "Spielberichte",
    slug: "spielberichte",
    category: "Spielberichte",
    featuredImage: assets.newsTemplate,
    excerpt: "Berichte von Spielen und Turnieren unserer Mannschaften – aus Tegel, für Tegel.",
    publishedAt: "2023-08-01T12:00:00.000Z",
    status: "published",
  },
];
