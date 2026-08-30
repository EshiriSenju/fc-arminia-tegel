import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";

const paths = [
  { title: "Spieler/in werden", href: "/mannschaften" },
  { title: "Trainer/in werden", href: "/kontakt" },
  { title: "Ehrenamt", href: "/mitmachen" },
  { title: "Mitglied werden", href: "/verein/mitgliedschaft" },
];

export function JoinCTASection() {
  return (
    <section className="relative section-padding section-light overflow-hidden border-t border-line">
      <CrestWatermark tone="light" className="right-[-8%] top-1/2 h-[420px] w-[420px] -translate-y-1/2" />

      <Container className="relative z-10">
        <div className="max-w-2xl border-l-4 border-club-blue pl-6 md:pl-8">
          <p className="text-label text-club-blue mb-3">Mitmachen</p>
          <h2 className="text-display-lg font-display font-bold uppercase text-navy">
            Mitmachen bei Arminia
          </h2>
          <p className="mt-4 text-muted leading-relaxed max-w-lg">
            Spielen, trainieren, im Ehrenamt helfen oder Mitglied werden. Es gibt mehrere Wege, beim
            Verein dabei zu sein.
          </p>
          <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-sm text-navy/85">
            {paths.map((item) => (
              <li key={item.title} className="flex items-center gap-2">
                <span className="h-2 w-2 bg-club-blue shrink-0" />
                {item.title}
              </li>
            ))}
          </ul>
          <Button href="/mitmachen" size="lg" className="mt-8">
            Jetzt mitmachen
          </Button>
        </div>
      </Container>
    </section>
  );
}
