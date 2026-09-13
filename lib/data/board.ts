import type { BoardMember, BoardMeta } from "@/lib/types";
import { trainerById } from "@/lib/data/trainers";

export const boardMeta: BoardMeta = {
  electionDate: "26.07.2026",
  termYears: 2,
};

const boardMemberRecords: BoardMember[] = [
  { id: "vorsitzender-1", role: "1. Vorsitzender", name: "Stefan Nulsch" },
  { id: "vorsitzender-2", role: "2. Vorsitzender", trainerId: "ralf-dietrich" },
  { id: "vorsitzender-3", role: "3. Vorsitzender", trainerId: "sah-versheri" },
  { id: "geschaeftsfuehrer", role: "Geschäftsführer / Geschäftsstellenleiter", name: "René Hein" },
  { id: "kassenwart", role: "Kassenwart", trainerId: "frank-reinecke" },
];

export function resolveBoardMember(member: BoardMember): BoardMember {
  if (member.name) return member;
  if (member.trainerId) {
    const trainer = trainerById[member.trainerId];
    if (trainer) return { ...member, name: trainer.name };
  }
  return member;
}

export const boardMembers: BoardMember[] = boardMemberRecords.map(resolveBoardMember);

/** @deprecated Use boardMeta.electionDate */
export const BOARD_ELECTION_DATE = boardMeta.electionDate;
/** @deprecated Use boardMeta.termYears */
export const BOARD_TERM_YEARS = boardMeta.termYears;
