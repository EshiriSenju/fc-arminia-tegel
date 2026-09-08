import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import { CLUB_OFFICE_HOURS_DETAIL } from "@/lib/club";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function WelcomeSection() {
  return (
    <section className="section-padding section-light border-b border-line">
      <Container>
        <div className="max-w-3xl">
          <p className="text-label text-club-blue mb-3">Unser Fußballverein</p>
          <h2 className="text-display-lg font-display font-bold uppercase text-navy">
            Willkommen bei Arminia Tegel
          </h2>
          <div className="heading-accent" aria-hidden="true" />
          <div className="mt-6 space-y-4 text-muted leading-relaxed">
            <p>
              Bei uns geht es um Fußball am Borsigpark. Spielerinnen und Spieler aller Jahrgänge
              sind willkommen, ob leistungsorientiert oder einfach aus Spaß am Fußball.
            </p>
            <p>
              Zurzeit gibt es bei uns{" "}
              <strong className="text-navy">{TEAM_COUNT_LABEL}</strong> in der Jugendabteilung.
              Training findet am Borsigpark statt. {CLUB_OFFICE_HOURS_DETAIL}
            </p>
            <p className="text-navy font-medium">Kommt vorbei oder schreibt uns. Wir freuen uns auf euch.</p>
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
