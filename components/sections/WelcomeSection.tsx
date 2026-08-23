import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function WelcomeSection() {
  return (
    <section className="section-padding section-light border-b border-line">
      <Container>
        <div className="max-w-3xl">
          <p className="text-label text-club-blue mb-3">Unser Fußballverein</p>
          <h2 className="text-display-lg font-display font-bold uppercase text-navy">
            Herzlich Willkommen bei Arminia Tegel
          </h2>
          <div className="heading-accent" aria-hidden="true" />
          <div className="mt-6 space-y-4 text-muted leading-relaxed">
            <p>
              In einer familiären Gemeinschaft ist es unser Bestreben, dein Talent zu fördern und dir
              viel Spaß beim Fußballspielen zu bieten. Spielerinnen und Spieler aller Jahrgänge sind
              bei uns herzlich willkommen – ob leistungsorientiert oder als Freizeitkicker, bei uns
              findet jeder seinen Platz.
            </p>
            <p>
              Zurzeit gibt es bei uns{" "}
              <strong className="text-navy">{TEAM_COUNT_LABEL}</strong> in unserer Jugendabteilung.
            </p>
            <p className="text-navy font-medium">Kommt einfach vorbei, wir freuen uns auf euch!</p>
            <p className="text-sm italic text-muted">Mit sportlichen Grüßen, der Vorstand.</p>
          </div>
          <Button href="/mitmachen" size="md" className="mt-8">
            Jetzt mitmachen →
          </Button>
        </div>
      </Container>
    </section>
  );
}
