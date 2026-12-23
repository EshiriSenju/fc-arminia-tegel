import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Sponsor } from "@/lib/data/sponsors";
import { SPONSOR_TIER_LABEL } from "@/lib/data/sponsors";

export function SponsorCard({ sponsor }: { sponsor: Sponsor }) {
  const tierLabel = sponsor.tier ? SPONSOR_TIER_LABEL[sponsor.tier] : "Partner";

  const inner = (
    <>
      <span className="text-label-sm text-club-blue">{tierLabel}</span>
      <div className="flex h-24 flex-1 items-center justify-center py-3">
        <Image
          src={sponsor.logo}
          alt={`${sponsor.name} Logo`}
          width={220}
          height={72}
          className={cn(
            "w-auto max-w-full object-contain",
            // The Kärcher file is a square canvas with wide empty margins
            sponsor.id === "kaercher"
              ? "-my-6 h-36"
              : sponsor.logo.endsWith(".svg")
                ? "h-12"
                : "max-h-16"
          )}
          unoptimized
        />
      </div>
      <p className="text-sm leading-snug text-muted">{sponsor.name}</p>
    </>
  );

  const className =
    "flex h-full flex-col rounded-sm border border-white/10 bg-white p-4 transition-shadow duration-200";

  if (sponsor.href) {
    return (
      <a
        href={sponsor.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(className, "hover:shadow-[0_0_0_3px_var(--color-light-blue)]")}
        aria-label={`${sponsor.name} – Website öffnen`}
      >
        {inner}
      </a>
    );
  }

  return <div className={className}>{inner}</div>;
}

export function SponsorCtaCard() {
  return (
    <Link
      href="/kontakt"
      className="group col-span-2 flex flex-col justify-center rounded-sm border border-white/30 bg-white/[0.04] p-4 transition-colors duration-200 hover:border-white/60 hover:bg-white/[0.08] lg:col-span-1"
    >
      <p className="text-label-sm text-sky">Mitmachen</p>
      <p className="mt-1.5 font-display text-xl font-bold uppercase leading-snug text-white">
        Partner werden
      </p>
      <p className="mt-1 text-sm leading-snug text-white/80">
        Ihr möchtet Arminia Tegel unterstützen? Wir freuen uns über neue Partner.
      </p>
      <span className="mt-3 text-label-sm text-sky underline-offset-4 group-hover:underline">
        Kontakt aufnehmen →
      </span>
    </Link>
  );
}
