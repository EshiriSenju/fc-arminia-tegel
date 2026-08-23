import { cn } from "@/lib/utils";
import type { FussballTableRow } from "@/lib/fussball/types";

function isArminiaRow(team: string) {
  return /arminia\s*tegel/i.test(team);
}

export function TeamStandingsTable({ rows }: { rows: FussballTableRow[] }) {
  if (rows.length === 0) return null;

  return (
    <section className="relative overflow-hidden rounded-sm border border-white/10 bg-navy shadow-[0_24px_60px_-28px_rgba(8,24,47,0.55)]">
      <div className="relative border-b border-club-blue/40 bg-gradient-to-r from-surface via-navy to-surface px-5 py-5 md:px-6">
        <p className="text-label text-club-blue mb-1">Wettbewerb</p>
        <h2 className="font-display text-xl md:text-2xl font-bold uppercase text-white">Aktuelle Tabelle</h2>
        <div className="mt-3 h-1 w-14 bg-club-blue" aria-hidden="true" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[0.65rem] uppercase tracking-widest text-white/50">
              <th className="px-4 py-3 font-semibold w-10">Pl.</th>
              <th className="px-4 py-3 font-semibold">Mannschaft</th>
              <th className="px-3 py-3 font-semibold text-center">Sp.</th>
              <th className="px-3 py-3 font-semibold text-center">S</th>
              <th className="px-3 py-3 font-semibold text-center">U</th>
              <th className="px-3 py-3 font-semibold text-center">N</th>
              <th className="px-3 py-3 font-semibold text-center">Tore</th>
              <th className="px-3 py-3 font-semibold text-center">Diff.</th>
              <th className="px-4 py-3 font-semibold text-center">Pkt.</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const highlight = isArminiaRow(row.team);
              return (
                <tr
                  key={`${row.place}-${row.team}`}
                  className={cn(
                    "border-b border-white/6 transition-colors",
                    highlight
                      ? "bg-club-blue/20 text-white"
                      : "text-white/85 hover:bg-white/[0.03]"
                  )}
                >
                  <td className="px-4 py-3 font-display font-bold">{row.place}.</td>
                  <td className="px-4 py-3 font-medium max-w-[220px] truncate" title={row.team}>
                    {row.team}
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums">{row.games}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{row.won}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{row.draw}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{row.lost}</td>
                  <td className="px-3 py-3 text-center tabular-nums whitespace-nowrap">{row.goal}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{row.goalDifference}</td>
                  <td className="px-4 py-3 text-center font-display font-bold tabular-nums">{row.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
