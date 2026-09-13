import {
  boardMembers,
  boardMeta,
  BOARD_ELECTION_DATE,
  BOARD_TERM_YEARS,
} from "@/lib/data/board";
import type { BoardMember, BoardMeta } from "@/lib/types";

export { BOARD_ELECTION_DATE, BOARD_TERM_YEARS };

export function getBoardMembers(): BoardMember[] {
  return boardMembers;
}

export function getBoardMeta(): BoardMeta {
  return boardMeta;
}
