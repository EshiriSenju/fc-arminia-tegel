export type FussballTableRow = {
  place: number;
  team: string;
  img?: string;
  games: number;
  won: number;
  draw: number;
  lost: number;
  goal: string;
  goalDifference: number;
  points: number;
  isPromotion?: boolean;
  isRelegation?: boolean;
};

export type FussballFixture = {
  homeTeam: string;
  awayTeam: string;
  homeScore: string;
  awayScore: string;
  homeLogo?: string;
  awayLogo?: string;
  time: string;
  date: string;
  ageGroup?: string;
  competition?: string;
  status?: string;
  matchId?: string;
  matchUrl?: string;
  /** Spielstätte from official FUSSBALL.DE match page */
  venue?: string;
  mapsUrl?: string;
  /** Font obfuscation key for score decoding */
  obfuscationKey?: string;
  obfuscatedHomeScore?: string;
  obfuscatedAwayScore?: string;
};

export type FussballTeamData = {
  table: FussballTableRow[];
  fixtures: FussballFixture[];
};
