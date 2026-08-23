import { Container } from "@/components/ui/Container";
import { CLUB_SHOP_URL } from "@/lib/club";
import { Button } from "@/components/ui/Button";

export function ClubServicesSection() {
  return (
    <section className="section-padding section-light border-t border-line">
      <Container>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card-light p-7 flex flex-col">
            <p className="text-label text-club-blue mb-2">Shop</p>
            <h2 className="font-display text-xl font-bold uppercase text-navy">Vereinskleidung</h2>
            <p className="mt-3 flex-1 text-sm text-muted leading-relaxed">
              Du möchtest für dich selbst oder dein Kind Vereinskleidung kaufen? In unserem
              Vereinsshop wird die Kleidung fertig beflockt und bequem nach Hause geliefert.
            </p>
            <Button href={CLUB_SHOP_URL} external size="sm" className="mt-6 self-start">
              Zum Vereinsshop →
            </Button>
          </div>

          <div className="card-light p-7 flex flex-col">
            <p className="text-label text-club-blue mb-2">Training</p>
            <h2 className="font-display text-xl font-bold uppercase text-navy">Trainingszeiten</h2>
            <p className="mt-3 flex-1 text-sm text-muted leading-relaxed">
              Du willst wissen, wann welche Mannschaft wo trainiert? Hier findest du alle aktuellen
              Trainingszeiten unserer Teams.
            </p>
            <Button href="/verein/trainingszeiten" variant="ghost" size="sm" className="mt-6 self-start">
              Trainingszeiten ansehen →
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
