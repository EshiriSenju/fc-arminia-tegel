import { buildMetadata } from "@/lib/seo";
import { getDocuments } from "@/lib/sanity/queries";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Dokumente",
    description: "Formulare, Satzung und wichtige Dokumente des F.C. Arminia Tegel 1977 e.V.",
    path: "/verein/dokumente",
  });
}

export default async function DokumentePage() {
  const documents = await getDocuments();

  return (
    <div className="section-padding section-light min-h-screen">
      <Container className="max-w-3xl">
        <SectionHeader
          label="Verein"
          title="Dokumente"
          description="Formulare, Satzung und wichtige Unterlagen zum Download."
          theme="light"
        />

        {documents.length > 0 ? (
          <div className="space-y-3">
            {documents.map((doc) => (
              <a
                key={doc._id}
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-line bg-white p-5 transition-colors hover:border-club-blue/40 group"
              >
                <div>
                  <p className="font-display font-bold uppercase text-navy group-hover:text-club-blue transition-colors">
                    {doc.title}
                  </p>
                  {doc.description && (
                    <p className="text-sm text-muted mt-1">{doc.description}</p>
                  )}
                  {doc.category && (
                    <p className="text-label text-[0.6rem] text-club-blue mt-2">{doc.category}</p>
                  )}
                </div>
                <span className="text-club-blue shrink-0 ml-4">↓</span>
              </a>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Noch keine Dokumente"
            description="Dokumente werden hier veröffentlicht, sobald sie verfügbar sind."
          />
        )}
      </Container>
    </div>
  );
}
