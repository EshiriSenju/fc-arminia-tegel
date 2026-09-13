import { buildMetadata } from "@/lib/seo";

import { getSiteSettings } from "@/lib/content";

import { Container } from "@/components/ui/Container";

import { SectionHeader } from "@/components/ui/SectionHeader";

import { RichText } from "@/components/ui/RichText";

import { MitgliedschaftContent } from "@/components/verein/MitgliedschaftContent";



export const revalidate = 60;



export async function generateMetadata() {

  return buildMetadata({

    title: "Mitgliedschaft beantragen",

    description:
      "Mitglied werden beim F.C. Arminia Tegel: Probetraining, Freigabe durch Trainer/in, dann digitalen Antrag zur Spieleraufnahme einreichen.",

    path: "/verein/mitgliedschaft",

  });

}



export default async function MitgliedschaftPage() {

  const settings = await getSiteSettings();



  return (

    <div className="section-padding section-light min-h-screen">

      <Container className="max-w-3xl">

        <SectionHeader

          label="Verein"

          title="Mitgliedschaft beantragen"

          description="Erst Probetraining und Freigabe durch die Trainerin bzw. den Trainer, danach den digitalen Antrag zur Spieleraufnahme ausfüllen und einreichen."

          theme="light"

        />



        {settings.membershipContent && settings.membershipContent.length > 0 ? (

          <RichText value={settings.membershipContent} theme="light" />

        ) : (

          <MitgliedschaftContent />

        )}

      </Container>

    </div>

  );

}

