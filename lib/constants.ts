import { CLUB_SHOP_URL } from "@/lib/club";

export type NavLink = {
  href: string;
  label: string;
  external?: boolean;
};

export const navLinks: NavLink[] = [
  { href: "/", label: "Startseite" },
  { href: "/aktuelles", label: "Aktuelles" },
  { href: "/mannschaften", label: "Mannschaften" },
  { href: "/verein", label: "Der Verein" },
  { href: "/kontakt", label: "Kontakt" },
  { href: CLUB_SHOP_URL, label: "Shop", external: true },
] as const;

export const vereinLinks: NavLink[] = [
  { href: "/verein/ueber-uns", label: "Über uns" },
  { href: "/verein/geschichte", label: "Unsere Geschichte" },
  { href: "/verein/trainingszeiten", label: "Trainingszeiten" },
  { href: "/verein/vorstand", label: "Unser Vorstand" },
  { href: "/verein/mitgliedschaft", label: "Mitgliedschaft" },
  { href: "/verein/dokumente", label: "Dokumente" },
  { href: CLUB_SHOP_URL, label: "Shop", external: true },
] as const;

export const postCategories = [
  "Verein",
  "Fußball",
  "Jugend",
  "Veranstaltungen",
  "Spielberichte",
] as const;

export { CLUB_SHOP_URL };
