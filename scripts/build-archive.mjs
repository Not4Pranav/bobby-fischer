import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { makeFen } from 'chessops/fen';
import { parsePgn, startingPosition } from 'chessops/pgn';
import { makeSanAndPlay, parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { MATCHES } from '../src/data/catalog.ts';
import { rematch1992Pgn, rematch1992Site } from '../src/features/chess/match1992.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC_DIR, 'data', 'archive');
const ZIP_PATH = path.join(ROOT, 'sources', 'pgnmentor', 'Fischer.zip');

const PGNMENTOR_SOURCE = {
  name: 'PGN Mentor: Fischer.zip (827-game career collection)',
  url: 'https://pgnmentor.com/players/Fischer.zip',
};

const SET_LABELS = {
  m60: 'My 60 Memorable Games (1969)',
  byrne: 'Byrne–Fischer, New York 1956',
  palma: 'Palma de Mallorca Interzonal 1970',
  'taimanov-1971': 'Candidates Quarter-Final 1971',
  'larsen-1971': 'Candidates Semi-Final 1971',
  'petrosian-1971': 'Candidates Final 1971',
  '1972': 'World Championship 1972',
  '1992': 'Fischer–Spassky rematch 1992 (unofficial)',
};

function publicFile(relative) {
  return path.join(PUBLIC_DIR, relative.replace(/^\//, ''));
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function cleanText(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function normalisePersonName(raw) {
  let s = cleanText(raw);
  if (!s || /^\?+$/.test(s)) return 'Unknown player';
  if (s.includes(',')) {
    const [last, ...rest] = s.split(',');
    s = `${rest.join(',').trim()} ${last.trim()}`.trim();
  }
  s = cleanText(s);
  if (/\bfischer\b/i.test(s) && /^robert\b/i.test(s)) return 'Bobby Fischer';
  if (/^spassky\b/i.test(s)) return 'Boris Spassky';
  return s;
}

function lastName(name) {
  const parts = name.split(/\s+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : 'player';
}

function slugify(input, max = 48) {
  const base = String(input ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[øØ]/g, 'o')
    .replace(/[łŁ]/g, 'l')
    .replace(/[đĐ]/g, 'd')
    .replace(/ß/g, 'ss')
    .replace(/[æÆ]/g, 'ae')
    .replace(/[œŒ]/g, 'oe')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const cut = base.slice(0, max).replace(/-+$/g, '');
  return cut || 'item';
}

function shortHash(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 12);
}

function cleanEventName(raw) {
  const s = cleanText(raw);
  if (!s || /^\?+$/.test(s) || /^(unknown|n\/a)$/i.test(s)) return '';
  return s;
}

function parseDate(raw, eventName) {
  const s = cleanText(raw);
  let match = s.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return {
      date: `${year}.${pad2(month)}.${pad2(day)}`,
      year,
      month,
      day,
      sortDate: year * 10000 + month * 100 + day,
    };
  }
  match = s.match(/^(\d{4})[.\-/](\d{1,2})[.\-/]\?\?$/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    return { date: `${year}.${pad2(month)}.??`, year, month, day: null, sortDate: year * 10000 + month * 100 };
  }
  match = `${s} ${cleanText(eventName)}`.match(/\b(1[89]\d{2}|20\d{2})\b/);
  if (match) {
    const year = Number(match[1]);
    return { date: `${year}.??.??`, year, month: null, day: null, sortDate: year * 10000 };
  }
  return null;
}

function headersOf(game) {
  return Object.fromEntries(game.headers.entries());
}

function replayGame(game) {
  let start;
  try {
    start = startingPosition(game.headers).unwrap();
  } catch (error) {
    return { ok: false, reason: `invalid starting position (${error instanceof Error ? error.message : String(error)})` };
  }
  const initialFen = makeFen(start.toSetup());
  const pos = start.clone();
  const san = [];
  const uci = [];
  for (const node of game.moves.mainline()) {
    const move = parseSan(pos, node.san);
    if (!move) {
      return { ok: false, reason: `illegal SAN "${node.san}" at ply ${san.length + 1}` };
    }
    let played;
    try {
      played = makeSanAndPlay(pos, move);
    } catch (error) {
      return { ok: false, reason: `could not play "${node.san}" at ply ${san.length + 1}` };
    }
    san.push(played);
    uci.push(makeUci(move));
  }
  return { ok: true, initialFen, san, uci };
}

function fischerIsWhite(game) {
  return /fischer/i.test(game.white);
}

function outcomeForFischer(game) {
  if (game.result === '1/2-1/2') return 'draw';
  if (game.result === '1-0') return fischerIsWhite(game) ? 'win' : 'loss';
  if (game.result === '0-1') return fischerIsWhite(game) ? 'loss' : 'win';
  return 'unknown';
}

function normaliseResult(raw) {
  const s = cleanText(raw);
  if (s === '1-0' || s === '0-1' || s === '1/2-1/2') return s;
  return null;
}

function moveHash(uci) {
  return shortHash(`moves:${uci.join(' ')}`);
}

async function loadCuratedGames() {
  const entries = [];

  function pushFromGame({
    game,
    key,
    set,
    sourceName,
    sourceUrl,
    allowEmpty = false,
    override = {},
    unofficial = false,
    fixedYear = null,
  }) {
    const headers = headersOf(game);
    const white = normalisePersonName(headers.White);
    const black = normalisePersonName(headers.Black);
    const replayed = replayGame(game);
    if (!replayed.ok) {
      entries.push({ ok: false, key, set, reason: replayed.reason });
      return;
    }
    if (replayed.san.length === 0 && !allowEmpty) {
      entries.push({ ok: false, key, set, reason: 'no moves' });
      return;
    }
    const result = normaliseResult(headers.Result);
    if (!result) {
      entries.push({ ok: false, key, set, reason: 'missing result' });
      return;
    }
    const eventName = override.event ?? (cleanEventName(headers.Event) || 'Unattributed event');
    const dateInfo = parseDate(override.date ?? headers.Date, `${eventName} ${fixedYear ?? ''}`);
    if (!dateInfo) {
      entries.push({ ok: false, key, set, reason: 'missing date' });
      return;
    }
    const roundRaw = override.round ?? headers.Round;
    const roundNumber = Number.parseInt(String(roundRaw ?? ''), 10);
    entries.push({
      ok: true,
      curatedKey: key,
      set,
      white,
      black,
      result,
      event: eventName,
      site: cleanText(override.site ?? headers.Site).replace(/^\?+$/, ''),
      date: dateInfo.date,
      year: dateInfo.year,
      sortDate: dateInfo.sortDate,
      eco: cleanText(override.eco ?? headers.ECO).toUpperCase().replace(/^\?+$/, ''),
      opening: cleanText(override.opening ?? headers.Opening),
      round: Number.isFinite(roundNumber) ? roundNumber : null,
      initialFen: replayed.initialFen,
      san: replayed.san,
      uci: replayed.uci,
      hash: replayed.san.length > 0 ? moveHash(replayed.uci) : `empty:${key}`,
      sourceName,
      sourceUrl,
      unofficial,
      sourceSets: [set],
    });
  }

  // My 60 Memorable Games (ChessPGN transcription)
  try {
    const sixty = parsePgn(await readFile(publicFile('/data/fischer-memorable-60.pgn'), 'utf8'));
    sixty.forEach((game, index) =>
      pushFromGame({
        game,
        key: `mb60-${index + 1}`,
        set: 'm60',
        sourceName: 'Fischer, My 60 Memorable Games (1969); PGN transcription via ChessPGN',
        sourceUrl: 'https://github.com/brianerdelyi/ChessPGN',
      }),
    );
  } catch (error) {
    console.warn(`Curated set M60 skipped: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Byrne–Fischer 1956
  try {
    const byrne = JSON.parse(await readFile(publicFile('/data/byrne-fischer-1956.json'), 'utf8'));
    const games = parsePgn(String(byrne.pgn ?? ''));
    if (games[0]) {
      pushFromGame({
        game: games[0],
        key: 'byrne-1956',
        set: 'byrne',
        sourceName: 'chess.rodeo library',
        sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
        override: {
          event: 'Third Lessing J. Rosenwald Trophy Tournament',
          site: 'Marshall Chess Club, New York',
          date: '1956.10.17',
          eco: 'D97',
          opening: 'Grünfeld Defence',
          round: '8',
        },
      });
    }
  } catch (error) {
    console.warn(`Curated set Byrne skipped: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Palma 1970 Interzonal (OlimpBase)
  try {
    const palma = parsePgn(await readFile(publicFile('/data/palma-1970-interzonal.pgn'), 'utf8'));
    let count = 0;
    for (const game of palma) {
      const headers = headersOf(game);
      if (!/fischer/i.test(`${headers.White ?? ''} ${headers.Black ?? ''}`)) continue;
      const round = Number.parseInt(String(headers.Round ?? ''), 10);
      count += 1;
      pushFromGame({
        game,
        key: `palma-1970:${Number.isFinite(round) ? round : count}`,
        set: 'palma',
        sourceName: 'OlimpBase: Interzonal, Palma de Mallorca 1970',
        sourceUrl: 'https://olimpbase.org/ind-wcc/wc1972-iz.html',
        override: {
          event: 'Palma de Mallorca Interzonal',
          site: 'Palma de Mallorca, Spain',
          date: round === 23 ? '1970.12.12' : undefined,
          round: Number.isFinite(round) ? round : undefined,
        },
        allowEmpty: round === 23,
        fixedYear: 1970,
      });
    }
  } catch (error) {
    console.warn(`Curated set Palma skipped: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Candidates matches 1971 (chess.rodeo JSON)
  const matchSets = [
    ['taimanov-1971', 'taimanov-1971', 1971],
    ['larsen-1971', 'larsen-1971', 1971],
    ['petrosian-1971', 'petrosian-1971', 1971],
    ['1972', '1972', 1972],
  ];
  for (const [setId, matchId, year] of matchSets) {
    const match = MATCHES[matchId];
    for (let round = 1; round <= match.rounds; round += 1) {
      try {
        const json = JSON.parse(
          await readFile(publicFile(`${match.filePattern}${pad2(round)}.json`), 'utf8'),
        );
        const games = parsePgn(String(json.pgn ?? ''));
        if (!games[0]) continue;
        pushFromGame({
          game: games[0],
          key: `${matchId}:${round}`,
          set: setId,
          sourceName: match.sourceName,
          sourceUrl: match.sourceUrl,
          allowEmpty: !!match.forfeitRounds?.includes(round),
          fixedYear: year,
          override: {
            event: match.label,
            site: match.site,
            date: matchId === '1972' ? undefined : match.dateLabel,
            round: String(round),
          },
        });
      } catch (error) {
        entries.push({
          ok: false,
          key: `${matchId}:${round}`,
          set: setId,
          reason: `could not read ${matchId} round ${round}: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    }
  }

  // 1992 unofficial rematch (Mark Weeks archive; movetext JSON)
  for (let round = 1; round <= 30; round += 1) {
    try {
      const json = JSON.parse(await readFile(publicFile(`/data/games/1992-r${pad2(round)}.json`), 'utf8'));
      const games = parsePgn(rematch1992Pgn(round, json));
      if (!games[0]) continue;
      pushFromGame({
        game: games[0],
        key: `1992:${round}`,
        set: '1992',
        sourceName: 'Mark Weeks, World Chess Championship archive',
        sourceUrl: json.source_url ?? MATCHES['1992'].sourceUrl,
        unofficial: true,
        fixedYear: 1992,
        override: {
          event: 'Fischer–Spassky rematch (unofficial)',
          site: rematch1992Site(round),
          date: '1992.??.??',
          round: String(round),
        },
      });
    } catch (error) {
      entries.push({
        ok: false,
        key: `1992:${round}`,
        set: '1992',
        reason: `could not read 1992 round ${round}: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }

  return entries;
}

function makeEventId(year, eventName) {
  return `${year}-${slugify(eventName, 56)}`;
}

async function main() {
  const skipped = [];
  let pgnGamesRead = 0;
  let pgnFiles = 0;

  const curatedEntries = await loadCuratedGames();
  const curatedOk = curatedEntries.filter((entry) => entry.ok);
  const curatedByHash = new Map();
  for (const entry of curatedOk) {
    if (entry.san.length === 0) continue;
    if (!curatedByHash.has(entry.hash)) curatedByHash.set(entry.hash, entry);
  }
  const matchedCuratedKeys = new Set();

  const games = [];
  const seenPgnHashes = new Map();

  // --- PGN Mentor career collection -------------------------------------
  let zipPgns = [];
  const pgnSourcePath = path.join(ROOT, 'sources', 'pgnmentor', 'Fischer.pgn');
  try {
    const text = await readFile(pgnSourcePath, 'utf8');
    zipPgns = [{ name: 'Fischer.pgn', text: text.replace(/^\uFEFF/, '') }];
  } catch {
    try {
      const zip = unzipSync(new Uint8Array(await readFile(ZIP_PATH)));
      zipPgns = Object.entries(zip)
        .filter(([name]) => name.toLowerCase().endsWith('.pgn'))
        .map(([name, bytes]) => ({ name, text: new TextDecoder().decode(bytes).replace(/^\uFEFF/, '') }));
    } catch (error) {
      skipped.push({
        source: 'pgnmentor',
        index: 0,
        reason: `could not read sources/pgnmentor/Fischer.pgn or Fischer.zip (${error instanceof Error ? error.message : String(error)})`,
      });
    }
  }

  for (const file of zipPgns) {
    pgnFiles += 1;
    let parsed;
    try {
      parsed = parsePgn(file.text);
    } catch (error) {
      skipped.push({
        source: file.name,
        index: 0,
        reason: `PGN parse failed (${error instanceof Error ? error.message : String(error)})`,
      });
      continue;
    }
    for (let index = 0; index < parsed.length; index += 1) {
      pgnGamesRead += 1;
      const game = parsed[index];
      const headers = headersOf(game);
      const white = normalisePersonName(headers.White);
      const black = normalisePersonName(headers.Black);
      const label = `PGN Mentor ${file.name} game ${index + 1} (${white} vs ${black})`;
      if (!/fischer/i.test(`${white} ${black}`)) {
        skipped.push({ source: file.name, index: index + 1, reason: `${label}: Fischer is not a player` });
        continue;
      }
      const result = normaliseResult(headers.Result);
      if (!result) {
        skipped.push({ source: file.name, index: index + 1, reason: `${label}: missing or unknown result` });
        continue;
      }
      const replayed = replayGame(game);
      if (!replayed.ok) {
        skipped.push({ source: file.name, index: index + 1, reason: `${label}: ${replayed.reason}` });
        continue;
      }
      if (replayed.san.length === 0) {
        skipped.push({ source: file.name, index: index + 1, reason: `${label}: no moves` });
        continue;
      }
      const hash = moveHash(replayed.uci);
      if (seenPgnHashes.has(hash)) {
        skipped.push({
          source: file.name,
          index: index + 1,
          reason: `${label}: duplicate of PGN Mentor game ${seenPgnHashes.get(hash)}`,
        });
        continue;
      }
      seenPgnHashes.set(hash, `${file.name}#${index + 1}`);

      const curated = curatedByHash.get(hash);
      const pgnEvent = cleanEventName(headers.Event);
      const pgnSite = cleanText(headers.Site).replace(/^\?+$/, '');
      const dateInfo = curated?.date
        ? { date: curated.date, year: curated.year, sortDate: curated.sortDate }
        : parseDate(headers.Date, pgnEvent);
      if (!dateInfo) {
        skipped.push({ source: file.name, index: index + 1, reason: `${label}: missing date` });
        continue;
      }
      if (curated) matchedCuratedKeys.add(curated.curatedKey);
      const eventName = curated?.event ?? (pgnEvent || 'Unattributed event');
      const roundRaw = curated?.round ?? headers.Round;
      const roundNumber = Number.parseInt(String(roundRaw ?? ''), 10);
      games.push({
        curatedKey: curated?.curatedKey ?? null,
        provenance: curated ? 'multi-source' : 'single-source',
        sourceSets: curated ? ['pgnmentor', curated.set] : ['pgnmentor'],
        sources: [
          PGNMENTOR_SOURCE,
          ...(curated ? [{ name: curated.sourceName, url: curated.sourceUrl }] : []),
        ],
        white: curated?.white ?? white,
        black: curated?.black ?? black,
        result,
        event: eventName,
        site: curated?.site || pgnSite,
        date: dateInfo.date,
        year: dateInfo.year,
        sortDate: dateInfo.sortDate,
        eco: curated?.eco || cleanText(headers.ECO).toUpperCase().replace(/^\?+$/, ''),
        opening: curated?.opening || cleanText(headers.Opening),
        round: curated?.round ?? (Number.isFinite(roundNumber) ? roundNumber : null),
        initialFen: curated?.initialFen ?? replayed.initialFen,
        san: curated?.san ?? replayed.san,
        uci: curated?.uci ?? replayed.uci,
        hash,
        unofficial:
          !!curated?.unofficial || (dateInfo.year === 1992 && /spassky/i.test(`${white} ${black}`)),
      });
    }
  }

  // --- Curated games the PGN Mentor file did not contain ----------------
  let curatedOnly = 0;
  for (const entry of curatedOk) {
    if (entry.san.length > 0 && matchedCuratedKeys.has(entry.curatedKey)) continue;
    const already = games.some(
      (game) =>
        (game.curatedKey && game.curatedKey === entry.curatedKey) ||
        (entry.san.length > 0 && game.hash === entry.hash),
    );
    if (already) continue;
    curatedOnly += 1;
    matchedCuratedKeys.add(entry.curatedKey);
    games.push({
      curatedKey: entry.curatedKey,
      provenance: 'curated-only',
      sourceSets: [entry.set],
      sources: [{ name: entry.sourceName, url: entry.sourceUrl }],
      white: entry.white,
      black: entry.black,
      result: entry.result,
      event: entry.event,
      site: entry.site,
      date: entry.date,
      year: entry.year,
      sortDate: entry.sortDate,
      eco: entry.eco,
      opening: entry.opening,
      round: entry.round,
      initialFen: entry.initialFen,
      san: entry.san,
      uci: entry.uci,
      hash: entry.hash,
      unofficial: entry.unofficial,
    });
  }
  for (const entry of curatedEntries.filter((item) => !item.ok)) {
    skipped.push({ source: `curated:${entry.set}`, index: 0, reason: `curated ${entry.key}: ${entry.reason}` });
  }

  // --- Stable ids and slugs --------------------------------------------
  games.sort(
    (a, b) =>
      a.sortDate - b.sortDate ||
      a.event.localeCompare(b.event) ||
      (a.round ?? 0) - (b.round ?? 0) ||
      a.white.localeCompare(b.white) ||
      a.hash.localeCompare(b.hash),
  );
  const usedIds = new Set();
  const usedSlugs = new Set();
  for (const game of games) {
    const baseId = game.san.length > 0 ? `g-${game.hash.slice(0, 10)}` : `g-${shortHash(game.curatedKey ?? game.event).slice(0, 10)}`;
    let id = baseId;
    let counter = 2;
    while (usedIds.has(id)) id = `${baseId}-${counter++}`;
    usedIds.add(id);
    game.id = id;

    const whiteLast = slugify(lastName(game.white), 18);
    const blackLast = slugify(lastName(game.black), 18);
    const baseSlug = `${game.year}-${whiteLast}-${blackLast}-${game.hash.slice(0, 5)}`;
    let slug = baseSlug;
    counter = 2;
    while (usedSlugs.has(slug)) slug = `${baseSlug}-${counter++}`;
    usedSlugs.add(slug);
    game.slug = slug;
    game.eventId = makeEventId(game.year, game.event);
    game.eventName = game.event;
    game.fischerColor = fischerIsWhite(game) ? 'white' : 'black';
    game.outcome = outcomeForFischer(game);
  }

  // --- Events -----------------------------------------------------------
  const eventMap = new Map();
  for (const game of games) {
    let event = eventMap.get(game.eventId);
    if (!event) {
      event = {
        id: game.eventId,
        name: game.eventName,
        year: game.year,
        site: game.site || '',
        sites: new Map(),
        minSortDate: game.sortDate,
        maxSortDate: game.sortDate,
        games: [],
      };
      eventMap.set(game.eventId, event);
    }
    event.games.push(game);
    if (game.site) event.sites.set(game.site, (event.sites.get(game.site) ?? 0) + 1);
    event.minSortDate = Math.min(event.minSortDate, game.sortDate);
    event.maxSortDate = Math.max(event.maxSortDate, game.sortDate);
  }

  const events = [];
  for (const event of eventMap.values()) {
    const site = Array.from(event.sites.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? event.site;
    let wins = 0;
    let draws = 0;
    let losses = 0;
    let unofficial = 0;
    let multiSource = 0;
    const officialGames = event.games.filter((game) => !game.unofficial);
    for (const game of event.games) {
      if (game.outcome === 'win') wins += 1;
      else if (game.outcome === 'draw') draws += 1;
      else if (game.outcome === 'loss') losses += 1;
      if (game.unofficial) unofficial += 1;
      if (game.provenance === 'multi-source') multiSource += 1;
    }
    const summary = {
      id: event.id,
      name: event.name,
      year: event.year,
      site,
      minDate: event.minSortDate,
      maxDate: event.maxSortDate,
      games: event.games.length,
      wins,
      draws,
      losses,
      points: wins + draws / 2,
      unofficial: officialGames.length === 0,
      curated: event.games.some((game) => game.curatedKey !== null),
      multiSource,
    };
    events.push(summary);
  }
  events.sort((a, b) => a.minDate - b.minDate || a.name.localeCompare(b.name));

  // --- Index files -------------------------------------------------------
  const gameSummary = (game) => ({
    id: game.id,
    slug: game.slug,
    white: game.white,
    black: game.black,
    result: game.result,
    event: game.eventName,
    eventId: game.eventId,
    site: game.site,
    date: game.date,
    year: game.year,
    sortDate: game.sortDate,
    round: game.round,
    eco: game.eco,
    opening: game.opening,
    plies: game.san.length,
    initialFen: game.initialFen,
    fischerColor: game.fischerColor,
    outcome: game.outcome,
    provenance: game.provenance,
    sourceSets: game.sourceSets,
    sources: game.sources,
    unofficial: game.unofficial,
    curatedKey: game.curatedKey,
  });

  const index = games.map(gameSummary);
  const eventSummaries = events.map((event) => ({ ...event, href: `/events/${event.id}` }));

  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(path.join(OUT_DIR, 'events'), { recursive: true });

  await writeFile(path.join(OUT_DIR, 'games-index.json'), JSON.stringify(index));
  await writeFile(path.join(OUT_DIR, 'events.json'), JSON.stringify(eventSummaries));

  for (const event of eventMap.values()) {
    const summary = events.find((item) => item.id === event.id);
    await writeFile(
      path.join(OUT_DIR, 'events', `${event.id}.json`),
      JSON.stringify({
        event: summary,
        games: event.games.map((game) => ({
          ...gameSummary(game),
          moves: game.san,
        })),
      }),
    );
  }

  // --- Career statistics (official games only) ---------------------------
  const officialGames = games.filter((game) => !game.unofficial);
  const unofficialGames = games.filter((game) => game.unofficial);
  const tally = (list) => {
    const result = { games: list.length, wins: 0, draws: 0, losses: 0, plies: 0, points: 0 };
    for (const game of list) {
      if (game.outcome === 'win') result.wins += 1;
      else if (game.outcome === 'draw') result.draws += 1;
      else if (game.outcome === 'loss') result.losses += 1;
      result.plies += game.san.length;
    }
    result.points = result.wins + result.draws / 2;
    return result;
  };

  const yearMap = new Map();
  const opponentMap = new Map();
  const ecoMap = new Map();
  const openingNameMap = new Map();
  const firstMoveMap = new Map();
  const colourMap = {
    white: { games: 0, wins: 0, draws: 0, losses: 0 },
    black: { games: 0, wins: 0, draws: 0, losses: 0 },
  };
  for (const game of officialGames) {
    const yearRow =
      yearMap.get(game.year) ?? { year: game.year, games: 0, wins: 0, draws: 0, losses: 0, plies: 0, points: 0 };
    yearRow.games += 1;
    yearRow.plies += game.san.length;
    if (game.outcome === 'win') yearRow.wins += 1;
    else if (game.outcome === 'draw') yearRow.draws += 1;
    else if (game.outcome === 'loss') yearRow.losses += 1;
    yearRow.points = yearRow.wins + yearRow.draws / 2;
    yearMap.set(game.year, yearRow);

    const opponent = game.fischerColor === 'white' ? game.black : game.white;
    const opponentRow = opponentMap.get(opponent) ?? { name: opponent, games: 0, wins: 0, draws: 0, losses: 0 };
    opponentRow.games += 1;
    if (game.outcome === 'win') opponentRow.wins += 1;
    else if (game.outcome === 'draw') opponentRow.draws += 1;
    else if (game.outcome === 'loss') opponentRow.losses += 1;
    opponentMap.set(opponent, opponentRow);

    if (game.eco) {
      const key = game.eco.slice(0, 3).toUpperCase();
      ecoMap.set(key, (ecoMap.get(key) ?? 0) + 1);
    }
    if (game.opening) openingNameMap.set(game.opening, (openingNameMap.get(game.opening) ?? 0) + 1);

    colourMap[game.fischerColor].games += 1;
    if (game.outcome === 'win') colourMap[game.fischerColor].wins += 1;
    else if (game.outcome === 'draw') colourMap[game.fischerColor].draws += 1;
    else if (game.outcome === 'loss') colourMap[game.fischerColor].losses += 1;

    if (game.fischerColor === 'white' && game.san[0]) {
      const san = game.san[0].replace(/[+#!?]+$/g, '');
      firstMoveMap.set(san, (firstMoveMap.get(san) ?? 0) + 1);
    }
  }

  const byCount = (map) =>
    Array.from(map.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));

  const stats = {
    source: 'Career archive generated from PGN Mentor (827-game Fischer collection) cross-checked against the curated sets.',
    generatedFrom: {
      pgnFiles,
      pgnGamesRead,
      included: games.length,
      skipped: skipped.length,
    },
    totals: {
      all: tally(games),
      official: tally(officialGames),
      unofficial: tally(unofficialGames),
    },
    years: Array.from(yearMap.values()).sort((a, b) => a.year - b.year),
    colours: colourMap,
    opponents: Array.from(opponentMap.values())
      .sort((a, b) => b.games - a.games || a.name.localeCompare(b.name))
      .slice(0, 40),
    openings: byCount(ecoMap)
      .slice(0, 24)
      .map((entry) => ({ eco: entry.key, count: entry.count })),
    openingNames: byCount(openingNameMap)
      .slice(0, 20)
      .map((entry) => ({ name: entry.key, count: entry.count })),
    firstMoves: byCount(firstMoveMap)
      .slice(0, 12)
      .map((entry) => ({ san: entry.key, count: entry.count })),
    events: eventSummaries.length,
    provenance: {
      multiSource: games.filter((game) => game.provenance === 'multi-source').length,
      singleSource: games.filter((game) => game.provenance === 'single-source').length,
      curatedOnly: games.filter((game) => game.provenance === 'curated-only').length,
    },
  };
  await writeFile(path.join(OUT_DIR, 'stats.json'), JSON.stringify(stats));

  // --- Opening explorer data ---------------------------------------------
  const openingGames = games
    .filter((game) => !game.unofficial && game.san.length > 0)
    .map((game) => ({
      id: game.id,
      slug: game.slug,
      title: `${game.white} vs ${game.black}, ${game.eventName}`,
      white: game.white,
      black: game.black,
      result: game.result,
      sourceUrl: game.sources[0]?.url ?? '',
      moves: game.san.slice(0, 20),
    }));
  await writeFile(path.join(OUT_DIR, 'openings.json'), JSON.stringify(openingGames));

  // --- Search index ------------------------------------------------------
  const searchIndex = [];
  for (const game of games) {
    searchIndex.push({
      id: `game:${game.id}`,
      type: 'game',
      title: `${game.white} vs ${game.black}`,
      meta: `${game.eventName}${game.year ? ` · ${game.year}` : ''}${game.eco ? ` · ${game.eco}` : ''} · ${game.result}`,
      href: `/games/g/${game.slug}`,
      text: [
        game.white,
        game.black,
        game.eventName,
        game.site,
        String(game.year),
        game.eco,
        game.opening,
        game.result,
        game.curatedKey ?? '',
        game.sourceSets.join(' '),
      ]
        .join(' ')
        .toLowerCase(),
    });
  }
  for (const event of eventSummaries) {
    searchIndex.push({
      id: `event:${event.id}`,
      type: 'event',
      title: event.name,
      meta: `${event.year}${event.site ? ` · ${event.site}` : ''} · ${event.games} game${event.games === 1 ? '' : 's'}`,
      href: `/events/${event.id}`,
      text: `${event.name} ${event.site} ${event.year} event tournament`.toLowerCase(),
    });
  }

  // --- Optional editorial data (documents, timeline, notes) --------------
  let documents = [];
  try {
    const mod = await import('../src/data/documents.ts');
    documents = mod.ARCHIVE_DOCUMENTS ?? [];
  } catch {
    documents = [];
  }
  let timeline = [];
  try {
    const mod = await import('../src/data/timeline.ts');
    timeline = mod.LIFE_TIMELINE ?? [];
  } catch {
    timeline = [];
  }
  let gameNotes = {};
  try {
    const mod = await import('../src/data/gameNotes.ts');
    gameNotes = mod.GAME_NOTES ?? {};
  } catch {
    gameNotes = {};
  }

  const askIndex = [];
  const docsText = (doc) =>
    `${doc.title}. ${doc.date ?? ''}. ${doc.summary ?? ''} ${(doc.transcription ?? []).join(' ')} ${doc.note ?? ''}`.trim();

  for (const doc of documents) {
    searchIndex.push({
      id: `document:${doc.id}`,
      type: 'document',
      title: doc.title,
      meta: `${doc.date ?? 'Document'} · Documents`,
      href: `/documents#${doc.id}`,
      text: docsText(doc).toLowerCase(),
    });
    askIndex.push({
      id: `doc:${doc.id}`,
      kind: 'document',
      title: doc.title,
      href: `/documents#${doc.id}`,
      text: docsText(doc),
    });
  }
  for (const milestone of timeline) {
    askIndex.push({
      id: `milestone:${milestone.id}`,
      kind: 'milestone',
      title: `${milestone.year} — ${milestone.title}`,
      href: `/biography/${milestone.id}`,
      text: `${milestone.year}. ${milestone.title}. ${milestone.summary} ${(milestone.body ?? []).join(' ')}`,
    });
  }
  const gamesByCuratedKey = new Map();
  for (const game of games) {
    if (!game.curatedKey) continue;
    gamesByCuratedKey.set(game.curatedKey, game);
    const matchKey = game.curatedKey.match(/^(taimanov|larsen|petrosian)-1971:(\d+)$/);
    if (matchKey) gamesByCuratedKey.set(`1971:${matchKey[1]}:${matchKey[2]}`, game);
  }
  for (const [key, notes] of Object.entries(gameNotes)) {
    const game = gamesByCuratedKey.get(key);
    if (!game) continue;
    const noteText = (notes ?? [])
      .map((note) => `${note.san}: ${note.title ?? ''} ${note.text ?? ''}`.trim())
      .join(' ');
    if (!noteText) continue;
    askIndex.push({
      id: `notes:${key}`,
      kind: 'note',
      title: `Annotations — ${game.white} vs ${game.black}, ${game.eventName}`,
      href: `/games/g/${game.slug}`,
      text: noteText,
    });
  }

  const totals = stats.totals.official;
  askIndex.unshift({
    id: 'stats:career',
    kind: 'stats',
    title: 'Career record in the official archive',
    href: '/record',
    text: `The official career archive contains ${totals.games} games (wins ${totals.wins}, draws ${totals.draws}, losses ${totals.losses}, score ${totals.points}). A separate unofficial 1992 rematch contains ${stats.totals.unofficial.games} games (wins ${stats.totals.unofficial.wins}, draws ${stats.totals.unofficial.draws}, losses ${stats.totals.unofficial.losses}).`,
  });
  for (const row of stats.years) {
    askIndex.push({
      id: `stats:year:${row.year}`,
      kind: 'stats',
      title: `Career record ${row.year}`,
      href: '/record',
      text: `In ${row.year} the archive holds ${row.games} official games: ${row.wins} wins, ${row.draws} draws and ${row.losses} losses for Fischer (${row.points} points).`,
    });
  }
  for (const event of eventSummaries) {
    const eventGames = eventMap.get(event.id)?.games ?? [];
    const gameLines = eventGames
      .slice(0, 60)
      .map(
        (game) =>
          `${game.white} vs ${game.black}, round ${game.round ?? '?'}, ${game.result} (${game.outcome} for Fischer)${
            game.san.length ? `, moves: ${game.san.slice(0, 12).join(' ')}` : ', forfeit'
          }`,
      )
      .join('; ');
    askIndex.push({
      id: `event:${event.id}`,
      kind: 'event',
      title: `${event.name} (${event.year})`,
      href: `/events/${event.id}`,
      text: `${event.name}, ${event.year}${event.site ? `, ${event.site}` : ''}. Fischer: ${event.wins} wins, ${event.draws} draws, ${event.losses} losses in ${event.games} games${
        event.unofficial ? ' (unofficial)' : ''
      }. Games: ${gameLines}`,
    });
  }
  for (const game of games) {
    askIndex.push({
      id: `game:${game.id}`,
      kind: 'game',
      title: `${game.white} vs ${game.black} — ${game.eventName}${game.round ? `, round ${game.round}` : ''} (${game.year})`,
      href: `/games/g/${game.slug}`,
      text: `${game.white} (White) vs ${game.black} (Black), ${game.eventName}, ${game.site || 'site unknown'}, ${game.date}. Result: ${game.result} (${
        game.outcome === 'win' ? 'Fischer won' : game.outcome === 'loss' ? 'Fischer lost' : game.outcome === 'draw' ? 'draw' : 'unknown'
      }). ECO ${game.eco || 'n/a'}${game.opening ? `, ${game.opening}` : ''}. ${
        game.san.length ? `Moves: ${game.san.slice(0, 50).join(' ')}${game.san.length > 50 ? ' …' : ''}` : 'Forfeit, no moves.'
      }`,
    });
  }
  const askIndexTrimmed = askIndex.filter((chunk) => chunk.text && chunk.text.trim().length > 0);
  await writeFile(path.join(OUT_DIR, 'search-index.json'), JSON.stringify(searchIndex));
  await writeFile(path.join(OUT_DIR, 'ask-index.json'), JSON.stringify(askIndexTrimmed));

  const reasonCounts = {};
  for (const entry of skipped) {
    const key = entry.reason.includes('illegal SAN')
      ? 'illegal move'
      : entry.reason.includes('invalid starting position')
        ? 'invalid start'
        : entry.reason.includes('duplicate')
          ? 'duplicate'
          : entry.reason.includes('no moves')
            ? 'no moves'
            : entry.reason.includes('Fischer is not a player')
              ? 'not a Fischer game'
              : entry.reason.includes('missing date')
                ? 'missing date'
                : entry.reason.includes('missing or unknown result')
                  ? 'missing result'
                  : 'other';
    reasonCounts[key] = (reasonCounts[key] ?? 0) + 1;
  }

  const manifest = {
    source: 'PGN Mentor Fischer.zip + curated archive sets',
    pgnFiles,
    pgnGamesRead,
    included: games.length,
    curatedGames: curatedOk.length,
    multiSource: stats.provenance.multiSource,
    singleSource: stats.provenance.singleSource,
    curatedOnly: stats.provenance.curatedOnly,
    unofficial: unofficialGames.length,
    events: eventSummaries.length,
    skipped: {
      total: skipped.length,
      reasons: reasonCounts,
      sample: skipped.slice(0, 120),
    },
    files: {
      games: index.length,
      searchIndex: searchIndex.length,
      askIndex: askIndexTrimmed.length,
    },
  };
  await writeFile(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));

  console.log(
    `Archive built: ${games.length} games (${stats.provenance.multiSource} multi-source, ${stats.provenance.singleSource} single-source, ${stats.provenance.curatedOnly} curated-only), ${eventSummaries.length} events, ${skipped.length} skipped from ${pgnGamesRead} PGN Mentor records.`,
  );
}

main().catch((error) => {
  // The archive pipeline must not take the whole build down; the app falls
  // back to the 126-game corpus when the archive files are missing.
  console.warn(`Archive build failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
  process.exitCode = 0;
});
