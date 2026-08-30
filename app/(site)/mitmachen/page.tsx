import { buildMetadata } from "@/lib/seo";
import { assets } from "@/lib/assets";
import { ClubImage } from "@/components/ui/ClubImage";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export async function generateMetadata() {
  return buildMetadata({
    title: "Mitmachen",
    description: "Mitmachen bei F.C. Arminia Tegel 1977 e.V.: spielen, trainieren, helfen, Mitglied werden.",
    path: "/mitmachen",
  });
}

const paths = [
  {
    kicker: "Spielen",
    title: "Spieler/in werden",
    text: "Auf dem Platz stehen und für Arminia Tegel spielen, in einer der Jugendmannschaften am Borsigpark.",
    cta: "Zu den Mannschaften",
    href: "/mannschaften",
  },
  {
    kicker: "Trainieren",
    title: "Trainer/in werden",
    text: "Training leiten, Jugendliche begleiten, Verantwortung übernehmen. Trainerinnen und Trainer sind im Verein willkommen.",
    cta: "Kontakt aufnehmen",
    href: "/kontakt",
  },
  {
    kicker: "Helfen",
    title: "Ehrenamt",
    text: "Ohne Helfer kein Verein. Organisation, Betreuung, Spieltag – jede Unterstützung zählt.",
    cta: "Jetzt helfen",
    href: "/kontakt",
  },
  {
    kicker: "Unterstützen",
    title: "Mitglied werden",
    text: "Mitglied werden und den Verein unterstützen, auch ohne regelmäßiges Training auf dem Platz.",
    cta: "Zur Mitgliedschaft",
    href: "/verein/mitgliedschaft",
  },
];

export default function MitmachenPage() {
  return (
    <div className="min-h-screen section-light">
      <section className="relative overflow-hidden bg-navy py-16 md:py-20">
        <ClubImage src={assets.textureDark} alt="" fill className="object-cover opacity-35" aria-hidden="true" sizes="100vw" />
        <CrestWatermark className="right-0 top-0 h-64 w-64" />
        <Container className="relative">
          <p className="text-label text-light-blue mb-3">Mitmachen</p>
          <h1 className="text-display-lg font-display font-bold uppercase text-white max-w-xl">
            Dabei sein bei Arminia
          </h1>
          <p className="mt-4 max-w-xl text-white/80">
            Spielen, trainieren, im Ehrenamt helfen oder Mitglied werden. Wählt, was zu euch passt.
          </p>
        </Container>
      </section>

      <div className="section-padding">
        <Container>
          <div className="grid gap-5 md:grid-cols-2">
            {paths.map((item) => (
              <div key={item.title} className="border border-line bg-white p-7 flex flex-col">
                <p className="text-label text-club-blue">{item.kicker}</p>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase text-navy">{item.title}</h2>
                <p className="mt-3 flex-1 text-sm text-muted leading-relaxed">{item.text}</p>
                <Button href={item.href} size="sm" className="mt-6 self-start">
                  {item.cta}
                </Button>
              </div>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
