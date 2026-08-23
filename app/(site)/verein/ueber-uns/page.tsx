import { buildMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/sanity/queries";
import { ClubCrest } from "@/components/graphics/ClubCrest";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RichText } from "@/components/ui/RichText";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Über uns",
    description: "Geschichte und Identität des F.C. Arminia Tegel 1977 e.V.",
    path: "/verein/ueber-uns",
  });
}

export default async function UeberUnsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="section-padding section-muted min-h-screen relative overflow-hidden">
      <CrestWatermark tone="light" className="right-[-12%] top-8 h-[360px] w-[360px]" />

      <Container className="max-w-3xl relative">
        <SectionHeader label="Verein" title="Über Arminia" theme="light" />

        <div className="flex justify-center mb-10">
          <ClubCrest size="xl" alt="Wappen F.C. Arminia Tegel 1977 e.V." />
        </div>

        {settings.aboutContent && settings.aboutContent.length > 0 ? (
          <RichText value={settings.aboutContent} theme="light" />
        ) : (
          <div className="space-y-5 text-muted leading-relaxed">
            <p>
              <strong className="text-navy">F.C. Arminia Tegel 1977 e.V.</strong> ist ein
              Fußballverein aus Tegel in Berlin. Am <strong className="text-navy">01.08.1977</strong>{" "}
              gründeten 12 Mitglieder den Verein – aus Tegel, für Tegel.
            </p>
            <p>
              In einer familiären Gemeinschaft ist es unser Bestreben, Talente zu fördern und viel
              Spaß beim Fußballspielen zu bieten. Spielerinnen und Spieler aller Jahrgänge sind bei
              uns herzlich willkommen – ob leistungsorientiert oder als Freizeitkicker.
            </p>
            <p>
              Zurzeit gibt es bei uns{" "}
              <strong className="text-navy">{TEAM_COUNT_LABEL}</strong> in der Jugendabteilung.
              Gemeinschaft, Entwicklung und Fußball im Kiez gehören für uns zusammen.
            </p>
            <p className="font-display text-lg font-bold uppercase text-club-blue pt-2">
              {settings.slogan}
            </p>
          </div>
        )}
      </Container>
    </div>
  );
}
