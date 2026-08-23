import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { assets } from "@/lib/assets";
import { ClubImage } from "@/components/ui/ClubImage";
import { Container } from "@/components/ui/Container";

export async function generateMetadata() {
  return buildMetadata({
    title: "Der Verein",
    description: "Alles über F.C. Arminia Tegel 1977 e.V. – Geschichte, Vorstand, Mitgliedschaft und mehr.",
    path: "/verein",
  });
}

const sections = [
  { href: "/verein/ueber-uns", label: "Über Arminia", text: "Identität, Tegel und der Verein seit 1977." },
  { href: "/verein/geschichte", label: "Unsere Geschichte", text: "Vom Gründungstag 1977 bis heute — die Chronik des Vereins." },
  { href: "/verein/vorstand", label: "Unser Vorstand", text: "Der gewählte Vorstand des Vereins." },
  { href: "/verein/mitgliedschaft", label: "Mitgliedschaft", text: "So wirst du Teil von Arminia Tegel." },
  { href: "/verein/dokumente", label: "Dokumente", text: "Formulare, Satzung und Downloads." },
  { href: "/mitmachen", label: "Vereinsleben", text: "Mitmachen, helfen, dazugehören." },
];

export default function VereinPage() {
  return (
    <div className="min-h-screen section-light">
      <section className="relative overflow-hidden bg-navy py-16">
        <ClubImage src={assets.fabric} alt="" fill className="object-cover opacity-20" aria-hidden="true" sizes="100vw" />
        <Container className="relative">
          <p className="text-label text-light-blue mb-2">Der Verein</p>
          <h1 className="text-display-lg font-display font-bold uppercase text-white">
            Ein Verein. Ein Zuhause.
          </h1>
          <p className="mt-4 max-w-xl text-white/80">
            F.C. Arminia Tegel 1977 e.V. – Fußball und Gemeinschaft im Norden Berlins.
          </p>
        </Container>
      </section>
      <div className="section-padding section-muted">
        <Container>
          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group card-light p-6"
              >
                <h2 className="font-display text-lg font-bold uppercase text-navy group-hover:text-club-blue">
                  {item.label}
                </h2>
                <p className="mt-2 text-sm text-muted">{item.text}</p>
              </Link>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}
