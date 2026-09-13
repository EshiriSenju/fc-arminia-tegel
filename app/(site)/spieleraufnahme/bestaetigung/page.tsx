import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SubmissionConfirmation } from "@/components/admissions/SubmissionConfirmation";
import { Button } from "@/components/ui/Button";

export async function generateMetadata() {
  return buildMetadata({
    title: "Antrag eingereicht",
    description: "Bestätigung der Spieleraufnahme beim F.C. Arminia Tegel 1977 e.V.",
    path: "/spieleraufnahme/bestaetigung",
  });
}

type PageProps = {
  searchParams: Promise<{ number?: string; token?: string; emailSent?: string; email?: string }>;
};

export default async function SpieleraufnahmeBestaetigungPage({ searchParams }: PageProps) {
  const { number, token, emailSent, email } = await searchParams;
  const hasAccess = Boolean(number && token);

  return (
    <div className="section-padding section-light min-h-screen">
      <Container className="max-w-3xl">
        <div className="text-center mb-8">
          <p className="text-label text-club-blue mb-2">Spieleraufnahme</p>
          <h1 className="font-display text-2xl md:text-3xl font-bold uppercase text-navy">
            Antrag eingereicht
          </h1>
          <p className="text-sm text-muted mt-3 max-w-xl mx-auto">
            Ihr Antrag wurde zur sportlichen Prüfung weitergeleitet (Status: ausstehende
            Trainer-Freigabe).
          </p>
        </div>

        {hasAccess ? (
          <SubmissionConfirmation
            applicationNumber={number!}
            confirmationToken={token!}
            emailSent={emailSent === "1"}
            recipientEmail={email}
          />
        ) : number ? (
          <div className="card-light p-8 text-center space-y-4">
            <p className="text-label text-muted mb-1">Ihre Antragsnummer</p>
            <p className="font-display text-2xl font-bold text-club-blue">{number}</p>
            <p className="text-sm text-muted">
              Der direkte Download-Link ist abgelaufen oder unvollständig. Prüfen Sie Ihre
              E-Mail-Bestätigung oder wenden Sie sich an die Geschäftsstelle, wenn Sie die PDF
              erneut benötigen.
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Button href="/" variant="ghost">
                Zur Startseite
              </Button>
            </div>
          </div>
        ) : (
          <div className="card-light p-8 text-center space-y-4">
            <p className="text-muted text-sm">
              Ihr Antrag wurde eingereicht. Öffnen Sie die Bestätigungsseite über den Link nach dem
              Einreichen oder aus Ihrer E-Mail.
            </p>
            <Button href="/spieleraufnahme/antrag">Zum Antrag</Button>
          </div>
        )}
      </Container>
    </div>
  );
}
