import { buildMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/sanity/queries";
import { ClubCrest } from "@/components/graphics/ClubCrest";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import {
  CLUB_APPOINTMENT_NOTE,
  CLUB_OFFICE_HOURS_DETAIL,
} from "@/lib/club";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RichText } from "@/components/ui/RichText";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Über uns",
    description:
      "F.C. Arminia Tegel: Fußballverein aus Tegel seit 1977. Jugendteams am Borsigpark, Vereinsheim in der Berliner Straße.",
    path: "/verein/ueber-uns",
  });
}

export default async function UeberUnsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="section-padding section-muted min-h-screen relative overflow-hidden">
      <CrestWatermark tone="light" className="right-[-12%] top-8 h-[360px] w-[360px]" />

      <Container className="max-w-3xl relative">
        <SectionHeader
          label="Verein"
          title="Über Arminia"
          description="Seit 1977 Fußball in Tegel. Training am Borsigpark, Vereinsheim in der Berliner Straße."
          theme="light"
        />

        <div className="flex justify-center mb-10">
          <ClubCrest size="xl" alt="Wappen F.C. Arminia Tegel 1977 e.V." />
        </div>

        {settings.aboutContent && settings.aboutContent.length > 0 ? (
          <RichText value={settings.aboutContent} theme="light" />
        ) : (
          <div className="space-y-5 text-muted leading-relaxed">
            <p>
              <strong className="text-navy">F.C. Arminia Tegel 1977 e.V.</strong> ist ein
              Fußballverein aus Tegel. Am <strong className="text-navy">01.08.1977</strong> haben
              sich 12 Leute in einer Kneipe im Wedding zusammengetan. Heute spielen wir am Borsigpark
              und haben unser Vereinsheim „WIR“ in der Berliner Straße 71.
            </p>
            <p>
              In der Jugendabteilung gibt es derzeit{" "}
              <strong className="text-navy">{TEAM_COUNT_LABEL}</strong>, von der G-Jugend bis zur
              D-Jugend. Ob ambitioniert oder einfach zum Spaß: Spielerinnen und Spieler sind
              willkommen. Training ist dienstags und donnerstags am Borsigpark.
            </p>
            <p>
              {CLUB_OFFICE_HOURS_DETAIL} {CLUB_APPOINTMENT_NOTE}
            </p>
            <p>
              Kommt am Öffnungstag vorbei, schreibt uns oder schaut auf einer Mannschaftsseite vorbei,
              wenn ihr Probetraining machen wollt.
            </p>
          </div>
        )}
      </Container>
    </div>
  );
}
