import Image from "next/image";
import { assets } from "@/lib/assets";
import { getClubHistory } from "@/lib/content";

export function ClubHistoryContent() {
  const clubHistory = getClubHistory();

  return (
    <div>
      <figure className="relative mb-10 overflow-hidden border border-line border-t-2 border-t-club-blue bg-white">
        <div className="relative aspect-[16/10] md:aspect-[21/9]">
          <Image
            src={assets.vereinsgeschichte}
            alt="Historisches Mannschaftsfoto des F.C. Arminia Tegel"
            fill
            className="object-cover object-center sepia-[0.35]"
            sizes="(max-width: 768px) 100vw, 896px"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
          <figcaption className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
            <p className="text-label text-club-blue">Archiv</p>
            <p className="font-display text-sm md:text-base font-bold uppercase text-white">
              F.C. Arminia Tegel, seit 1977.
            </p>
          </figcaption>
        </div>
      </figure>

      <div className="relative">
        <div className="absolute left-[7px] md:left-[11px] top-2 bottom-2 w-0.5 bg-club-blue/25" aria-hidden="true" />

        <ol className="space-y-8">
          {clubHistory.map((entry) => (
            <li key={entry.id} className="relative pl-8 md:pl-10">
              <span
                className="absolute left-0 top-1.5 h-4 w-4 rounded-full border-2 border-club-blue bg-white shadow-[0_0_0_4px_rgba(30,85,165,0.12)]"
                aria-hidden="true"
              />
              <p className="text-label text-club-blue mb-1">{entry.label}</p>
              <p className="text-muted leading-relaxed">{entry.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
