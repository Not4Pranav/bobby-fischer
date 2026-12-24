import type { Color, Role, Square } from 'chessops/types';

export type BoardTheme = 'walnut' | 'marble' | 'contrast';
export type PieceTheme = 'classic' | 'ivory' | 'contrast';
export type BoardOrientation = 'white' | 'black';
export type CameraView = 'white' | 'black' | 'top' | 'orbit' | 'space';
export type EnvironmentName = 'room' | 'hall' | 'archive' | 'reykjavik' | 'void';
export type SessionMode = 'replay' | 'study' | 'play' | 'puzzle';
export type GameResult = '1-0' | '0-1' | '1/2-1/2' | '*';

export interface LastMove {
  from: Square;
  to: Square;
  displayTo: Square;
  rookFrom?: Square;
  rookTo?: Square;
}

export interface LegalMove {
  san: string;
  uci: string;
  from: Square;
  to: Square;
  displayTo: Square;
  promotion?: Role;
  capture: boolean;
}

export interface ReplayMove {
  san: string;
  uci: string;
  from: Square | null;
  to: Square | null;
  displayTo: Square | null;
  capture: boolean;
  lastMove: LastMove | null;
}

export interface ReplayGame {
  id: string;
  title: string;
  white: string;
  black: string;
  result: GameResult;
  resultText: string;
  event: string;
  site: string;
  date: string;
  eco: string;
  opening: string;
  initialFen: string;
  moves: ReplayMove[];
  pgn: string;
  sourceName: string;
  sourceUrl?: string;
  context?: string;
  annotation?: string;
  annotationKind?: AnnotationKind;
  forfeit?: boolean;
  round?: number;
}

export type AnnotationKind = 'documented' | 'interpretation' | 'engine';

export interface HistoricalAnnotation {
  san: string;
  title: string;
  text: string;
  kind: AnnotationKind;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface BoardHotspot {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
  z: number;
}

export interface BoardArrow {
  from: Square;
  to: Square;
}

export interface BoardOverlay {
  arrows?: BoardArrow[];
}

export interface MatchCatalogEntry {
  id: '1972' | '1992' | 'taimanov-1971' | 'larsen-1971' | 'petrosian-1971';
  label: string;
  shortLabel: string;
  opponent: string;
  stage: string;
  site: string;
  dateLabel: string;
  rounds: number;
  result: string;
  summary: string;
  filePattern: string;
  forfeitRounds?: number[];
  sourceName: string;
  sourceUrl: string;
}

export interface PieceOnBoard {
  square: Square;
  role: Role;
  color: Color;
}
