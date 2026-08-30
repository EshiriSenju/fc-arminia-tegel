import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Sponsor } from "@/lib/data/sponsors";
import { SPONSOR_TIER_LABEL } from "@/lib/data/sponsors";

export function SponsorCard({
  sponsor,
  featured = false,
  hero = false,
}: {
  sponsor: Sponsor;
  featured?: boolean;
  hero?: boolean;
}) {
  const tierLabel = sponsor.tier ? SPONSOR_TIER_LABEL[sponsor.tier] : "Partner";

  const inner = (
    <>
      <span className="text-label text-club-blue">{tierLabel}</span>
      <div
        className={cn(
          "relative mt-4 flex flex-1 items-center justify-center",
          hero ? "min-h-[100px] md:min-h-[120px]" : featured ? "min-h-[88px]" : "min-h-[72px]"
        )}
      >
        <Image
          src={sponsor.logo}
          alt={`${sponsor.name} Logo`}
          width={hero ? 360 : featured ? 280 : 220}
          height={hero ? 120 : featured ? 96 : 72}
          className={cn(
            "max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]",
            sponsor.logo.endsWith(".svg")
              ? hero
                ? "h-16 md:h-20"
                : "h-14 md:h-16"
              : "max-h-16 md:max-h-20"
          )}
          unoptimized
        />
      </div>
      <p
        className={cn(
          "mt-4 text-xs text-muted transition-opacity duration-300",
          hero ? "opacity-70 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        {sponsor.name}
      </p>
    </>
  );

  const className = cn(
    "group relative flex flex-col overflow-hidden border border-white/10 bg-white p-6 md:p-8 transition-all duration-300",
    "hover:border-club-blue/60 hover:shadow-[0_20px_50px_-20px_rgba(30,85,165,0.55)] hover:-translate-y-1",
    hero && "md:px-10 md:py-10"
  );

  if (sponsor.href) {
    return (
      <a
        href={sponsor.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={`${sponsor.name} – Website öffnen`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-club-blue via-light-blue to-club-blue opacity-80"
          aria-hidden="true"
        />
        {inner}
      </a>
    );
  }

  return (
    <div className={className}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-club-blue via-light-blue to-club-blue opacity-80"
        aria-hidden="true"
      />
      {inner}
    </div>
  );
}

export function SponsorCtaCard() {
  return (
    <Link
      href="/kontakt"
      className="group relative flex min-h-[180px] flex-col justify-center border border-dashed border-white/20 bg-white/[0.03] p-6 md:p-8 transition-all duration-300 hover:border-club-blue/50 hover:bg-club-blue/10"
    >
      <p className="text-label text-club-blue">Mitmachen</p>
      <p className="mt-3 font-display text-lg font-bold uppercase text-white leading-snug">
        Partner werden
      </p>
      <p className="mt-2 text-sm text-white/60 leading-relaxed">
        Ihr möchtet Arminia Tegel unterstützen? Wir freuen uns über neue Partner.
      </p>
      <span className="mt-5 text-label text-club-blue transition-colors group-hover:text-white">
        Kontakt aufnehmen →
      </span>
    </Link>
  );
}
