import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeFen } from 'chessops/fen';
import { parsePgn, startingPosition } from 'chessops/pgn';
import { makeSanAndPlay, parseSan } from 'chessops/san';
import type { FilmStep } from '@/components/site/DocumentaryScroller';
import { GAME_NOTES } from '@/data/gameNotes';
import { LIFE_TIMELINE } from '@/data/timeline';
import { fenFromPosition, positionFromFen } from '@/features/chess/rules';
import { readArchiveEvent } from '@/lib/archiveServer';

function normaliseSan(san: string): string {
  return san.replace(/[+#]+$/g, '').replace(/[!?]+$/g, '');
}

function fenAfterPly(initialFen: string, moves: string[], plies: number): string | undefined {
  const pos = positionFromFen(initialFen);
  const count = Math.max(0, Math.min(moves.length, plies));
  for (let index = 0; index < count; index += 1) {
    const move = parseSan(pos, moves[index]);
    if (!move) return undefined;
    makeSanAndPlay(pos, move);
  }
  return fenFromPosition(pos);
}

function fenAfterSan(
  initialFen: string,
  moves: string[],
  san: string,
  occurrence = 0,
): string | undefined {
  const target = normaliseSan(san);
  let seen = 0;
  let plies = -1;
  for (let index = 0; index < moves.length; index += 1) {
    if (normaliseSan(moves[index]) !== target) continue;
    if (seen === occurrence) {
      plies = index + 1;
      break;
    }
    seen += 1;
  }
  if (plies < 0) return undefined;
  return fenAfterPly(initialFen, moves, plies);
}

function pointsLabel(points: number): string {
  const rounded = Math.round(points * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : `${Math.floor(rounded)}½`;
}

export interface ChapterInput {
  kicker: string;
  title: string;
  body: string;
  source?: string;
}

/**
 * The 1972 film: the six sourced chapters with one board position each,
 * recomputed from the archived scores. Game 2 was a forfeit and has no board.
 */
export function build1972Film(chapters: ChapterInput[]): FilmStep[] {
  const event = readArchiveEvent('1972-world-championship-reykjavik-1972');
  const games = event?.games ?? [];
  const byRound = (round: number) => games.find((game) => game.round === round);
  const targets: { round?: number; san?: string; occurrence?: number; final?: boolean }[] = [
    { round: 1, san: 'Bxh2', occurrence: 0 },
    { round: 2 },
    { round: 3, san: 'Bxh5', occurrence: 0 },
    { round: 6, san: 'e4', occurrence: 0 },
    { round: 13, final: true },
    { round: 21, final: true },
  ];
  return chapters.map((chapter, index) => {
    const target = targets[index];
    const game = target?.round ? byRound(target.round) : undefined;
    let fen: string | undefined;
    if (game) {
      if (target.final) fen = fenAfterPly(game.initialFen, game.moves, game.moves.length);
      else if (target.san) fen = fenAfterSan(game.initialFen, game.moves, target.san, target.occurrence ?? 0);
    }
    return {
      id: `1972-chapter-${index + 1}`,
      kicker: chapter.kicker,
      title: chapter.title,
      body: chapter.body,
      source: chapter.source,
      fen,
      link: game ? { href: `/games/g/${game.slug}`, label: `Open Game ${game.round} on the board` } : undefined,
    };
  });
}

/** The Game of the Century film, driven by the verified annotations. */
export function filmGameOfTheCentury(): FilmStep[] {
  try {
    const raw = readFileSync(path.join(process.cwd(), 'public', 'data', 'byrne-fischer-1956.json'), 'utf8');
    const json = JSON.parse(raw) as { pgn?: string };
    const parsed = parsePgn(String(json.pgn ?? ''))[0];
    if (!parsed) return [];
    const start = startingPosition(parsed.headers).unwrap();
    const initialFen = makeFen(start.toSetup());
    const san = Array.from(parsed.moves.mainline()).map((node) => node.san);
    const notes = GAME_NOTES['byrne-1956'] ?? [];
    const steps: FilmStep[] = [];
    for (let index = 0; index < notes.length; index += 1) {
      const note = notes[index];
      const fen = fenAfterSan(initialFen, san, note.san, note.occurrence ?? 0);
      steps.push({
        id: `goc-note-${index + 1}`,
        kicker: `${note.kind === 'documented' ? 'Documented' : 'Interpretation'} · move ${note.san}`,
        title: note.title,
        body: note.text,
        source: `Source: ${note.sourceLabel}`,
        fen,
        link: { href: '/games/game-of-the-century', label: 'Open the full game' },
      });
    }
    return steps;
  } catch {
    return [];
  }
}

/**
 * The 1992 film: cumulative match record at six points, each shown with the
 * final position of that round's game. Every figure is derived from results.
 */
export function filmRematch1992(): FilmStep[] {
  const event = readArchiveEvent('1992-fischer-spassky-rematch-unofficial');
  const games = event?.games ?? [];
  if (games.length === 0) return [];
  const ordered = [...games].sort((a, b) => (a.round ?? 0) - (b.round ?? 0));
  const checkpoints = [1, 5, 11, 16, 21, ordered.length];
  const steps: FilmStep[] = [];
  for (const checkpoint of checkpoints) {
    const upTo = ordered.filter((game) => (game.round ?? 0) <= checkpoint);
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const game of upTo) {
      if (game.outcome === 'win') wins += 1;
      else if (game.outcome === 'draw') draws += 1;
      else if (game.outcome === 'loss') losses += 1;
    }
    const last = ordered.find((game) => game.round === checkpoint);
    if (!last) continue;
    const fischer = pointsLabel(wins + draws / 2);
    const spassky = pointsLabel(losses + draws / 2);
    const final = checkpoint === ordered.length;
    steps.push({
      id: `rematch-1992-${checkpoint}`,
      kicker: final ? `After Game ${checkpoint} · final` : `After Game ${checkpoint}`,
      title: final
        ? `Fischer ${fischer}–${spassky}: the match ends`
        : `Fischer ${fischer}–${spassky} after ${checkpoint} game${checkpoint === 1 ? '' : 's'}`,
      body: `Through ${upTo.length} game${upTo.length === 1 ? '' : 's'} Fischer had won ${wins}, drawn ${draws} and lost ${losses}. The board shows the final position of Game ${last.round}: ${last.white} vs ${last.black}, ${last.result}. Results are the archive record; the match is unofficial and was played while UN sanctions were in force.`,
      source: 'Source: Mark Weeks archive scores; archive results record.',
      fen:
        last.moves.length > 0
          ? fenAfterPly(last.initialFen, last.moves, last.moves.length)
          : undefined,
      link: { href: `/games/g/${last.slug}`, label: `Open Game ${last.round}` },
    });
  }
  return steps;
}

/** Final position of a curated match game, for the exhibition and similar displays. */
export function finalPositionFen(eventId: string, round: number): string | undefined {
  const event = readArchiveEvent(eventId);
  const game = event?.games.find((entry) => entry.round === round);
  if (!game || game.moves.length === 0) return undefined;
  return fenAfterPly(game.initialFen, game.moves, game.moves.length);
}

/** The biography overview film: the thirteen sourced milestones. */
export function filmBiography(): FilmStep[] {
  return LIFE_TIMELINE.map((milestone) => ({
    id: `bio-${milestone.id}`,
    kicker: `${milestone.year} · ${milestone.annotationKind === 'documented' ? 'Documented' : 'Interpretation'}`,
    title: milestone.title,
    body: milestone.summary,
    source: milestone.sources[0] ? `Source: ${milestone.sources[0].label}` : undefined,
    link: { href: `/biography/${milestone.id}`, label: 'Open the exhibit' },
  }));
}
