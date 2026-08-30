export type BoardMember = {
  id: string;
  role: string;
  name?: string;
};

export const BOARD_ELECTION_DATE = "26.07.2026";
export const BOARD_TERM_YEARS = 2;

/** Main Vorstand — elected order per Jahreshauptversammlung 26.07.2026 */
export const boardMembers: BoardMember[] = [
  { id: "vorsitzender-1", role: "1. Vorsitzender", name: "Stefan Nulsch" },
  { id: "vorsitzender-2", role: "2. Vorsitzender", name: "Ralf Dietrich" },
  { id: "vorsitzender-3", role: "3. Vorsitzender", name: "Sah Versheri" },
  { id: "geschaeftsfuehrer", role: "Geschäftsführer / Geschäftsstellenleiter", name: "René Hein" },
  { id: "kassenwart", role: "Kassenwart", name: "Frank Reinecke" },
];
