import { ClubImage } from "@/components/ui/ClubImage";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { assets } from "@/lib/assets";

export function AboutClubSection() {
  return (
    <section className="relative section-padding section-dark overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        <ClubImage src={assets.fabric} alt="" fill className="object-cover opacity-30" sizes="100vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-navy/90 via-surface/80 to-navy/95" aria-hidden="true" />
      <CrestWatermark className="right-[-10%] top-1/2 h-[420px] w-[420px] -translate-y-1/2" />

      <Container className="relative z-10">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="relative aspect-[4/3] max-w-md">
            <div className="absolute -inset-3 bg-club-blue/20 -skew-x-3" aria-hidden="true" />
            <ClubImage
              src={assets.flag}
              alt="Fahne F.C. Arminia Tegel"
              fill
              className="object-contain object-left"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <div>
            <p className="text-label text-club-blue mb-3">Unsere Geschichte</p>
            <h2 className="text-display-lg font-display font-bold uppercase text-white">
              Aus Tegel.
              <br />
              Für Tegel.
            </h2>
            <p className="mt-5 text-white/80 leading-relaxed max-w-md">
              Alles begann mit 12 Gründungsmitgliedern am 01.08.1977. Seitdem ist Arminia Tegel
              Teil des Tegeler Vereinslebens – Fußball, Gemeinschaft und Entwicklung in familiärer
              Atmosphäre.
            </p>
            <Button href="/verein/geschichte" variant="secondary" size="md" className="mt-7">
              Mehr über unsere Geschichte
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
