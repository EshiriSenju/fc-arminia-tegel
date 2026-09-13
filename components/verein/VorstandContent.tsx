import Image from "next/image";
import { assets } from "@/lib/assets";
import { getBoardMembers, getBoardMeta } from "@/lib/content";
import type { BoardMember } from "@/lib/types";

function BoardCard({ member, index }: { member: BoardMember; index: number }) {
  return (
    <article className="group card-light overflow-hidden border-t-2 border-t-club-blue transition-shadow hover:shadow-[0_16px_40px_-24px_rgba(30,85,165,0.45)]">
      <div className="relative aspect-[4/5] bg-navy overflow-hidden">
        <Image
          src={assets.vorstandPlaceholder}
          alt={member.name ? `${member.name}, ${member.role}` : member.role}
          fill
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
        <span className="absolute top-4 left-4 font-display text-3xl font-bold text-white/15 leading-none">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="p-5 md:p-6">
        <p className="text-label text-club-blue mb-1">Vorstand</p>
        <h2 className="font-display text-lg md:text-xl font-bold uppercase text-navy leading-tight">
          {member.role}
        </h2>
        {member.name ? (
          <p className="mt-2 text-muted">{member.name}</p>
        ) : (
          <p className="mt-2 text-sm text-muted italic">Name wird ergänzt</p>
        )}
      </div>
    </article>
  );
}

export function VorstandContent() {
  const boardMembers = getBoardMembers();
  const { electionDate, termYears } = getBoardMeta();

  return (
    <div className="space-y-10">
      <div className="card-light p-6 md:p-8 border-l-4 border-l-club-blue bg-club-tint/30 max-w-3xl">
        <p className="text-label text-club-blue mb-2">Der Vorstand</p>
        <p className="text-muted leading-relaxed">
          Am {electionDate} wurde durch entsprechende Neuwahlen in der Jahreshauptversammlung
          unser Vorstand wie folgt für eine Amtszeit von {termYears} Jahren gewählt:
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {boardMembers.map((member, index) => (
          <BoardCard key={member.id} member={member} index={index} />
        ))}
      </div>
    </div>
  );
}
