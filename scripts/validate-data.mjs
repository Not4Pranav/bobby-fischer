import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chessops/chess';
import { parseFen } from 'chessops/fen';
import { parsePgn, startingPosition } from 'chessops/pgn';
import { makeSanAndPlay, parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { chess960Position } from '../src/features/chess/chess960.ts';
import { GAME_NOTES } from '../src/data/gameNotes.ts';
import { MIND_EXPERIMENTS, PUZZLES } from '../src/data/lab.ts';
import { OPENING_FAMILIES } from '../src/data/openings.ts';
import { RIVAL_PROFILES, rivalMatchesName } from '../src/data/rivalries.ts';
import { MATCH_1972 } from '../src/data/worldChampionship.ts';
import { rematch1992Pgn } from '../src/features/chess/match1992.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function publicFile(relative) {
  return path.join(ROOT, 'public', relative.replace(/^\//, ''));
}

function normaliseSan(san) {
  return san.replace(/[+#]+$/g, '').replace(/[!?]+/g, '');
}

function replayGame(game, label, skipMoves = false) {
  const headers = Object.fromEntries(game.headers.entries());
  let pos;
  try {
    pos = startingPosition(game.headers).unwrap();
  } catch (error) {
    failures.push(`${label}: invalid starting position (${error.message})`);
    return { headers, plies: [], ok: false };
  }
  if (skipMoves) return { headers, plies: [], ok: true };

  const nodes = Array.from(game.moves.mainline());
  const plies = [];
  let ok = true;
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];
    const move = parseSan(pos, node.san);
    if (!move) {
      failures.push(`${label}: illegal SAN "${node.san}" at ply ${index + 1}`);
      ok = false;
      break;
    }
    let san;
    try {
      san = makeSanAndPlay(pos, move);
    } catch (error) {
      failures.push(`${label}: could not play "${node.san}" at ply ${index + 1} (${error.message})`);
      ok = false;
      break;
    }
    plies.push({ san, uci: makeUci(move) });
  }
  if (ok && plies.length !== nodes.length) {
    failures.push(`${label}: parsed ${plies.length} of ${nodes.length} moves`);
    ok = false;
  }
  if (nodes.length === 0) {
    failures.push(`${label}: no moves found`);
    ok = false;
  }
  return { headers, plies, ok };
}

function replayPgn(pgn, label, skipMoves = false) {
  const games = parsePgn(pgn);
  if (games.length !== 1) {
    failures.push(`${label}: expected one PGN game, found ${games.length}`);
    return { headers: {}, plies: [], ok: false };
  }
  return replayGame(games[0], label, skipMoves);
}

async function loadJsonPgn(relativePath, label, skipMoves = false) {
  const json = JSON.parse(await readFile(publicFile(relativePath), 'utf8'));
  if (typeof json.pgn !== 'string') {
    failures.push(`${label}: missing pgn string`);
    return { headers: {}, plies: [], ok: false };
  }
  return replayPgn(json.pgn, label, skipMoves);
}

function fischerOutcome(headers) {
  const result = headers.Result;
  if (result === '1/2-1/2') return 'draw';
  const fischerWhite = /fischer/i.test(headers.White ?? '');
  if (result === '1-0') return fischerWhite ? 'win' : 'loss';
  if (result === '0-1') return fischerWhite ? 'loss' : 'win';
  return 'unknown';
}

function tallyOutcomes(games, label) {
  const tally = { win: 0, draw: 0, loss: 0, unknown: 0 };
  for (const game of games) tally[fischerOutcome(game.headers)] += 1;
  check(tally.unknown === 0, `${label}: ${tally.unknown} game(s) have an unknown result`);
  return tally;
}

function findSan(plies, san, occurrence = 0) {
  const target = normaliseSan(san);
  let seen = 0;
  for (let index = 0; index < plies.length; index += 1) {
    if (normaliseSan(plies[index].san) !== target) continue;
    if (seen === occurrence) return index;
    seen += 1;
  }
  return -1;
}

const byrne = await loadJsonPgn('/data/byrne-fischer-1956.json', 'Byrne–Fischer 1956');
check(byrne.ok, 'Byrne–Fischer 1956 did not replay cleanly');
check(byrne.plies.length === 82, `Byrne–Fischer 1956: expected 82 plies, found ${byrne.plies.length}`);
check(normaliseSan(byrne.plies.at(-1)?.san ?? '') === 'Rc2', 'Byrne–Fischer 1956: last move is not 41...Rc2#');
const critical = findSan(byrne.plies, 'Be6');
check(critical === 33, `Byrne–Fischer 1956: expected 17...Be6 at ply 34, found index ${critical}`);

const sixtyPgn = await readFile(publicFile('/data/fischer-memorable-60.pgn'), 'utf8');
const sixtyParsed = parsePgn(sixtyPgn);
const sixty = [];
check(sixtyParsed.length === 60, `My 60 Memorable Games: parsed ${sixtyParsed.length} games, expected 60`);
for (let index = 0; index < sixtyParsed.length; index += 1) {
  const game = replayGame(sixtyParsed[index], `My 60 Memorable Games game ${index + 1}`);
  check(game.ok, `My 60 Memorable Games game ${index + 1} did not replay cleanly`);
  sixty.push(game);
}
const sixtyTally = tallyOutcomes(sixty, 'My 60 Memorable Games');
const sixtyPlies = sixty.reduce((total, game) => total + game.plies.length, 0);
check(sixtyPlies > 2000, `My 60 Memorable Games: only ${sixtyPlies} plies parsed`);

const matchFiles = [
  { id: 'taimanov-1971', rounds: 6, pattern: '1971-taimanov-r', expected: { win: 6, draw: 0, loss: 0 } },
  { id: 'larsen-1971', rounds: 6, pattern: '1971-larsen-r', expected: { win: 6, draw: 0, loss: 0 } },
  { id: 'petrosian-1971', rounds: 9, pattern: '1971-petrosian-r', expected: { win: 5, draw: 3, loss: 1 } },
  { id: '1972', rounds: 21, pattern: '1972-r', expected: { win: 7, draw: 11, loss: 3 } },
];

const matchIndex = new Map();
for (const match of matchFiles) {
  const games = [];
  for (let round = 1; round <= match.rounds; round += 1) {
    const file = `/data/games/${match.pattern}${String(round).padStart(2, '0')}.json`;
    const forfeit = match.id === '1972' && round === 2;
    const game = await loadJsonPgn(file, `${match.id} game ${round}`, forfeit);
    check(game.ok, `${match.id} game ${round} did not replay cleanly`);
    if (forfeit) {
      check(game.headers.Result === '0-1', '1972 game 2: forfeit result should be 0-1 for White (Fischer)');
      check(game.plies.length === 0, '1972 game 2: forfeit should be replayed without moves');
    }
    matchIndex.set(`${match.id}:${round}`, game);
    games.push(game);
  }
  const tally = tallyOutcomes(games, match.id);
  for (const key of ['win', 'draw', 'loss']) {
    check(
      tally[key] === match.expected[key],
      `${match.id}: expected ${match.expected[key]} ${key}s for Fischer, found ${tally[key]}`,
    );
  }
  console.log(
    `Match ${match.id}: ${games.length} entries, Fischer ${tally.win} wins / ${tally.draw} draws / ${tally.loss} losses`,
  );
}

// 1992 unofficial rematch: 30 game records assembled from headers + movetext.
const rematchGames = [];
for (let round = 1; round <= 30; round += 1) {
  const file = `/data/games/1992-r${String(round).padStart(2, '0')}.json`;
  let raw;
  try {
    raw = JSON.parse(await readFile(publicFile(file), 'utf8'));
  } catch (error) {
    failures.push(`1992 game ${round}: could not read ${file} (${error.message})`);
    continue;
  }
  if (typeof raw.movetext !== 'string' || raw.movetext.length === 0) {
    failures.push(`1992 game ${round}: missing movetext`);
    continue;
  }
  const game = replayPgn(rematch1992Pgn(round, raw), `1992 game ${round}`);
  check(game.ok, `1992 game ${round} did not replay cleanly`);
  rematchGames.push(game);
}
check(rematchGames.length === 30, `Rematch 1992: expected 30 games, found ${rematchGames.length}`);
const rematchTally = tallyOutcomes(rematchGames, 'Rematch 1992');
check(
  rematchTally.win === 10 && rematchTally.draw === 15 && rematchTally.loss === 5,
  `Rematch 1992: expected 10 wins / 15 draws / 5 losses for Fischer, found ${rematchTally.win}/${rematchTally.draw}/${rematchTally.loss}`,
);
check(
  rematchTally.win + rematchTally.draw / 2 === 17.5,
  `Rematch 1992: Fischer points ${rematchTally.win + rematchTally.draw / 2}, expected 17.5`,
);
console.log(
  `Rematch 1992: ${rematchGames.length} games, Fischer ${rematchTally.win} wins / ${rematchTally.draw} draws / ${rematchTally.loss} losses`,
);

// 1970 Palma de Mallorca Interzonal: Fischer's 23 games inside the OlimpBase PGN.
const palmaPgn = await readFile(publicFile('/data/palma-1970-interzonal.pgn'), 'utf8');
const palmaParsed = parsePgn(palmaPgn);
const palma = [];
for (let index = 0; index < palmaParsed.length; index += 1) {
  const game = palmaParsed[index];
  const headers = Object.fromEntries(game.headers.entries());
  if (!/fischer/i.test(`${headers.White ?? ''} ${headers.Black ?? ''}`)) continue;
  const nodeCount = Array.from(game.moves.mainline()).length;
  const isForfeit = nodeCount === 0;
  const replayed = replayGame(game, `Palma 1970 game ${index + 1} (round ${headers.Round})`, isForfeit);
  check(replayed.ok, `Palma 1970 round ${headers.Round} did not replay cleanly`);
  palma.push({ ...replayed, forfeit: isForfeit });
}
check(palma.length === 23, `Palma 1970: expected 23 Fischer games, found ${palma.length}`);
const palmaTally = tallyOutcomes(palma, 'Palma 1970');
check(
  palmaTally.win === 15 && palmaTally.draw === 7 && palmaTally.loss === 1,
  `Palma 1970: expected 15 wins / 7 draws / 1 loss for Fischer, found ${palmaTally.win}/${palmaTally.draw}/${palmaTally.loss}`,
);
check(
  palmaTally.win + palmaTally.draw / 2 === 18.5,
  `Palma 1970: Fischer points ${palmaTally.win + palmaTally.draw / 2}, expected 18.5`,
);
check(
  palma.filter((game) => game.forfeit).length === 1,
  `Palma 1970: expected exactly one forfeit (round 23), found ${palma.filter((game) => game.forfeit).length}`,
);
console.log(
  `Palma 1970: ${palma.length} Fischer games, ${palmaTally.win} wins / ${palmaTally.draw} draws / ${palmaTally.loss} losses`,
);

function pliesForLocator(locator) {
  if (locator.kind === 'json') {
    if (locator.path.includes('byrne-fischer')) return byrne.plies;
    return null;
  }
  return matchIndex.get(`${locator.match}:${locator.round}`)?.plies ?? null;
}

function verifyTargets(kind, items) {
  for (const item of items) {
    const plies = pliesForLocator(item.game);
    if (!plies) {
      failures.push(`${kind} ${item.id}: game locator could not be resolved`);
      continue;
    }
    const occurrence = item.targetOccurrence ?? 0;
    const index = findSan(plies, item.targetSan, occurrence);
    if (index < 0) {
      failures.push(
        `${kind} ${item.id}: target "${item.targetSan}" (occurrence ${occurrence}) not found in the score`,
      );
      continue;
    }
    const move = plies[index];
    const side = index % 2 === 0 ? 'white' : 'black';
    const prompt = item.prompt.toLowerCase();
    const requested = prompt.includes(' for white') ? 'white' : prompt.includes(' for black') ? 'black' : null;
    if (requested && requested !== side) {
      failures.push(
        `${kind} ${item.id}: prompt asks for ${requested}, but ${move.san} is a ${side} move at ply ${index + 1}`,
      );
      continue;
    }
    const moveNumber = Math.floor(index / 2) + 1;
    console.log(
      `Target ${kind} ${item.id}: ${move.san} at ply ${index + 1} (${moveNumber}${side === 'white' ? '.' : '...'})`,
    );
  }
}

verifyTargets('experiment', MIND_EXPERIMENTS);
verifyTargets('puzzle', PUZZLES);

for (const [key, notes] of Object.entries(GAME_NOTES)) {
  let plies = null;
  if (key === 'byrne-1956') plies = byrne.plies;
  else {
    const parts = key.split(':');
    if (parts[0] === '1972') plies = matchIndex.get(`1972:${parts[1]}`)?.plies ?? null;
    else if (parts[0] === '1971') plies = matchIndex.get(`${parts[1]}-1971:${parts[2]}`)?.plies ?? null;
  }
  if (!plies) {
    failures.push(`Annotation ${key}: no matching score`);
    continue;
  }
  for (const note of notes) {
    const index = findSan(plies, note.san, note.occurrence ?? 0);
    if (index < 0) {
      failures.push(
        `Annotation ${key} "${note.san}": occurrence ${note.occurrence ?? 0} not found in the score`,
      );
      continue;
    }
    console.log(`Annotation ${key}: ${note.san} at ply ${index + 1}`);
  }
}

function sparseRank(pieces) {
  let out = '';
  let empty = 0;
  for (let file = 0; file < 8; file += 1) {
    const piece = pieces.get(file);
    if (piece) {
      if (empty) out += empty;
      empty = 0;
      out += piece;
    } else empty += 1;
  }
  if (empty) out += empty;
  return out;
}

const fenSet = new Set();
for (let index = 0; index < 960; index += 1) {
  const entry = chess960Position(index);
  check(entry.index === index, `Chess960 ${index}: returned index ${entry.index}`);
  check(entry.backRank.length === 8, `Chess960 ${index}: back rank has length ${entry.backRank.length}`);
  const counts = { K: 0, Q: 0, R: 0, B: 0, N: 0 };
  for (const piece of entry.backRank) counts[piece] = (counts[piece] ?? 0) + 1;
  check(
    counts.K === 1 && counts.Q === 1 && counts.R === 2 && counts.B === 2 && counts.N === 2,
    `Chess960 ${index}: unexpected back-rank material ${entry.backRank}`,
  );
  const bishopFiles = [...entry.backRank].flatMap((piece, file) => (piece === 'B' ? [file] : []));
  check(
    bishopFiles.length === 2 && bishopFiles[0] % 2 !== bishopFiles[1] % 2,
    `Chess960 ${index}: bishops are not on opposite colours (${entry.backRank})`,
  );
  check(
    entry.whiteRooks[0] < entry.kingSquare && entry.kingSquare < entry.whiteRooks[1],
    `Chess960 ${index}: king is not between the rooks (${entry.backRank})`,
  );
  if (index === 518) {
    check(entry.backRank === 'RNBQKBNR', `Chess960 518: expected RNBQKBNR, found ${entry.backRank}`);
  }
  check(!fenSet.has(entry.fen), `Chess960 ${index}: duplicate FEN`);
  fenSet.add(entry.fen);

  const parsed = parseFen(entry.fen);
  if (!parsed.isOk) {
    failures.push(`Chess960 ${index}: generated FEN could not be parsed`);
    continue;
  }
  let pos;
  try {
    pos = Chess.fromSetup(parsed.unwrap()).unwrap();
  } catch (error) {
    failures.push(`Chess960 ${index}: generated setup is illegal (${error.message})`);
    continue;
  }
  check(
    pos.castles.rook.white.a === entry.whiteRooks[0] && pos.castles.rook.white.h === entry.whiteRooks[1],
    `Chess960 ${index}: castling rights did not resolve to the actual rooks`,
  );
  check(
    pos.castles.rook.black.a === entry.whiteRooks[0] + 56 && pos.castles.rook.black.h === entry.whiteRooks[1] + 56,
    `Chess960 ${index}: black castling rights did not resolve to the actual rooks`,
  );
  check(pos.board.kingOf('white') === entry.kingSquare, `Chess960 ${index}: king square mismatch`);

  // With the back rank cleared of everything except the king and both rooks,
  // both Chess960 castling moves must be legal destinations from the king.
  const whitePieces = new Map([
    [entry.kingSquare, 'K'],
    [entry.whiteRooks[0], 'R'],
    [entry.whiteRooks[1], 'R'],
  ]);
  const occupiedFiles = new Set([entry.kingSquare, entry.whiteRooks[0], entry.whiteRooks[1]]);
  let blackKingFile = 0;
  while (occupiedFiles.has(blackKingFile)) blackKingFile += 1;
  const sparseFen = `${sparseRank(new Map([[blackKingFile, 'k']]))}/8/8/8/8/8/8/${sparseRank(whitePieces)} w KQkq - 0 1`;
  const sparseParsed = parseFen(sparseFen);
  if (!sparseParsed.isOk) {
    failures.push(`Chess960 ${index}: sparse castling FEN could not be parsed`);
    continue;
  }
  let sparsePos;
  try {
    sparsePos = Chess.fromSetup(sparseParsed.unwrap()).unwrap();
  } catch (error) {
    failures.push(`Chess960 ${index}: sparse castling setup is illegal (${error.message})`);
    continue;
  }
  const destinations = sparsePos.dests(entry.kingSquare);
  const aPath = sparsePos.castles.path.white.a;
  const hPath = sparsePos.castles.path.white.h;
  const aBlockedByOtherRook = aPath.has(entry.whiteRooks[1]);
  const hBlockedByOtherRook = hPath.has(entry.whiteRooks[0]);
  check(
    destinations.has(entry.whiteRooks[0]) === !aBlockedByOtherRook,
    `Chess960 ${index}: a-side castling legality does not match the path rule (${entry.backRank})`,
  );
  check(
    destinations.has(entry.whiteRooks[1]) === !hBlockedByOtherRook,
    `Chess960 ${index}: h-side castling legality does not match the path rule (${entry.backRank})`,
  );
}
check(fenSet.size === 960, `Chess960: expected 960 distinct positions, found ${fenSet.size}`);

const corpus = [
  ...sixty.map((game) => ({ ...game, label: 'My 60 Memorable Games' })),
  { ...byrne, label: 'Byrne–Fischer 1956' },
  ...palma.map((game) => ({ ...game, label: 'Palma 1970' })),
  ...Array.from(matchIndex.entries()).map(([key, game]) => ({ ...game, label: key })),
];
check(corpus.length === 126, `Corpus: expected 126 games, found ${corpus.length}`);

for (const family of OPENING_FAMILIES) {
  let pos = Chess.default();
  let seedLegal = true;
  for (const san of family.path) {
    const move = parseSan(pos, san);
    if (!move) {
      failures.push(`Opening family ${family.id}: seed move "${san}" is illegal`);
      seedLegal = false;
      break;
    }
    makeSanAndPlay(pos, move);
  }
  if (!seedLegal) continue;
  const keys = family.path.map(normaliseSan);
  const matching = corpus.filter((game) => {
    if (game.plies.length < keys.length) return false;
    const fischerWhite = /fischer/i.test(game.headers.White ?? '');
    if (family.fischerColor === 'white' && !fischerWhite) return false;
    if (family.fischerColor === 'black' && fischerWhite) return false;
    return keys.every((key, index) => normaliseSan(game.plies[index].san) === key);
  });
  check(matching.length > 0, `Opening family ${family.id}: no included game reaches the seeded line`);
  console.log(`Opening ${family.id}: seed legal, ${matching.length} included game(s) match`);
}

const tal = RIVAL_PROFILES.find((profile) => profile.id === 'tal');
check(!!tal, 'Rival profile: Mikhail Tal is missing');
if (tal) {
  check(rivalMatchesName(tal, 'Mikhail Tal'), 'Rival matching: should match Mikhail Tal');
  check(rivalMatchesName(tal, 'Tal, Mikhail'), 'Rival matching: should match Tal, Mikhail');
  check(!rivalMatchesName(tal, 'Vitaly Halberstadt'), 'Rival matching: must not match Vitaly Halberstadt');
  check(!rivalMatchesName(tal, 'Natalia Zhukova'), 'Rival matching: must not match Natalia Zhukova');
}

check(MATCH_1972.length === 21, `World Championship narratives: expected 21 entries, found ${MATCH_1972.length}`);
{
  let fischerRunning = 0;
  let spasskyRunning = 0;
  for (const entry of MATCH_1972) {
    check(
      entry.round >= 1 && entry.round <= 21,
      `World Championship narrative: round ${entry.round} is out of range`,
    );
    check(
      entry.white === 'Fischer' || entry.white === 'Spassky',
      `World Championship narrative ${entry.round}: white player not recognised`,
    );
    check(
      entry.black === 'Fischer' || entry.black === 'Spassky',
      `World Championship narrative ${entry.round}: black player not recognised`,
    );
    let whiteScore = 0;
    if (entry.result === '1-0') whiteScore = 1;
    else if (entry.result === '½-½') whiteScore = 0.5;
    const blackScore = 1 - whiteScore;
    const fischerScore = entry.white === 'Fischer' ? whiteScore : blackScore;
    const spasskyScore = entry.black === 'Fischer' ? whiteScore : blackScore;
    fischerRunning += fischerScore;
    spasskyRunning += spasskyScore;
    check(
      entry.fischerPoints === fischerRunning && entry.spasskyPoints === spasskyRunning,
      `World Championship narrative ${entry.round}: running score does not match the result`,
    );
    check(
      entry.headline.length > 0 &&
        entry.record.length > 0 &&
        entry.turningPoint.length > 0 &&
        entry.context.length > 0 &&
        entry.reading.length > 0,
      `World Championship narrative ${entry.round}: a narrative field is empty`,
    );
    check(
      entry.sources.length > 0,
      `World Championship narrative ${entry.round}: no source is attached`,
    );
    if (entry.round === 2) {
      check(entry.forfeit === true, 'World Championship narrative: Game 2 must be marked as the forfeit');
    } else {
      check(!entry.forfeit, `World Championship narrative ${entry.round}: only Game 2 is a forfeit`);
    }
  }
  check(
    fischerRunning === 12.5 && spasskyRunning === 8.5,
    `World Championship narratives: running totals are ${fischerRunning}–${spasskyRunning}, expected 12.5–8.5`,
  );
}

// Career archive generated by scripts/build-archive.mjs (runs before validate in `npm run verify`).
try {
  const archiveIndex = JSON.parse(await readFile(publicFile('/data/archive/games-index.json'), 'utf8'));
  const archiveManifest = JSON.parse(await readFile(publicFile('/data/archive/manifest.json'), 'utf8'));
  const archiveEvents = JSON.parse(await readFile(publicFile('/data/archive/events.json'), 'utf8'));
  const archiveStats = JSON.parse(await readFile(publicFile('/data/archive/stats.json'), 'utf8'));
  check(archiveIndex.length === archiveManifest.included, `Archive: index has ${archiveIndex.length} games, manifest says ${archiveManifest.included}`);
  check(archiveIndex.length >= 800, `Archive: expected at least 800 games from the career source, found ${archiveIndex.length}`);
  check(archiveEvents.length === archiveManifest.events, `Archive: events list has ${archiveEvents.length}, manifest says ${archiveManifest.events}`);
  check(archiveStats.totals.all.games === archiveIndex.length, 'Archive: all-time stats do not match the index');
  const officialArchive = archiveIndex.filter((game) => !game.unofficial);
  check(
    archiveStats.totals.official.games === officialArchive.length,
    `Archive: official totals ${archiveStats.totals.official.games} do not match the ${officialArchive.length} official games`,
  );
  const archiveSlugs = new Set();
  for (const game of archiveIndex) {
    check(typeof game.slug === 'string' && game.slug.length > 0, `Archive: game ${game.id} has no slug`);
    check(!archiveSlugs.has(game.slug), `Archive: duplicate game slug ${game.slug}`);
    archiveSlugs.add(game.slug);
    check(game.eventId && /^[a-z0-9-]+$/.test(game.eventId), `Archive: game ${game.id} has an unsafe event id`);
    check(game.outcome === 'win' || game.outcome === 'draw' || game.outcome === 'loss', `Archive: game ${game.id} has no outcome`);
    check(game.provenance === 'multi-source' || game.provenance === 'single-source' || game.provenance === 'curated-only', `Archive: game ${game.id} has an unknown provenance`);
  }
  const archiveSets = [
    ['m60', 60],
    ['byrne', 1],
    ['palma', 23],
    ['taimanov-1971', 6],
    ['larsen-1971', 6],
    ['petrosian-1971', 9],
    ['1972', 21],
    ['1992', 30],
  ];
  for (const [setId, expected] of archiveSets) {
    const count = archiveIndex.filter((game) => game.sourceSets.includes(setId)).length;
    check(count === expected, `Archive: curated set ${setId} expected ${expected} games, found ${count}`);
  }
  check(
    archiveIndex.filter((game) => game.sourceSets.includes('1992')).every((game) => game.unofficial),
    'Archive: every 1992 rematch game must be marked unofficial',
  );
  check(archiveManifest.multiSource > 0, 'Archive: no PGN Mentor game matched a curated record');
  for (const event of archiveEvents) {
    try {
      const file = JSON.parse(await readFile(publicFile(`/data/archive/events/${event.id}.json`), 'utf8'));
      check(file.games.length === event.games, `Archive event ${event.id}: file has ${file.games.length} games, summary says ${event.games}`);
      check(file.games.every((game) => Array.isArray(game.moves)), `Archive event ${event.id}: a game has no move list`);
    } catch (error) {
      failures.push(`Archive event ${event.id}: could not read the event file (${error.message})`);
    }
  }
  const askIndex = JSON.parse(await readFile(publicFile('/data/archive/ask-index.json'), 'utf8'));
  check(Array.isArray(askIndex) && askIndex.length > archiveIndex.length, 'Archive: ask index is missing game chunks');
  console.log(
    `Archive: ${archiveIndex.length} games (${archiveManifest.multiSource} multi-source, ${archiveManifest.singleSource} single-source, ${archiveManifest.curatedOnly} curated-only), ${archiveEvents.length} events, ${archiveManifest.skipped.total} skipped`,
  );
} catch (error) {
  failures.push(`Archive: could not read the generated archive files (${error.message}); run npm run build:archive`);
}

if (failures.length > 0) {
  const preview = failures.slice(0, 8).join(' ;; ');
  const more = failures.length > 8 ? ` ;; ... and ${failures.length - 8} more` : '';
  console.error(`Data validation failed (${failures.length}): ${preview}${more}`);
  process.exit(1);
}

console.log(
  `\nData validation passed: 60 collection games (${sixtyTally.win} wins / ${sixtyTally.draw} draws / ${sixtyTally.loss} losses, ${sixtyPlies} plies), 126 corpus games with Byrne–Fischer and Palma 1970, ${rematchGames.length} rematch 1992 games, ${MIND_EXPERIMENTS.length} experiments, ${PUZZLES.length} puzzles and all 960 Chess960 positions.`,
);
