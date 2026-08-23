import { buildMetadata } from "@/lib/seo";

import { getSiteSettings } from "@/lib/sanity/queries";

import { Container } from "@/components/ui/Container";

import { SectionHeader } from "@/components/ui/SectionHeader";

import { RichText } from "@/components/ui/RichText";

import { MitgliedschaftContent } from "@/components/verein/MitgliedschaftContent";



export const revalidate = 60;



export async function generateMetadata() {

  return buildMetadata({

    title: "Mitgliedschaft beantragen",

    description:

      "Werde Mitglied beim F.C. Arminia Tegel 1977 e.V. – Eintrittsmappe herunterladen und Vereinsmitglied werden.",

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

          description="Werde Teil der Arminia-Familie — aus Tegel, für Tegel."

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

