import Link from "next/link";
import { ClubImage } from "@/components/ui/ClubImage";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { CrestWatermark } from "@/components/graphics/CrestWatermark";
import { HomeTeamsGrid } from "@/components/sections/HomeTeamsGrid";
import { assets } from "@/lib/assets";
import { TEAM_COUNT_LABEL } from "@/lib/data/trainingPlan";
import type { Team } from "@/lib/types";

export function TeamsSection({ teams }: { teams: Team[] }) {
  return (
    <section className="relative section-padding section-dark overflow-hidden border-t border-white/10">
      <div className="absolute inset-0" aria-hidden="true">
        <ClubImage src={assets.fabric} alt="" fill className="object-cover opacity-25" sizes="100vw" />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-b from-navy via-surface/90 to-navy"
        aria-hidden="true"
      />
      <CrestWatermark className="left-[-15%] top-[-10%] h-[min(90vw,520px)] w-[min(90vw,520px)] opacity-40" />

      <Container className="relative z-10">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-label text-club-blue mb-2">Mannschaften</p>
            <h2 className="text-display-lg font-display font-bold uppercase text-white">
              Unsere Teams
            </h2>
            <div className="mt-3 h-1 w-14 bg-club-blue" aria-hidden="true" />
            <p className="mt-4 text-white/70 leading-relaxed">
              {TEAM_COUNT_LABEL} am Borsigpark — von den Bambinis bis U13, aus Tegel, für Tegel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/verein/trainingszeiten"
              className="inline-flex items-center rounded-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/85 hover:border-club-blue hover:text-club-blue transition-colors"
            >
              Trainingszeiten →
            </Link>
            <Button href="/mannschaften" variant="secondary" size="sm">
              Alle Mannschaften →
            </Button>
          </div>
        </div>

        {teams.length > 0 ? (
          <HomeTeamsGrid teams={teams} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {["G-Jugend", "F-Jugend", "E-Jugend", "D-Jugend"].map((label) => (
              <div
                key={label}
                className="rounded-sm border border-white/10 bg-white/[0.03] p-6"
              >
                <p className="text-label text-club-blue">{label}</p>
                <p className="mt-3 font-display text-lg font-bold uppercase text-white">
                  Wird ergänzt
                </p>
              </div>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs uppercase tracking-widest text-white/40">
          Jüngste zuerst · G → F → E → D
        </p>
      </Container>
    </section>
  );
}
