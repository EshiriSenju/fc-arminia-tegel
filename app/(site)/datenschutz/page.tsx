import { buildMetadata } from "@/lib/seo";

import { getLegalPage } from "@/lib/sanity/queries";

import { Container } from "@/components/ui/Container";

import { RichText } from "@/components/ui/RichText";

import { DatenschutzContent } from "@/components/legal/DatenschutzContent";



export const revalidate = 60;



export async function generateMetadata() {

  return buildMetadata({

    title: "Datenschutz",

    description: "Datenschutzerklärung des F.C. Arminia Tegel 1977 e.V.",

    path: "/datenschutz",

  });

}



export default async function DatenschutzPage() {

  const page = await getLegalPage("datenschutz");



  return (

    <div className="section-padding section-light min-h-screen">

      <Container className="max-w-3xl">

        <p className="text-label text-club-blue mb-2">Rechtliches</p>

        <h1 className="text-display-md font-display font-extrabold uppercase text-navy mb-2">

          Datenschutz

        </h1>

        <div className="heading-accent mb-8" aria-hidden="true" />



        {page?.content && page.content.length > 0 ? (

          <RichText value={page.content} theme="light" />

        ) : (

          <DatenschutzContent />

        )}

      </Container>

    </div>

  );

}

