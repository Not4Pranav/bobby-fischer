# Bobby Fischer — The Mind Behind the 64 Squares

An interactive editorial chess archive: the career record on a real rules-driven board, the 1972 World Championship as a sourced documentary player, a curated documents vault, study tools, an exhibition room and a small server for grounded questions about the archive.

## Run locally

```bash
npm install
npm run build:archive   # generates public/data/archive from sources/pgnmentor/Fischer.zip and the curated sets
npm run dev
```

Open `http://localhost:3000`. `npm run dev` does not run the prebuild, so run `build:archive` once (or after changing data) before opening the dynamic pages such as `/games/g/[slug]` or `/events/[eventId]`.

For the production build:

```bash
npm run build           # prebuild -> archive + corpus bundle; next build (static export to out/); postbuild -> icons + sw.js
npm start               # node server.mjs on 0.0.0.0:$PORT (default 8080)
```

The full check is separate and never blocks the build:

```bash
npm run verify          # build:archive -> validate:data -> typecheck -> vitest
```

`validate:data` replays every shipped PGN through chessops, checks the corpus totals and annotations, verifies all 960 Chess960 positions, the 30-game 1992 rematch, the 23 Palma 1970 games and the generated archive files (index, events, stats, ask index, curated set counts, provenance). The Vitest suite covers rules, openings, Chess960, data, the archive generator output, guess-the-move selection and spaced-review scheduling. GitHub Actions runs `npm run verify`, `npm run build` and, on pushes to `main`, Lighthouse CI against the built export with accessibility/SEO ≥ 95 and performance ≥ 80 budgets.

## The career archive pipeline

- Source file: `sources/pgnmentor/Fischer.pgn`, the PGN Mentor Fischer collection (827 games) extracted from PGN Mentor's `Fischer.zip` with `scripts/unpack-source.mjs` (the preview publisher rejects `.zip` files). `scripts/build-archive.mjs` still reads a `Fischer.zip` if no `.pgn` is present.
- `scripts/build-archive.mjs` (runs as `build:archive`, before `next build` and before `verify`) unzips the PGNs, replays every game through chessops, normalises names, dates, events and results, drops and reports invalid, duplicate or incomplete records (never patching them), and cross-checks every move sequence against the curated sets (My 60 Memorable Games, Byrne–Fischer 1956, Palma 1970, the 1971 Candidates matches, the 1972 World Championship and the 1992 rematch).
- Output, written to `public/data/archive/` (gitignored, regenerated on every build):
  - `games-index.json` — one entry per game with provenance, source sets and outcome.
  - `events.json` and `events/<id>.json` — event summaries and the full games (SAN moves) for each event.
  - `stats.json` — official and unofficial totals, years, colours, opponents, openings, first moves.
  - `openings.json` — first 20 plies of every official game for the opening explorer.
  - `search-index.json` and `ask-index.json` — retrieval data for search and Ask the archive.
  - `manifest.json` — counts of included/curated/multi-source/curated-only records and every dropped PGN with its reason.
- Provenance labels: **cross-checked** (multi-source: PGN Mentor + a curated source), **single source** (PGN Mentor only) and **curated source** (curated set only, or not present in the PGN Mentor file). The 126-game curated corpus is a provenance filter inside the full archive, not a separate database.
- A failure in the archive step logs a warning and leaves the curated 126-game corpus working; it never takes the build down.

## The server and API keys

The repository is a server app: a top-level `Dockerfile` builds the static export into `out/` and `server.mjs` serves it on `0.0.0.0:$PORT` (default 8080), with gzip, cache headers, the 404 page and two JSON endpoints:

- `GET /api/config` — runtime public config: site URL, Sentry DSN, GoatCounter code, whether Ask is enabled.
- `POST /api/ask` — Ask the archive. Body `{"question": "…"}` (3–500 characters). Retrieval is BM25 over `out/data/archive/ask-index.json` (games, events, documents, timeline exhibits, annotations and the career summary); the top six passages are sent to Anthropic's Claude (`claude-opus-5-5`, adaptive thinking, low effort, max 1500 output tokens, server-side refusal fallback) with a system prompt that requires answers only from the passages, bracketed citations `[n]`, and an explicit "not enough evidence" answer otherwise. Per-IP rate limit: 12 questions per 10 minutes.

API keys are entered in the app (never committed, never seen by the agent) and reach the server as environment variables:

- `ANTHROPIC_API_KEY` — for Ask the archive. Create it at https://console.anthropic.com → API Keys. Without it, `/api/ask` returns a friendly `missing_key` message and the `/ask` page explains how to switch it on.
- `SENTRY_DSN` — optional error monitoring (`@sentry/browser`, initialised only when configured, sample rate 0.1). Create a browser project at https://sentry.io and copy its DSN.
- `GOATCOUNTER_CODE` — optional cookieless analytics (GoatCounter loader, initialised only when configured). Create a free account at https://www.goatcounter.com and use the site code from your dashboard address.

`NEXT_PUBLIC_SITE_URL` sets the canonical origin used by metadata, sitemap, robots and structured data (fallback `https://bobby-fischer.freemilk.app`).

## Routes

- `/` — opening (first visit only), chapter index, featured Game of the Century position and guided tour.
- `/biography` — sourced timeline, biography film and thirteen exhibits; `/biography/[milestone]`.
- `/games` — the career ledger with year, opponent, colour, result, source and text filters; `/games/collection`, `/games/corpus` (the curated 126), `/games/palma-1970`, `/games/rematch-1992`, and featured matches at `/games/[slug]`.
- `/games/g/[slug]` — a static page for every game in the archive: server-rendered score, provenance, citation, JSON-LD and the hydrated board. `/games/game-of-the-century` also carries the notes-driven film.
- `/events` and `/events/[eventId]` — every event, with its games, Fischer's score, board browser, round-by-round record and checked crosstable where one exists (Palma 1970).
- `/world-championship` — the 1972 film (GSAP ScrollTrigger documentary player with board positions), the running-score chart, the game timeline and sources. Spanish edition: `/es/world-championship`; Spanish home: `/es`.
- `/documents` — verified transcriptions and sourced record notes (UNSCR 757 excerpt, the 1975 title record, the 1992 sanctions record note, the typeset 1956 score). Print/save-as-PDF styles included; catalogue PDF at `/catalogue/bobby-fischer-archive.pdf`.
- `/masterclass` — four courses assembled from laboratory experiments, puzzles and verified archive positions, with progress and spaced review stored in the browser.
- `/train` — Guess the Move over every official archive game, with a deterministic daily position, hints, Stockfish review and a spaced review queue for missed positions.
- `/ask` — Ask the archive with citation cards. Requires the server and `ANTHROPIC_API_KEY`.
- `/atlas` — schematic venue map, FIDE rating record 1967–1975 from OlimpBase (peak 2785, July 1972) and a timeline into exhibits and documents.
- `/exhibition` — one interpretive 3D room (plaster, oak, light rig), six credited plates, the plinth with the 3D board at the final position of Game 6, 1972 and six camera stops.
- `/laboratory`, `/openings`, `/chess960`, `/archives`, `/legacy`, `/record`, `/styleguide`, `/share` (PWA share target into the workbench), `/offline`.
- Search (header button, `/` or Cmd/Ctrl+K) covers chapters, 1972 entries, biography exhibits, plates, laboratory items, openings, and every archive game, event and document.

## Design system

Styles are split into readable modules under `src/app/styles/`: `tokens.css` (palette, motion tokens, the light reading-room theme used by the Index menu and document cards, reduced-motion rules), `platform.css` (archive, events, ask, documents, film player, masterclass, trainer, exhibition, atlas, styleguide) and `print.css`. The original recovered stylesheet remains in `src/app/globals.css` with its class names and palette preserved. `/styleguide` documents the tokens and components.

## Gameplay board and study tools

`src/features/chess/useMoveTree.ts` holds an immutable move tree: the mainline comes from the verified record and user moves add labelled variations. The 2D board uses grid/row/gridcell semantics with a text alternative and full keyboard navigation; the 3D stage shows the board alone in every environment (plinth, inlaid frame, floor and Staunton pieces). Stockfish 16 (single-threaded WASM) loads only on request and lives in its own dock; engine lines are previewed with arrows and a step-through PV bar without touching the record. Controls include SAN/UCI entry, keyboard shortcuts, copy FEN/PGN/link, captured trays and drag-and-drop.

## PWA, offline and performance

- `public/manifest.webmanifest` with standalone display, maskable icon entry and a GET share target to `/share/`; icons are generated at postbuild (`out/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).
- `scripts/postbuild-sw.mjs` writes `out/sw.js`: versioned precache of the shell, network-first navigation with `/offline/` fallback, cache-first hashed assets, stale-while-revalidate for archive JSON.
- 3D scenes and Stockfish are dynamically imported; the exhibition pauses when offscreen; reduced motion is respected throughout. Lighthouse CI budgets live in `lighthouserc.json`.

## Historical method and corrections

Scores are facts and were cross-checked against published sources. Every shipped game is parsed and replayed through chessops when built or loaded; a game cannot display an illegal move.

- The 1956 Game of the Century is **Donald Byrne vs Bobby Fischer** (Fischer had Black), played **17 October 1956** at the Marshall Chess Club.
- The 1949 milestone is when Fischer **learned the game**.
- The 1971 “famous games” are complete Candidates matches: Taimanov 6–0, Larsen 6–0, Petrosian 6½–2½.
- The 1972 match has **21 entries**: 20 with moves and Game 2 as a forfeit by Fischer, awarded to Spassky.
- The 1975 title passed by default when Fischer did not defend; FIDE named Karpov champion on 3 April 1975.
- The 1992 rematch is labelled **unofficial**, played while UN sanctions were in force, and excluded from career totals.
- Chess960 uses Scharnagl numbering **0–959**; the traditional position is **518**.

Annotations are labelled **Documented**, **Interpretation** or **Engine**. The archive does not claim to know Fischer's private thoughts, and it does not generate archival photographs or fictional documents.

## Licences, credits and sources

- Photographs: rights-cleared, with creator, date, licence and source in `public/archive/CREDITS.md` and on `/archives`.
- 3D pieces: MIT-licensed Staunton models from clarkerubber/Staunton-Pieces (`public/models/staunton/`).
- 2D pieces: Chess.com “Neo” set, credited in `public/pieces/chesscom/`.
- Engine: Stockfish 16 (GPL-3.0-or-later, `public/engine/COPYING.txt`).
- Fonts: Newsreader and IBM Plex, SIL Open Font License (`src/app/fonts/`).
- Scores: PGN Mentor Fischer collection; chess.rodeo library; ChessPGN transcription of *My 60 Memorable Games*; OlimpBase (Palma 1970 scores, crosstable and rating history); Mark Weeks archive (1992 rematch).
- Documents: United Nations Security Council Resolution 757 (1992); Wikipedia records for the 1975 title and the 1992 match.
- Catalogue: `public/catalogue/bobby-fischer-archive.pdf`, generated from the site content.

This is an independent editorial project, not affiliated with FIDE, the Fischer estate, chess.rodeo or the publishers of the books cited. Book commentary is not reproduced; only game moves and short factual citations are used.
