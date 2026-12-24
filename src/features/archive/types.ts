export type ArchiveGameResult = '1-0' | '0-1' | '1/2-1/2' | '*';

export type ArchiveProvenance = 'multi-source' | 'single-source' | 'curated-only';

export type ArchiveOutcome = 'win' | 'draw' | 'loss' | 'unknown';

export interface ArchiveSource {
  name: string;
  url: string;
}

export interface ArchiveGameSummary {
  id: string;
  slug: string;
  white: string;
  black: string;
  result: ArchiveGameResult;
  event: string;
  eventId: string;
  site: string;
  date: string;
  year: number;
  sortDate: number;
  round: number | null;
  eco: string;
  opening: string;
  plies: number;
  initialFen: string;
  fischerColor: 'white' | 'black';
  outcome: ArchiveOutcome;
  provenance: ArchiveProvenance;
  sourceSets: string[];
  sources: ArchiveSource[];
  unofficial: boolean;
  curatedKey: string | null;
}

export interface ArchiveEventSummary {
  id: string;
  name: string;
  year: number;
  site: string;
  minDate: number;
  maxDate: number;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  unofficial: boolean;
  curated: boolean;
  multiSource: number;
  href: string;
}

export interface ArchiveEventGame extends ArchiveGameSummary {
  moves: string[];
}

export interface ArchiveEventFile {
  event: ArchiveEventSummary;
  games: ArchiveEventGame[];
}

export interface ArchiveTotals {
  games: number;
  wins: number;
  draws: number;
  losses: number;
  plies: number;
  points: number;
}

export interface ArchiveYearRow {
  year: number;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  plies: number;
  points: number;
}

export interface ArchiveStats {
  source: string;
  generatedFrom: {
    pgnFiles: number;
    pgnGamesRead: number;
    included: number;
    skipped: number;
  };
  totals: {
    all: ArchiveTotals;
    official: ArchiveTotals;
    unofficial: ArchiveTotals;
  };
  years: ArchiveYearRow[];
  colours: {
    white: { games: number; wins: number; draws: number; losses: number };
    black: { games: number; wins: number; draws: number; losses: number };
  };
  opponents: { name: string; games: number; wins: number; draws: number; losses: number }[];
  openings: { eco: string; count: number }[];
  openingNames: { name: string; count: number }[];
  firstMoves: { san: string; count: number }[];
  events: number;
  provenance: { multiSource: number; singleSource: number; curatedOnly: number };
}

export interface ArchiveSearchEntry {
  id: string;
  type: 'game' | 'event' | 'document' | string;
  title: string;
  meta: string;
  href: string;
  text: string;
}

export interface ArchiveOpeningGame {
  id: string;
  slug: string;
  title: string;
  white: string;
  black: string;
  result: ArchiveGameResult;
  sourceUrl: string;
  moves: string[];
}

export interface ArchiveManifest {
  source: string;
  pgnFiles: number;
  pgnGamesRead: number;
  included: number;
  curatedGames: number;
  multiSource: number;
  singleSource: number;
  curatedOnly: number;
  unofficial: number;
  events: number;
  skipped: {
    total: number;
    reasons: Record<string, number>;
    sample: { source: string; index: number; reason: string }[];
  };
  files: { games: number; searchIndex: number; askIndex: number };
}

export const ARCHIVE_BASE = '/data/archive';
