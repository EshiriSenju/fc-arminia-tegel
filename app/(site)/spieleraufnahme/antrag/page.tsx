import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AdmissionWizard } from "@/components/admissions/AdmissionWizard";
import { WarningBanner } from "@/components/admissions/WarningBanner";

export async function generateMetadata() {
  return buildMetadata({
    title: "Spieleraufnahme — Antrag",
    description: "Digitaler Mehrschritt-Antrag zur Spieleraufnahme beim F.C. Arminia Tegel 1977 e.V.",
    path: "/spieleraufnahme/antrag",
  });
}

export default function SpieleraufnahmeAntragPage() {
  return (
    <div className="section-padding section-light min-h-screen">
      <Container className="max-w-4xl">
        <SectionHeader
          label="Spieleraufnahme"
          title="Antrag ausfüllen"
          description="7 Schritte — Persönliche Daten, Vereinsaufnahme, Datenschutz, Beitrag, Dokumente, BFV, Kontrolle. Ihre Eingaben werden automatisch gespeichert."
          theme="light"
        />
        <div className="mb-8">
          <WarningBanner compact />
        </div>
        <AdmissionWizard />
      </Container>
    </div>
  );
}
