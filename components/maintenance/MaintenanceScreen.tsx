"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ClubCrest } from "@/components/graphics/ClubCrest";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { ClubImage } from "@/components/ui/ClubImage";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { assets } from "@/lib/assets";

export type MaintenanceContent = {
  clubName: string;
  slogan: string;
  identityLine: string;
  message: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  postalCode: string;
  city: string;
  officeLabel: string;
  openingHours: string;
  instagram?: string;
  facebook?: string;
};

export function MaintenanceScreen({ content }: { content: MaintenanceContent }) {
  const reduceMotion = useReducedMotion();
  const hours = content.openingHours.split("\n").filter(Boolean);

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, ease: "easeOut" as const },
      };

  return (
    <section className="relative min-h-screen overflow-hidden bg-navy text-white">
      <ClubImage
        src={assets.hero}
        alt=""
        fill
        priority
        className="object-cover object-[center_35%] opacity-25"
        aria-hidden="true"
        sizes="100vw"
      />
      <ClubImage
        src={assets.fabric}
        alt=""
        fill
        className="object-cover opacity-20 mix-blend-overlay"
        aria-hidden="true"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-surface/90" aria-hidden="true" />
      <PitchGrid />

      <CrestWatermark className="right-[-12%] top-1/2 h-[min(90vw,720px)] w-[min(90vw,720px)] -translate-y-1/2 opacity-80" />

      {!reduceMotion && (
        <motion.div
          className="pointer-events-none absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-transparent via-club-blue to-transparent"
          aria-hidden="true"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="container-site relative z-10 flex min-h-screen flex-col justify-center py-16 md:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <motion.div {...fadeUp}>
            <div className="mb-8 flex items-center gap-4">
              <ClubCrest size="md" priority />
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wide text-white/90">
                  {content.clubName}
                </p>
                <p className="text-label text-club-blue">{content.identityLine}</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 border border-club-blue/40 bg-club-blue/10 px-3 py-1.5 mb-5">
              <span className="relative flex h-2 w-2">
                {!reduceMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-club-blue opacity-60" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-club-blue" />
              </span>
              <span className="text-label text-club-blue">Wartungsmodus aktiv</span>
            </div>

            <h1 className="text-display-xl font-display font-bold uppercase leading-none">
              <span className="block text-white">Kurz am</span>
              <span className="block text-club-blue">Aufbauen.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base md:text-lg text-white/80 leading-relaxed">
              {content.message}
            </p>
            <p className="mt-3 text-sm font-medium text-white/60">
              Der Vereinsbetrieb läuft weiter — Training, Mannschaften & Geschäftsstelle.
            </p>

            <div className="mt-8 max-w-md">
              <div className="h-1.5 w-full overflow-hidden bg-white/10">
                {!reduceMotion ? (
                  <motion.div
                    className="h-full w-1/3 bg-gradient-to-r from-club-blue via-light-blue to-club-blue"
                    animate={{ x: ["-100%", "320%"] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                ) : (
                  <div className="h-full w-2/5 bg-club-blue" />
                )}
              </div>
              <p className="mt-2 text-label text-white/45">Neuer Auftritt wird vorbereitet</p>
            </div>

            <p className="mt-10 font-display text-sm font-bold uppercase tracking-widest text-club-blue">
              {content.slogan}
            </p>
          </motion.div>

          <motion.div
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 24 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.6, delay: 0.15, ease: "easeOut" as const },
                })}
            className="space-y-4"
          >
            <div className="border border-white/10 border-t-2 border-t-club-blue bg-white/[0.04] p-6 backdrop-blur-sm">
              <p className="text-label text-club-blue mb-4">Erreichbar bleiben</p>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-label text-white/45 mb-1">{content.officeLabel}</p>
                  <p className="text-white/90">
                    {content.address}
                    <br />
                    {content.postalCode} {content.city}
                  </p>
                </div>
                {hours.length > 0 && (
                  <div>
                    <p className="text-label text-white/45 mb-1">Öffnungszeiten</p>
                    {hours.map((line) => (
                      <p key={line} className="text-white/80">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                <div>
                  <p className="text-label text-white/45 mb-1">Ansprechpartner</p>
                  <p className="font-medium text-white">{content.contactName}</p>
                  <a
                    href={`tel:${content.phone.replace(/\s/g, "")}`}
                    className="mt-1 block text-light-blue hover:text-white transition-colors"
                  >
                    {content.phone}
                  </a>
                  <a
                    href={`mailto:${content.email}`}
                    className="mt-1 block text-light-blue hover:text-white transition-colors break-all"
                  >
                    {content.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
              <p className="text-label text-club-blue mb-3">Folgt uns</p>
              <p className="text-sm text-white/65 mb-4">
                News, Termine und Einblicke in den Vereinsalltag — auch während der Wartung.
              </p>
              <SocialLinks
                instagram={content.instagram}
                facebook={content.facebook}
              />
            </div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-club-blue" aria-hidden="true" />
    </section>
  );
}

function PitchGrid() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.07]"
      aria-hidden="true"
      style={{
        backgroundImage: `
          linear-gradient(to right, white 1px, transparent 1px),
          linear-gradient(to bottom, white 1px, transparent 1px)
        `,
        backgroundSize: "72px 72px",
        maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, black 20%, transparent 75%)",
      }}
    />
  );
}
