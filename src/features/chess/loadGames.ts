import type { MatchId } from '@/data/catalog';
import { CORPUS_SIZE, MATCHES } from '@/data/catalog';
import type { ReplayGame, ReplayMove } from './types';
import { INITIAL_FEN, parsePgnCollection, parsePgnGame, parseResult, resultLabel } from './rules';
import type { SpecLocator } from '@/data/lab';
import { rematch1992Pgn, rematch1992ShortSite, type Rematch1992Json } from './match1992';

interface RodeoGameJson {
  id?: string;
  pgn: string;
  result?: string;
  white_player?: string;
  black_player?: string;
  white_rating?: number | null;
  black_rating?: number | null;
  library_event?: string;
  library_eco?: string;
  opening_name?: string;
  library_slug?: string;
  game_url?: string;
}

const ROUND_METADATA_1972: Record<number, { date: string; eco: string; opening: string }> = {
  1: { date: '11 July 1972', eco: 'E56', opening: 'Nimzo-Indian, 4.e3, main line with 7...Nc6' },
  2: { date: '13 July 1972', eco: '—', opening: 'Forfeit (no moves)' },
  3: { date: '16 July 1972', eco: 'A77', opening: 'Benoni, classical, 9...Re8, 10.Nd2' },
  4: { date: '18 July 1972', eco: 'B88', opening: 'Sicilian, Sozin, Leonhardt variation' },
  5: { date: '20 July 1972', eco: 'E41', opening: 'Nimzo-Indian, 4.e3 c5' },
  6: { date: '23 July 1972', eco: 'D59', opening: 'Queen’s Gambit Declined, Tartakower system' },
  7: { date: '25 July 1972', eco: 'B97', opening: 'Sicilian, Najdorf, 7...Qb6' },
  8: { date: '27 July 1972', eco: 'A39', opening: 'English, symmetrical, main line with d4' },
  9: { date: '1 August 1972', eco: 'D41', opening: 'Queen’s Gambit Declined, Semi-Tarrasch' },
  10: { date: '3 August 1972', eco: 'C95', opening: 'Ruy Lopez, closed, Breyer, 10.d4' },
  11: { date: '6 August 1972', eco: 'B97', opening: 'Sicilian, Najdorf, 7...Qb6' },
  12: { date: '8 August 1972', eco: 'D66', opening: 'Queen’s Gambit Declined, Orthodox defence, Bd3 line' },
  13: { date: '10 August 1972', eco: 'B04', opening: 'Alekhine’s defence, modern variation' },
  14: { date: '15 August 1972', eco: 'D37', opening: 'Queen’s Gambit Declined, 4.Nf3' },
  15: { date: '17 August 1972', eco: 'B99', opening: 'Sicilian, Najdorf, 7...Be7 main line' },
  16: { date: '20 August 1972', eco: 'C69', opening: 'Ruy Lopez, exchange variation, 5.O-O' },
  17: { date: '22 August 1972', eco: 'B09', opening: 'Pirc, Austrian attack' },
  18: { date: '24 August 1972', eco: 'B69', opening: 'Sicilian, Richter-Rauzer, Rauzer attack, 7...a6 defence, 11.Bxf6' },
  19: { date: '27 August 1972', eco: 'B05', opening: 'Alekhine’s defence, modern variation, 4...Bg4' },
  20: { date: '29 August 1972', eco: 'B68', opening: 'Sicilian, Richter-Rauzer, Rauzer attack, 7...a6 defence, 9...Be7' },
  21: { date: '31 August 1972', eco: 'B46', opening: 'Sicilian, Taimanov variation' },
};

function personName(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const comma = value.indexOf(',');
  if (comma === -1) return value.trim();
  return `${value.slice(comma + 1).trim()} ${value.slice(0, comma).trim()}`.trim();
}

function displayPlayerName(value: string | undefined, fallback: string): string {
  const name = personName(value, fallback);
  if (name === 'Robert James Fischer' || name === 'Robert James "Bobby" Fischer') return 'Bobby Fischer';
  if (name === 'Boris V Spassky') return 'Boris Spassky';
  return name;
}

function toReplayGame(
  json: RodeoGameJson,
  options: {
    title: string;
    whiteFallback: string;
    blackFallback: string;
    event: string;
    site: string;
    date: string;
    eco?: string;
    opening?: string;
    context: string;
    sourceName: string;
    sourceUrl: string;
    forfeit?: boolean;
    resultOverride?: string;
  },
): ReplayGame {
  const parsed = parsePgnGame(json.pgn, { forfeit: options.forfeit });
  const result = parseResult(options.resultOverride ?? json.result ?? parsed.result);
  const white = displayPlayerName(json.white_player, options.whiteFallback);
  const black = displayPlayerName(json.black_player, options.blackFallback);
  return {
    id: json.id ?? `${options.title}-${Math.random()}`,
    title: options.title,
    white,
    black,
    result,
    resultText: resultLabel(result),
    event: options.event || json.library_event || parsed.headers.Event || 'Chess event',
    site: options.site || parsed.headers.Site || '',
    date: options.date || parsed.headers.Date || '',
    eco: options.eco || json.library_eco || parsed.headers.ECO || '',
    opening: options.opening || json.opening_name || parsed.headers.Opening || '',
    initialFen: parsed.initialFen,
    moves: parsed.moves,
    pgn: json.pgn,
    sourceName: options.sourceName,
    sourceUrl: options.sourceUrl,
    context: options.context,
    forfeit: options.forfeit,
  };
}

interface CorpusBundle {
  files?: Record<string, unknown>;
  pgn60?: string;
  palmaPgn?: string;
}

let bundlePromise: Promise<CorpusBundle | null> | null = null;
let loadedBundle: CorpusBundle | null = null;

function loadCorpusBundle(): Promise<CorpusBundle | null> {
  if (!bundlePromise) {
    bundlePromise = fetch('/data/corpus-bundle.json')
      .then(async (response) => {
        if (!response.ok) return null;
        const bundle = (await response.json()) as CorpusBundle;
        loadedBundle = bundle;
        return bundle;
      })
      .catch(() => null);
  }
  return bundlePromise;
}

/**
 * Single-game loads fetch just their own small JSON file. The combined corpus
 * bundle is only used when it has already been loaded by a bulk view (the
 * corpus browser), so opening one game no longer downloads every game.
 */
async function fetchJson<T>(path: string): Promise<T> {
  if (loadedBundle && loadedBundle.files && path in loadedBundle.files) return loadedBundle.files[path] as T;
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return (await response.json()) as T;
}

export async function loadGameOfTheCentury(): Promise<ReplayGame> {
  const json = await fetchJson<RodeoGameJson>('/data/byrne-fischer-1956.json');
  const game = toReplayGame(json, {
    title: 'Donald Byrne vs Bobby Fischer, 1956',
    whiteFallback: 'Donald Byrne',
    blackFallback: 'Bobby Fischer',
    event: 'Third Lessing J. Rosenwald Trophy Tournament',
    site: 'Marshall Chess Club, New York',
    date: '17 October 1956',
    eco: 'D97',
    opening: 'Grünfeld Defence',
    context:
      'The Game of the Century, played in the third Lessing J. Rosenwald Trophy Tournament at the Marshall Chess Club. Fischer was thirteen and had Black.',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
  });
  game.id = 'byrne-1956';
  return game;
}

function roundFile(matchId: MatchId, round: number): string {
  const match = MATCHES[matchId];
  return `${match.filePattern}${String(round).padStart(2, '0')}.json`;
}

export async function loadMatchGame(matchId: MatchId, round: number): Promise<ReplayGame> {
  const match = MATCHES[matchId];
  if (matchId === '1992') {
    const json = await fetchJson<Rematch1992Json>(roundFile(matchId, round));
    const pgn = rematch1992Pgn(round, json);
    const parsed = parsePgnGame(pgn);
    const result = parseResult(parsed.result);
    const white = displayPlayerName(json.white_player, round % 2 === 1 ? 'Bobby Fischer' : 'Boris Spassky');
    const black = displayPlayerName(json.black_player, round % 2 === 1 ? 'Boris Spassky' : 'Bobby Fischer');
    return {
      id: `1992:${round}`,
      title: `${white} vs ${black}, Game ${round}`,
      white,
      black,
      result,
      resultText: resultLabel(result),
      event: json.library_event ?? match.stage,
      site: rematch1992ShortSite(round),
      date: match.dateLabel,
      eco: json.library_eco ?? parsed.headers.ECO ?? '',
      opening: json.opening_name ?? '',
      initialFen: parsed.initialFen,
      moves: parsed.moves,
      pgn,
      sourceName: match.sourceName,
      sourceUrl: json.source_url ?? match.sourceUrl,
      context: `${match.label}. Game ${round} of ${match.rounds}. The unofficial rematch was played in Yugoslavia while UN sanctions were in force and is kept outside the ${CORPUS_SIZE}-game archive corpus.`,
      round,
    };
  }
  const json = await fetchJson<RodeoGameJson>(roundFile(matchId, round));
  const is1972 = matchId === '1972';
  const meta = is1972 ? ROUND_METADATA_1972[round] : undefined;
  const isForfeit = !!match.forfeitRounds?.includes(round);
  const whiteFallback = matchId === '1972' ? 'Boris Spassky' : 'Bobby Fischer';
  const blackFallback = matchId === '1972' ? 'Bobby Fischer' : match.opponent;
  const whiteName = displayPlayerName(json.white_player, whiteFallback);
  const blackName = displayPlayerName(json.black_player, blackFallback);
  const title = `${whiteName} vs ${blackName}, Game ${round}`;
  const sourceSlug = json.library_slug;
  const sourceUrl = sourceSlug
    ? `https://chess.rodeo/library/games/${sourceSlug}`
    : match.sourceUrl;
  const context = is1972
    ? `${match.label}. Game ${round} of 21. ${isForfeit ? 'The point was awarded to Spassky; the score has no moves.' : 'The move record is reproduced from the library score.'}`
    : `${match.label}. Game ${round} of ${match.rounds}. The complete match is in this archive.`;
  const game = toReplayGame(json, {
    title,
    whiteFallback,
    blackFallback,
    event: is1972 ? 'World Championship 28th' : (json.library_event ?? match.stage),
    site: json.game_url?.includes('reykjavik')
      ? 'Reykjavik'
      : json.library_slug?.includes('vancouver')
        ? 'Vancouver'
        : json.library_slug?.includes('denver')
          ? 'Denver'
          : json.library_slug?.includes('buenos-aires')
            ? 'Buenos Aires'
            : '',
    date: meta?.date ?? match.dateLabel,
    eco: meta?.eco,
    opening: meta?.opening,
    context,
    sourceName: match.sourceName,
    sourceUrl,
    forfeit: isForfeit,
    resultOverride: isForfeit ? '0-1' : undefined,
  });
  if (isForfeit) {
    game.moves = [];
    game.forfeit = true;
  }
  game.id = `${matchId}:${round}`;
  game.round = round;
  return game;
}

export interface MatchLoadResult {
  games: ReplayGame[];
  failures: { round: number; message: string }[];
}

export async function loadMatch(matchId: MatchId): Promise<MatchLoadResult> {
  const match = MATCHES[matchId];
  const rounds = Array.from({ length: match.rounds }, (_, index) => index + 1);
  const settled = await Promise.allSettled(rounds.map((round) => loadMatchGame(matchId, round)));
  const games: ReplayGame[] = [];
  const failures: { round: number; message: string }[] = [];
  settled.forEach((entry, index) => {
    if (entry.status === 'fulfilled') games.push(entry.value);
    else failures.push({ round: index + 1, message: String(entry.reason) });
  });
  return { games, failures };
}

export async function loadLocatorGame(locator: SpecLocator): Promise<ReplayGame> {
  if (locator.kind === 'json') {
    if (locator.path.includes('byrne-fischer')) return loadGameOfTheCentury();
    const json = await fetchJson<RodeoGameJson>(locator.path);
    return toReplayGame(json, {
      title: json.library_event ?? 'Archive game',
      whiteFallback: 'White',
      blackFallback: 'Black',
      event: json.library_event ?? '',
      site: '',
      date: '',
      context: 'Verified PGN from the archive corpus.',
      sourceName: 'chess.rodeo library',
      sourceUrl: locator.sourceUrl ?? '',
    });
  }
  return loadMatchGame(locator.match, locator.round);
}

export interface CollectionGame extends ReplayGame {}

function titleForCollectionGame(index: number, white: string, black: string, event: string, year: string): string {
  const base = `${white} vs ${black}`;
  return `${base}${event ? `, ${event}` : ''}${year ? ` (${year})` : ''}`;
}

let sixtyPromise: Promise<CollectionGame[]> | null = null;

export function loadMemorableSixty(): Promise<CollectionGame[]> {
  if (!sixtyPromise) {
    sixtyPromise = (async () => {
      const bundle = await loadCorpusBundle();
      let pgn = bundle?.pgn60;
      if (typeof pgn !== 'string' || pgn.length === 0) {
        const response = await fetch('/data/fischer-memorable-60.pgn');
        if (!response.ok) throw new Error('The 60-game PGN could not be loaded.');
        pgn = await response.text();
      }
      const parsed = parsePgnCollection(pgn);
      return parsed.map((game, index) => {
        const white = displayPlayerName(game.headers.White, 'White');
        const black = displayPlayerName(game.headers.Black, 'Black');
        const event = game.headers.Event ?? '';
        const year = (game.headers.Date ?? '').slice(0, 4).replace(/\?/g, '') || '—';
        const result = game.result;
        return {
          id: `mb60-${index + 1}`,
          title: titleForCollectionGame(index + 1, white, black, event, year),
          white,
          black,
          result,
          resultText: resultLabel(result),
          event,
          site: game.headers.Site ?? '',
          date: game.headers.Date ?? '',
          eco: game.headers.ECO ?? '',
          opening: '',
          initialFen: game.initialFen,
          moves: game.moves as ReplayMove[],
          pgn: '',
          sourceName: 'Fischer, My 60 Memorable Games (1969); PGN transcription via ChessPGN',
          sourceUrl: 'https://github.com/brianerdelyi/ChessPGN',
          context:
            'A game from Bobby Fischer’s My 60 Memorable Games (Simon & Schuster, 1969). The move record is read from the ChessPGN transcription; the book commentary is not reproduced here.',
        };
      });
    })().catch((error: unknown) => {
      sixtyPromise = null;
      throw error;
    });
  }
  return sixtyPromise;
}

let fullCorpusPromise: Promise<ReplayGame[]> | null = null;

const PALMA_MONTHS = [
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

function formatPalmaDate(value: string | undefined): string {
  const match = (value ?? '').match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!match) return value ?? '1970';
  const month = PALMA_MONTHS[Number(match[2]) - 1] ?? '';
  return `${Number(match[3])} ${month} ${match[1]}`.trim();
}

let palmaPromise: Promise<ReplayGame[]> | null = null;

/**
 * The 1970 Palma de Mallorca Interzonal is stored as one PGN collection from
 * OlimpBase. Only Fischer's 23 games are kept; round 23 against Panno was
 * awarded without play and is added as a forfeit if the PGN omits its moves.
 */
export function loadPalma1970(): Promise<ReplayGame[]> {
  if (!palmaPromise) {
    palmaPromise = (async () => {
      const bundle = await loadCorpusBundle();
      let pgn = bundle?.palmaPgn;
      if (typeof pgn !== 'string' || pgn.length === 0) {
        const response = await fetch('/data/palma-1970-interzonal.pgn');
        if (!response.ok) throw new Error('The 1970 Interzonal PGN could not be loaded.');
        pgn = await response.text();
      }
      const parsed = parsePgnCollection(pgn);
      const games: ReplayGame[] = [];
      for (const entry of parsed) {
        const whiteRaw = entry.headers.White ?? '';
        const blackRaw = entry.headers.Black ?? '';
        if (!/fischer/i.test(`${whiteRaw} ${blackRaw}`)) continue;
        const round = Number.parseInt(entry.headers.Round ?? '0', 10);
        if (!round) continue;
        const white = displayPlayerName(whiteRaw, 'White');
        const black = displayPlayerName(blackRaw, 'Black');
        games.push({
          id: `palma-1970:${round}`,
          title: `${white} vs ${black}, Round ${round}`,
          white,
          black,
          result: entry.result,
          resultText: resultLabel(entry.result),
          event: 'Palma de Mallorca Interzonal',
          site: 'Palma de Mallorca, Spain',
          date: formatPalmaDate(entry.headers.Date),
          eco: entry.headers.ECO ?? '',
          opening: '',
          initialFen: entry.initialFen,
          moves: entry.moves,
          pgn: '',
          sourceName: 'OlimpBase: Interzonal, Palma de Mallorca 1970',
          sourceUrl: 'https://olimpbase.org/ind-wcc/wc1972-iz.html',
          context:
            'Palma de Mallorca Interzonal, 9 November – 13 December 1970. Fischer scored 18½/23 and advanced to the 1971 Candidates.',
          round,
        });
      }
      if (!games.some((game) => game.round === 23)) {
        games.push({
          id: 'palma-1970:23',
          title: 'Bobby Fischer vs Oscar Panno, Round 23',
          white: 'Bobby Fischer',
          black: 'Oscar Panno',
          result: '1-0',
          resultText: 'White won',
          event: 'Palma de Mallorca Interzonal',
          site: 'Palma de Mallorca, Spain',
          date: '12 December 1970',
          eco: '',
          opening: 'Forfeit (no moves)',
          initialFen: INITIAL_FEN,
          moves: [],
          pgn: '',
          sourceName: 'OlimpBase: Interzonal, Palma de Mallorca 1970',
          sourceUrl: 'https://olimpbase.org/ind-wcc/wc1972-iz.html',
          context:
            'Palma de Mallorca Interzonal, Round 23. The game against Oscar Panno was awarded to Fischer without play and has no moves.',
          forfeit: true,
          round: 23,
        });
      }
      games.sort((a, b) => (a.round ?? 0) - (b.round ?? 0));
      return games;
    })().catch((error: unknown) => {
      palmaPromise = null;
      throw error;
    });
  }
  return palmaPromise;
}

export function loadFullCorpus(): Promise<ReplayGame[]> {
  if (!fullCorpusPromise) {
    fullCorpusPromise = (async () => {
      await loadCorpusBundle();
      const [sixty, byrne, palma, match1972, taimanov, larsen, petrosian] = await Promise.allSettled([
        loadMemorableSixty(),
        loadGameOfTheCentury(),
        loadPalma1970(),
        loadMatch('1972'),
        loadMatch('taimanov-1971'),
        loadMatch('larsen-1971'),
        loadMatch('petrosian-1971'),
      ]);
      const games: ReplayGame[] = [];
      if (sixty.status === 'fulfilled') games.push(...sixty.value);
      if (byrne.status === 'fulfilled') games.push(byrne.value);
      if (palma.status === 'fulfilled') games.push(...palma.value);
      for (const result of [match1972, taimanov, larsen, petrosian]) {
        if (result.status === 'fulfilled') games.push(...result.value.games);
      }
      if (games.length === 0) throw new Error('No verified archive games could be loaded.');
      return games;
    })().catch((error: unknown) => {
      fullCorpusPromise = null;
      throw error;
    });
  }
  return fullCorpusPromise;
}

export function sideOfFischer(game: ReplayGame): 'white' | 'black' {
  return game.white.toLowerCase().includes('fischer') ? 'white' : 'black';
}
