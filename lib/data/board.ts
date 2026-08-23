export type BoardMember = {
  id: string;
  role: string;
  name?: string;
};

export const BOARD_ELECTION_DATE = "29.11.2024";
export const BOARD_TERM_YEARS = 2;

/** Main Vorstand — youngest/elected order per Jahreshauptversammlung 2024 */
export const boardMembers: BoardMember[] = [
  { id: "vorsitzender-1", role: "1. Vorsitzender" },
  { id: "vorsitzender-2", role: "2. Vorsitzender" },
  { id: "vorsitzender-3", role: "3. Vorsitzender" },
  { id: "geschaeftsfuehrer", role: "Geschäftsführer / Geschäftsstellenleiter" },
  { id: "kassenwart", role: "Kassenwart" },
];
