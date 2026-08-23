import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TrainingScheduleTable } from "@/components/verein/TrainingScheduleTable";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Trainingszeiten",
    description:
      "Trainingsplan der Junioren-Mannschaften des F.C. Arminia Tegel 1977 e.V. am Borsigpark.",
    path: "/verein/trainingszeiten",
  });
}

export default function TrainingszeitenPage() {
  return (
    <div className="section-padding section-muted min-h-screen">
      <Container className="max-w-6xl">
        <SectionHeader
          label="Training"
          title="Trainingszeiten"
          description="Di & Do am Borsigpark — wann welche Mannschaft auf HF A, HF B oder dem Kleinfeld trainiert."
          theme="light"
        />
        <TrainingScheduleTable />
      </Container>
    </div>
  );
}
