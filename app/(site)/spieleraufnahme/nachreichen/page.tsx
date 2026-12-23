import { Container } from "@/components/ui/Container";
import { MissingDocumentsForm } from "@/components/admissions/MissingDocumentsForm";

export const metadata = {
  title: "Unterlagen nachreichen",
  robots: { index: false, follow: false },
};

export default async function NachreichenPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="section-padding section-muted min-h-screen">
      <Container className="max-w-2xl">
        <p className="text-label text-club-blue mb-2">Spieleraufnahme</p>
        <h1 className="font-display text-3xl font-bold uppercase text-navy mb-4">
          Unterlagen nachreichen
        </h1>
        <p className="text-muted mb-8">
          Über diesen geschützten Link können Sie nur die angeforderten Unterlagen nachreichen.
          Der ursprüngliche Antrag und andere Dokumente werden hier nicht angezeigt.
        </p>
        <MissingDocumentsForm token={params.token ?? ""} />
      </Container>
    </div>
  );
}
