"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ClubImage } from "@/components/ui/ClubImage";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { assets } from "@/lib/assets";
import type { SiteSettings } from "@/lib/types";

export function HeroSection({ settings }: { settings: SiteSettings }) {
  const lines = settings.heroHeadline.split("\n");

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-navy">
      <ClubImage
        src={assets.hero}
        alt=""
        fill
        className="object-cover object-[center_30%]"
        priority
        aria-hidden="true"
        sizes="100vw"
      />
      <ClubImage
        src={assets.fabric}
        alt=""
        fill
        className="object-cover opacity-25 mix-blend-overlay"
        aria-hidden="true"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-navy/75" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/60 to-navy/35" />

      <CrestWatermark className="right-[-8%] top-1/2 h-[min(70vw,640px)] w-[min(70vw,640px)] -translate-y-1/2" />

      <div className="container-site relative z-10 py-28 md:py-32">
        <motion.div
          className="max-w-xl"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p className="text-label text-club-blue mb-4">{settings.clubName}</p>
          <h1 className="text-display-xl font-display font-bold uppercase text-white">
            {lines.map((line, i) => (
              <span
                key={i}
                className={i === lines.length - 1 ? "block text-club-blue" : "block"}
              >
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-5 text-base md:text-lg text-white/85 max-w-md leading-relaxed">
            {settings.heroSubheadline}
            {settings.heroSubheadline ? " " : ""}
            {settings.heroIntro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/mannschaften" size="lg">
              Zu den Mannschaften →
            </Button>
            <Button href="/verein" variant="outline" size="lg">
              Mehr über den Verein
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
