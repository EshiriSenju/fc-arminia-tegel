import { buildMetadata } from "@/lib/seo";
import { getTeams } from "@/lib/sanity/queries";
import { assets } from "@/lib/assets";
import { ClubImage } from "@/components/ui/ClubImage";
import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import { Container } from "@/components/ui/Container";
import { TeamRosterList } from "@/components/ui/TeamRosterList";

export const revalidate = 60;

export async function generateMetadata() {
  return buildMetadata({
    title: "Mannschaften",
    description: "Alle Mannschaften des F.C. Arminia Tegel 1977 e.V.",
    path: "/mannschaften",
  });
}

export default async function MannschaftenPage() {
  const teams = await getTeams();

  return (
    <div className="relative min-h-screen section-light overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        <ClubImage src={assets.tactics} alt="" fill className="object-cover opacity-[0.08]" sizes="100vw" />
      </div>
      <div className="relative section-padding">
        <Container>
          <p className="text-label text-club-blue mb-2">Mannschaften</p>
          <h1 className="text-display-md font-display font-bold uppercase text-navy">
            Unsere Teams
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            {TEAM_COUNT_LABEL} — von den Bambinis bis U13, aus Tegel, für Tegel.
          </p>

          {teams.length > 0 ? (
            <div className="mt-10">
              <p className="text-label text-club-blue mb-4">Jüngste zuerst</p>
              <TeamRosterList teams={teams} />
            </div>
          ) : (
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {["Herren", "Frauen", "Jugend"].map((label) => (
                <div key={label} className="card-light p-6">
                  <p className="text-label text-club-blue">{label}</p>
                  <p className="mt-3 font-display text-lg font-bold uppercase text-navy">Platzhalter</p>
                </div>
              ))}
            </div>
          )}
        </Container>
      </div>
    </div>
  );
}
