import Link from "next/link";
import { navLinks, vereinLinks } from "@/lib/constants";
import { ClubCrest } from "@/components/graphics/ClubCrest";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { SocialLinks } from "@/components/ui/SocialLinks";
import type { SiteSettings } from "@/lib/types";

function FooterLink({
  href,
  label,
  external,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  const className = "text-sm text-white/70 hover:text-white";
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="relative bg-navy text-white overflow-hidden border-t-2 border-club-blue">
      <CrestWatermark className="right-[-8%] bottom-[-20%] h-[420px] w-[420px]" />

      <div className="container-site relative section-padding pb-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 mb-4">
              <ClubCrest size="md" />
            </Link>
            <p className="font-display text-sm font-bold uppercase leading-snug">
              {settings.clubName}
            </p>
            <p className="mt-3 text-sm text-white/65 leading-relaxed">
              {settings.officeLabel || "Geschäftsstelle / Vereinsheim"}
              <br />
              {settings.address}
              <br />
              {settings.postalCode} {settings.city}
            </p>
            {settings.openingHours && (
              <p className="mt-3 text-xs text-white/55 whitespace-pre-line">
                {settings.openingHours}
              </p>
            )}
            <p className="mt-4 text-label text-club-blue">{settings.slogan}</p>
          </div>

          <div>
            <h3 className="text-label text-white/45 mb-3">Verein</h3>
            <ul className="space-y-1.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <FooterLink href={link.href} label={link.label} external={link.external} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-label text-white/45 mb-3">Service</h3>
            <ul className="space-y-1.5">
              {vereinLinks.map((link) => (
                <li key={link.href}>
                  <FooterLink href={link.href} label={link.label} external={link.external} />
                </li>
              ))}
              <li>
                <Link href="/mitmachen" className="text-sm text-club-blue hover:text-white">
                  Mitmachen
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-label text-white/45 mb-3">Kontakt</h3>
            <div className="space-y-1.5 text-sm text-white/70">
              <p>{settings.contactName}</p>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="block hover:text-white">
                {settings.phone}
              </a>
              <a href={`mailto:${settings.email}`} className="block hover:text-white break-all">
                {settings.email}
              </a>
            </div>
            <SocialLinks
              className="mt-4"
              size="sm"
              instagram={settings.instagram}
              facebook={settings.facebook}
            />
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p>{settings.slogan}</p>
          <p>{settings.identityLine}</p>
          <div className="flex gap-5">
            <Link href="/impressum" className="hover:text-white">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-white">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
