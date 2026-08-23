import { ClubImage } from "@/components/ui/ClubImage";
import { Container } from "@/components/ui/Container";
import { SponsorCard, SponsorCtaCard } from "@/components/ui/SponsorCard";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { assets } from "@/lib/assets";
import { sponsors } from "@/lib/data/sponsors";

export function SponsorsSection() {
  const hauptpartner = sponsors.filter((s) => s.tier === "hauptpartner");
  const partner = sponsors.filter((s) => s.tier !== "hauptpartner");

  return (
    <section className="relative overflow-hidden border-t-2 border-club-blue bg-navy text-white">
      <div className="absolute inset-0" aria-hidden="true">
        <ClubImage src={assets.fabric} alt="" fill className="object-cover opacity-25" sizes="100vw" />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-br from-navy via-surface/95 to-navy"
        aria-hidden="true"
      />
      <CrestWatermark className="left-[-15%] top-1/2 h-[520px] w-[520px] -translate-y-1/2 opacity-60" />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <Container className="relative section-padding">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          <div className="lg:sticky lg:top-24">
            <p className="text-label text-club-blue mb-3">Unterstützer</p>
            <h2 className="text-display-lg font-display font-bold uppercase text-white leading-none">
              Unsere
              <span className="block text-club-blue">Sponsoren</span>
            </h2>
            <p className="mt-5 max-w-md text-white/75 leading-relaxed">
              Starke Partner an unserer Seite — gemeinsam für Fußball, Gemeinschaft und Tegel. Danke
              für eure Unterstützung auf und neben dem Platz.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-px flex-1 max-w-[120px] bg-club-blue" aria-hidden="true" />
              <p className="text-label text-white/45">Aus Tegel. Für Tegel.</p>
            </div>
          </div>

          <div className="space-y-4">
            {hauptpartner.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} featured hero />
            ))}

            <div className="grid gap-4 sm:grid-cols-2">
              {partner.map((sponsor) => (
                <SponsorCard key={sponsor.id} sponsor={sponsor} featured />
              ))}
              <SponsorCtaCard />
            </div>
          </div>
        </div>
      </Container>

      <div className="relative h-1.5 bg-gradient-to-r from-navy via-club-blue to-navy" aria-hidden="true" />
    </section>
  );
}
