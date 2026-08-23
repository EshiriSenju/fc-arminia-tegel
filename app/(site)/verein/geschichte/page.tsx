import { buildMetadata } from "@/lib/seo";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ClubHistoryContent } from "@/components/verein/ClubHistoryContent";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Unsere Geschichte",
    description:
      "Die Vereinsgeschichte des F.C. Arminia Tegel 1977 e.V. — von der Gründung 1977 bis heute.",
    path: "/verein/geschichte",
  });
}

export default function GeschichtePage() {
  return (
    <div className="section-padding section-light min-h-screen relative overflow-hidden">
      <CrestWatermark tone="light" className="right-[-12%] top-8 h-[360px] w-[360px]" />

      <Container className="max-w-3xl relative">
        <SectionHeader
          label="Verein"
          title="Unsere Geschichte"
          description="Vom Freizeitverein in Wedding bis Arminia Tegel — über 45 Jahre Fußball, Gemeinschaft und Tegel."
          theme="light"
        />
        <ClubHistoryContent />
      </Container>
    </div>
  );
}
