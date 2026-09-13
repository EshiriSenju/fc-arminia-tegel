import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { WarningBanner } from "@/components/admissions/WarningBanner";
import { AdmissionChecklistPanel } from "@/components/admissions/AdmissionChecklistPanel";
import { DocumentDownloadGroup } from "@/components/admissions/DocumentDownload";
import { MemberVerificationDocument } from "@/components/admissions/MemberVerificationDocument";
import { STEPS } from "@/lib/admissions/application";
import { MEMBER_KEEP_DOCUMENTS } from "@/lib/admissions/memberDocuments";
import { ADMISSION_PROCESS_STEPS } from "@/lib/data/admission";

export async function generateMetadata() {
  return buildMetadata({
    title: "Spieleraufnahme",
    description:
      "Digitaler Antrag zur Spieleraufnahme beim F.C. Arminia Tegel 1977 e.V. — nach Probetraining und Trainer-Freigabe.",
    path: "/spieleraufnahme",
  });
}

export default function SpieleraufnahmePage() {
  return (
    <div className="section-padding section-light min-h-screen">
      <Container className="max-w-3xl">
        <SectionHeader
          label="Mitgliedschaft"
          title="Spieleraufnahme"
          description="Digitaler Antrag in 7 Schritten — vollständig online ausfüllbar, ohne Ausdruck."
          theme="light"
        />

        <div className="space-y-8">
          <WarningBanner />

          <div className="card-light p-6 md:p-8 space-y-4">
            <p className="text-label text-club-blue">Ablauf</p>
            <ol className="list-decimal pl-5 text-sm text-muted space-y-2">
              {ADMISSION_PROCESS_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <AdmissionChecklistPanel />

          <DocumentDownloadGroup title="Dokumente zum eigenen Verbleib">
            {MEMBER_KEEP_DOCUMENTS.map((doc) => (
              <MemberVerificationDocument
                key={doc.id}
                verificationId={doc.verificationId}
                title={doc.title}
                description={doc.description}
                variant="compact"
              />
            ))}
          </DocumentDownloadGroup>

          <div className="card-light p-6 md:p-8">
            <p className="text-label text-club-blue mb-3">Die 7 Schritte im Antrag</p>
            <ol className="space-y-2 text-sm text-navy">
              {STEPS.map((s) => (
                <li key={s.id} className="flex gap-3">
                  <span className="font-display font-bold text-club-blue w-6">{s.number}</span>
                  {s.label}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-4">
            <Button href="/spieleraufnahme/antrag" size="lg">
              Jetzt Anmeldung starten →
            </Button>
            <Button href="/verein/mitgliedschaft" variant="ghost" size="md">
              Infos zur Mitgliedschaft
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
