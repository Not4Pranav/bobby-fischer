import { INITIAL_FEN, moveToReplay, parseResult, positionFromFen, resultLabel } from '@/features/chess/rules';
import type { ReplayGame, ReplayMove } from '@/features/chess/types';
import { makeSanAndPlay, parseSan } from 'chessops/san';
import type { ArchiveGameSummary, ArchiveSource } from './types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Formats an archive date stored as YYYY.MM.DD, allowing unknown parts. */
export function formatArchiveDate(date: string): string {
  const match = date.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!match) return date || 'Date unknown';
  const year = match[1];
  const month = Number(match[2]);
  const day = match[3];
  if (day === '??') return `${MONTHS[month - 1] ?? ''} ${year}`.trim();
  return `${Number(day)} ${MONTHS_SHORT[month - 1] ?? ''} ${year}`.trim();
}

export function formatArchiveDateLong(date: string): string {
  const match = date.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!match) return date || 'Date unknown';
  const year = match[1];
  const month = Number(match[2]);
  const day = match[3];
  if (day === '??') return `${MONTHS[month - 1] ?? ''} ${year}`.trim();
  return `${Number(day)} ${MONTHS[month - 1] ?? ''} ${year}`.trim();
}

/** Replays a SAN list from a starting position into the workspace's move shape. */
export function replaySanList(initialFen: string, san: string[]): ReplayMove[] {
  const pos = positionFromFen(initialFen || INITIAL_FEN);
  const moves: ReplayMove[] = [];
  for (const entry of san) {
    const move = parseSan(pos, entry);
    if (!move) break;
    const before = pos.clone();
    moves.push(moveToReplay(before, move));
    makeSanAndPlay(pos, move);
  }
  return moves;
}

export function primarySource(sources: ArchiveSource[]): ArchiveSource {
  return sources[0] ?? { name: 'Archive source', url: '' };
}

export function archiveGameToReplay(summary: ArchiveGameSummary, san: string[]): ReplayGame {
  const result = parseResult(summary.result);
  const moves = replaySanList(summary.initialFen, san);
  const source = primarySource(summary.sources);
  return {
    id: summary.id,
    title: `${summary.white} vs ${summary.black}`,
    white: summary.white,
    black: summary.black,
    result,
    resultText: resultLabel(result),
    event: summary.event,
    site: summary.site,
    date: formatArchiveDate(summary.date),
    eco: summary.eco,
    opening: summary.opening,
    initialFen: summary.initialFen || INITIAL_FEN,
    moves,
    pgn: '',
    sourceName: source.name,
    sourceUrl: source.url,
    context:
      summary.plies === 0
        ? 'Forfeit: the point was awarded without play and the record has no moves.'
        : `Archive game from ${summary.event}${summary.round ? `, round ${summary.round}` : ''}. The score is replayed through chessops before it is shown.`,
    forfeit: summary.plies === 0,
    round: summary.round ?? undefined,
  };
}

export function pgnScoreText(summary: ArchiveGameSummary, san: string[]): string {
  if (san.length === 0) return 'Forfeit — no moves.';
  const parts: string[] = [];
  for (let index = 0; index < san.length; index += 2) {
    const number = index / 2 + 1;
    const white = san[index];
    const black = san[index + 1];
    parts.push(`${number}.${white}${black ? ` ${black}` : ''}`);
  }
  return parts.join(' ');
}

export function resultForArchive(result: string): string {
  return result === '1-0' ? '1–0' : result === '0-1' ? '0–1' : result === '1/2-1/2' ? '½–½' : result;
}

export function outcomeLabelForFischer(outcome: ArchiveGameSummary['outcome']): string {
  if (outcome === 'win') return 'Fischer won';
  if (outcome === 'loss') return 'Fischer lost';
  if (outcome === 'draw') return 'Draw';
  return 'Result unknown';
}
