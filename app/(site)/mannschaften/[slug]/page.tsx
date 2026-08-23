import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { getTeamBySlug, getTeamSlugs } from "@/lib/sanity/queries";
import { isClubAsset } from "@/lib/assets";
import { getTeamProfile } from "@/lib/data/teamProfiles";
import { getTeamBanner, getTeamCoaches } from "@/lib/data/teamCoaches";
import { Container } from "@/components/ui/Container";
import { RichText } from "@/components/ui/RichText";
import { TeamTrainingPanel } from "@/components/verein/TeamTrainingPanel";
import { TeamCompetitionSection } from "@/components/verein/TeamCompetitionSection";
import { TeamTrainersSection } from "@/components/verein/TeamTrainersSection";
import { Button } from "@/components/ui/Button";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getTeamSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  const profile = getTeamProfile(slug);
  if (!team) return {};
  return buildMetadata({
    title: team.name,
    description:
      profile?.vibe ?? `Mannschaft ${team.name} – F.C. Arminia Tegel 1977 e.V.`,
    path: `/mannschaften/${slug}`,
  });
}

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  if (!team) notFound();

  const profile = getTeamProfile(slug);
  const bannerUrl = getTeamBanner(slug);
  const coaches = getTeamCoaches(slug, team.coaches);

  return (
    <div className="section-padding section-muted min-h-screen">
      <Container className="max-w-4xl">
        <Link
          href="/mannschaften"
          className="text-label text-club-blue hover:text-navy transition-colors mb-8 inline-block"
        >
          ← Alle Mannschaften
        </Link>

        <div className="relative aspect-[21/9] overflow-hidden mb-8 border border-line border-t-2 border-t-club-blue bg-navy">
          <Image
            src={bannerUrl}
            alt={`${team.name} — Mannschaftsbild`}
            fill
            className="object-cover object-center"
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            unoptimized={isClubAsset(bannerUrl)}
          />
        </div>

        <TeamTrainersSection coaches={coaches} />

        <p className="text-label text-club-blue mb-2">{team.category}</p>
        <h1 className="text-display-md font-display font-extrabold uppercase text-navy mb-4">
          {team.name}
        </h1>

        {profile ? (
          <p className="text-lg text-muted leading-relaxed mb-6">{profile.vibe}</p>
        ) : team.description && team.description.length > 0 ? (
          <RichText value={team.description} theme="light" />
        ) : (
          <p className="text-muted italic mb-6">Beschreibung wird in Kürze ergänzt.</p>
        )}

        {profile && <TeamTrainingPanel sessions={profile.sessions} />}

        <TeamCompetitionSection slug={slug} />

        {!profile && team.trainingInfo && (
          <TeamTrainingPanel
            sessions={[
              {
                day: "Dienstag",
                time: team.trainingInfo,
                field: "KF",
              },
            ]}
          />
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/verein/trainingszeiten" variant="ghost" size="sm">
            Gesamter Trainingsplan →
          </Button>
          <Button href="/verein/mitgliedschaft" size="sm">
            Mitglied werden →
          </Button>
        </div>
      </Container>
    </div>
  );
}
