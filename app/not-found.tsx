import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="section-padding section-light min-h-[60vh] flex items-center">
      <Container className="text-center">
        <p className="text-label text-club-blue mb-4">404</p>
        <h1 className="text-display-md font-display font-extrabold uppercase text-navy">
          Seite nicht gefunden
        </h1>
        <p className="mt-4 text-muted max-w-md mx-auto">
          Die angeforderte Seite existiert nicht oder wurde verschoben.
        </p>
        <Button href="/" size="lg" className="mt-8">
          Zur Startseite
        </Button>
      </Container>
    </div>
  );
}
