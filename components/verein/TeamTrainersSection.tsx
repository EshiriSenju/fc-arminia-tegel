import Image from "next/image";
import { assets } from "@/lib/assets";
import type { TeamCoach } from "@/lib/data/teamCoaches";

function CoachCard({ coach }: { coach: TeamCoach }) {
  return (
    <article className="card-light overflow-hidden border-t-2 border-t-club-blue">
      <div className="relative aspect-[4/3] bg-navy/5">
        <Image
          src={assets.trainerPlaceholder}
          alt={coach.name}
          fill
          className="object-cover object-top"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized
        />
      </div>
      <div className="p-5">
        <p className="text-label text-club-blue mb-1">{coach.role}</p>
        <h3 className="font-display text-lg font-bold uppercase text-navy">{coach.name}</h3>
        {(coach.phone || coach.email) && (
          <div className="mt-3 space-y-1 text-sm">
            {coach.phone && (
              <a
                href={`tel:${coach.phone.replace(/\s/g, "")}`}
                className="block text-muted hover:text-navy transition-colors"
              >
                {coach.phone}
              </a>
            )}
            {coach.email && (
              <a
                href={`mailto:${coach.email}`}
                className="block text-muted hover:text-navy break-all transition-colors"
              >
                {coach.email}
              </a>
            )}
          </div>
        )}
        {!coach.phone && !coach.email && (
          <p className="mt-2 text-sm text-muted italic">Kontakt wird ergänzt</p>
        )}
      </div>
    </article>
  );
}

export function TeamTrainersSection({ coaches }: { coaches: TeamCoach[] }) {
  if (coaches.length === 0) return null;

  return (
    <section className="mb-10">
      <p className="text-label text-club-blue mb-2">
        {coaches.length === 1 ? "Trainer/in" : "Trainerinnen und Trainer"}
      </p>
      <h2 className="font-display text-xl md:text-2xl font-bold uppercase text-navy mb-5">
        Ansprechpartner
      </h2>
      <div
        className={
          coaches.length === 1
            ? "max-w-sm"
            : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {coaches.map((coach) => (
          <CoachCard key={coach.id} coach={coach} />
        ))}
      </div>
    </section>
  );
}
