import { buildMetadata } from "@/lib/seo";

import { getLegalPage } from "@/lib/sanity/queries";

import { Container } from "@/components/ui/Container";

import { RichText } from "@/components/ui/RichText";

import { ImpressumContent } from "@/components/legal/ImpressumContent";



export const revalidate = 60;



export async function generateMetadata() {

  return buildMetadata({

    title: "Impressum",

    description: "Impressum des F.C. Arminia Tegel 1977 e.V.",

    path: "/impressum",

  });

}



export default async function ImpressumPage() {

  const page = await getLegalPage("impressum");



  return (

    <div className="section-padding section-light min-h-screen">

      <Container className="max-w-3xl">

        <p className="text-label text-club-blue mb-2">Rechtliches</p>

        <h1 className="text-display-md font-display font-extrabold uppercase text-navy mb-2">

          Impressum

        </h1>

        <div className="heading-accent mb-8" aria-hidden="true" />



        {page?.content && page.content.length > 0 ? (

          <RichText value={page.content} theme="light" />

        ) : (

          <ImpressumContent />

        )}

      </Container>

    </div>

  );

}

