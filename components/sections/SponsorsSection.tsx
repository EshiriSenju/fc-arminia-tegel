import { ClubImage } from "@/components/ui/ClubImage";
import { Container } from "@/components/ui/Container";
import { SponsorCard, SponsorCtaCard } from "@/components/ui/SponsorCard";
import { assets } from "@/lib/assets";
import { sponsors } from "@/lib/data/sponsors";

export function SponsorsSection() {
  const featuredSponsors = sponsors.filter((s) => s.tier === "sponsor");
  const partners = sponsors.filter((s) => s.tier === "partner");

  return (
    <section className="on-dark relative overflow-hidden border-t-2 border-club-blue bg-navy text-white">
      <div className="absolute inset-0" aria-hidden="true">
        <ClubImage src={assets.fabric} alt="" fill className="object-cover opacity-25" sizes="100vw" />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-br from-navy via-surface/95 to-navy"
        aria-hidden="true"
      />
      <Container className="relative py-12 md:py-14">
        <div className="space-y-8">
          <div className="grid gap-x-12 gap-y-4 md:grid-cols-[auto_1fr] md:items-end">
            <div>
            <p className="text-label text-sky mb-2">Unterstützer</p>
            <h2 className="text-display-md font-display font-bold uppercase text-white">
              Unsere{" "}
              <span className="text-sky">Sponsoren</span>
            </h2>
            </div>
            <p className="max-w-md text-white/80 leading-relaxed">
              Danke an unsere Sponsoren und Partner für ihre Unterstützung.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[repeat(4,1fr)_1.35fr]">
            {featuredSponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} />
            ))}
            {partners.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} />
            ))}
            <SponsorCtaCard />
          </div>
        </div>
      </Container>

    </section>
  );
}
