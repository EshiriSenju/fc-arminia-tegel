import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VorstandContent } from "@/components/verein/VorstandContent";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Unser Vorstand",
    description:
      "Der gewählte Vorstand des F.C. Arminia Tegel 1977 e.V. Neuwahlen 26.07.2026, Amtszeit 2 Jahre.",
    path: "/verein/vorstand",
  });
}

export default function VorstandPage() {
  return (
    <div className="section-padding section-light min-h-screen">
      <Container>
        <SectionHeader
          label="Verein"
          title="Unser Vorstand"
          description="Der gewählte Vorstand. Neuwahlen 26.07.2026, Amtszeit 2 Jahre."
          theme="light"
        />

        <VorstandContent />
      </Container>
    </div>
  );
}
