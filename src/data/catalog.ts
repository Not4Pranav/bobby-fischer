import type { MatchCatalogEntry } from '@/features/chess/types';

export const CORPUS_SIZE = 126;

export const MATCHES: Record<MatchCatalogEntry['id'], MatchCatalogEntry> = {
  '1972': {
    id: '1972',
    label: 'World Championship — Reykjavik 1972',
    shortLabel: 'Reykjavik 1972',
    opponent: 'Boris Spassky',
    stage: 'World Chess Championship',
    site: 'Laugardalshöll, Reykjavik',
    dateLabel: '11 July – 1 September 1972',
    rounds: 21,
    result: 'Fischer 12½–8½ Spassky',
    summary:
      'Fischer defeated Boris Spassky 12½–8½: seven wins, three losses and eleven draws. Game 2 was a forfeit by Fischer, awarded to Spassky with no moves; the match ended after Game 21.',
    filePattern: '/data/games/1972-r',
    forfeitRounds: [2],
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972',
  },
  'taimanov-1971': {
    id: 'taimanov-1971',
    label: 'Candidates Quarter-Final — Fischer vs Taimanov',
    shortLabel: 'Taimanov 1971',
    opponent: 'Mark Taimanov',
    stage: 'Candidates Match, Quarter-Final',
    site: 'Vancouver',
    dateLabel: '1971',
    rounds: 6,
    result: 'Fischer 6–0 Taimanov',
    summary:
      'The first of Fischer’s three 1971 Candidates matches. He won all six games against Mark Taimanov in Vancouver.',
    filePattern: '/data/games/1971-taimanov-r',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971',
  },
  'larsen-1971': {
    id: 'larsen-1971',
    label: 'Candidates Semi-Final — Fischer vs Larsen',
    shortLabel: 'Larsen 1971',
    opponent: 'Bent Larsen',
    stage: 'Candidates Match, Semi-Final',
    site: 'Denver',
    dateLabel: '1971',
    rounds: 6,
    result: 'Fischer 6–0 Larsen',
    summary:
      'Fischer met Bent Larsen in Denver and won every game of the six-game semi-final. The match has become one of the defining results of his 1971 campaign.',
    filePattern: '/data/games/1971-larsen-r',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971',
  },
  'petrosian-1971': {
    id: 'petrosian-1971',
    label: 'Candidates Final — Fischer vs Petrosian',
    shortLabel: 'Petrosian 1971',
    opponent: 'Tigran Petrosian',
    stage: 'Candidates Match, Final',
    site: 'Buenos Aires',
    dateLabel: '1971',
    rounds: 9,
    result: 'Fischer 6½–2½ Petrosian',
    summary:
      'Fischer defeated former World Champion Tigran Petrosian 6½–2½ in Buenos Aires to earn the right to challenge Boris Spassky for the world title.',
    filePattern: '/data/games/1971-petrosian-r',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971',
  },
  '1992': {
    id: '1992',
    label: 'Fischer–Spassky rematch (unofficial)',
    shortLabel: 'Rematch, 1992',
    opponent: 'Boris Spassky',
    stage: 'Unofficial rematch',
    site: 'Sveti Stefan and Belgrade',
    dateLabel: 'September – November 1992',
    rounds: 30,
    result: 'Fischer 17½–12½ Spassky',
    summary:
      'An unofficial 30-game rematch played in the Federal Republic of Yugoslavia while UN sanctions were in force. Fischer won ten games, Spassky five, and fifteen were drawn; the first player to ten wins took the match.',
    filePattern: '/data/games/1992-r',
    sourceName: 'Mark Weeks, World Chess Championship archive',
    sourceUrl: 'https://www.mark-weeks.com/aboutcom/pal4/z92irfbs/blz92iix.htm',
  },
};

export type MatchId = keyof typeof MATCHES;

export interface FeaturedGame {
  slug: string;
  title: string;
  ledgerTitle: string;
  white: string;
  black: string;
  event: string;
  site: string;
  date: string;
  round: string;
  result: string;
  eco: string;
  opening: string;
  kind: 'game' | 'match' | 'championship';
  href: string;
  sourceName: string;
  sourceUrl: string;
  secondarySourceName?: string;
  secondarySourceUrl?: string;
  context: string;
  whyItMatters: string;
  criticalSan?: string;
  criticalNote?: string;
  matchId?: MatchId;
}

export const FEATURED_GAMES: FeaturedGame[] = [
  {
    slug: 'game-of-the-century',
    title: 'The Game of the Century',
    ledgerTitle: 'Donald Byrne vs Bobby Fischer',
    white: 'Donald Byrne',
    black: 'Bobby Fischer',
    event: 'Third Lessing J. Rosenwald Trophy Tournament',
    site: 'Marshall Chess Club, New York',
    date: '17 October 1956',
    round: '8',
    result: '0–1',
    eco: 'D97',
    opening: 'Grünfeld Defence',
    kind: 'game',
    href: '/games/game-of-the-century',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
    secondarySourceName: 'Wikipedia: Game of the Century',
    secondarySourceUrl: 'https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)',
    context:
      'Fischer, then 13 years old, played Donald Byrne in the third Rosenwald Trophy tournament at the Marshall Chess Club in New York. The score in this archive is the complete game, beginning with 1.Nf3.',
    whyItMatters:
      'The game is usually treated as Fischer’s arrival on the international stage. Its most discussed move is 17...Be6, the bishop move that begins the forced sequence associated with the game.',
    criticalSan: 'Be6',
    criticalNote:
      'Fischer allows his queen on b6 to be taken. After 18.Bxb6 Bxc4+ the attack proceeds by checks. The move is documented in the score; the explanatory note here is historical interpretation, not a report of Fischer’s private reasoning.',
  },
  {
    slug: 'taimanov-1971',
    title: 'Candidates Quarter-Final, 1971',
    ledgerTitle: 'Fischer vs Mark Taimanov — match',
    white: 'Bobby Fischer',
    black: 'Mark Taimanov',
    event: 'Candidates Quarter-Final',
    site: 'Vancouver',
    date: '1971',
    round: 'Six games',
    result: 'Fischer 6–0',
    eco: 'Multiple',
    opening: 'King’s Indian, Sicilian and Grünfeld',
    kind: 'match',
    href: '/games/taimanov-1971',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971',
    context:
      'Fischer met Mark Taimanov in the 1971 Candidates quarter-final. All six game scores are included here, with Game 6 available as the featured position.',
    whyItMatters:
      'The 6–0 result was the first of Fischer’s three Candidates victories that year. It is the opening chapter of the sequence that led to Reykjavik in 1972.',
    criticalSan: 'N1c3',
    criticalNote:
      'This archive’s positions are drawn directly from the move records; no private commentary by Fischer is assumed.',
  },
  {
    slug: 'larsen-1971',
    title: 'Candidates Semi-Final, 1971',
    ledgerTitle: 'Fischer vs Bent Larsen — match',
    white: 'Bobby Fischer',
    black: 'Bent Larsen',
    event: 'Candidates Semi-Final',
    site: 'Denver',
    date: '1971',
    round: 'Six games',
    result: 'Fischer 6–0',
    eco: 'B20, C19, B88 and E97',
    opening: 'Varied',
    kind: 'match',
    href: '/games/larsen-1971',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971',
    context:
      'Fischer faced Bent Larsen in Denver in the semi-final. The six scores are included here; the match is another 6–0 result.',
    whyItMatters:
      'Larsen was one of the strongest players outside the Soviet Union. The match is part of the 1971 campaign that took Fischer from challenger to world-title challenger.',
    criticalSan: 'Qxd5',
    criticalNote:
      'In the first game, 20.Qxd5 begins the finishing sequence against Larsen. The score is verified here against the library record; the commentary is this archive’s interpretation.',
  },
  {
    slug: 'petrosian-1971',
    title: 'Candidates Final, 1971',
    ledgerTitle: 'Fischer vs Tigran Petrosian — match',
    white: 'Bobby Fischer',
    black: 'Tigran Petrosian',
    event: 'Candidates Final',
    site: 'Buenos Aires',
    date: '1971',
    round: 'Nine games',
    result: 'Fischer 6½–2½',
    eco: 'Multiple',
    opening: 'Sicilian, French, Russian Game and English',
    kind: 'match',
    href: '/games/petrosian-1971',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971',
    context:
      'Fischer played former World Champion Tigran Petrosian in Buenos Aires. The match lasted nine games and finished 6½–2½ in Fischer’s favour.',
    whyItMatters:
      'The final against Petrosian was the last hurdle before the 1972 world championship. Game 7 is one of the score’s clearest positional performances.',
    criticalSan: 'Bxe7',
    criticalNote:
      'In Game 7, 17.Bxe7 forces a exchange of bishops and is followed by 18.b4. The historical point is recorded in the score; the positional reading here is interpretation.',
  },
  {
    slug: 'spassky-1972',
    title: 'World Championship, Reykjavik 1972',
    ledgerTitle: 'Bobby Fischer vs Boris Spassky — World Championship',
    white: 'Bobby Fischer',
    black: 'Boris Spassky',
    event: 'World Chess Championship',
    site: 'Laugardalshöll, Reykjavik',
    date: '11 July – 1 September 1972',
    round: '21 games',
    result: 'Fischer 12½–8½',
    eco: 'Multiple',
    opening: 'Nimzo-Indian, Sicilian, Ruy Lopez and others',
    kind: 'championship',
    href: '/world-championship',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972',
    secondarySourceName: '365Chess match record',
    secondarySourceUrl: 'https://www.365chess.com/tournaments/World_Championship_28th_1972',
    context:
      'The 1972 World Chess Championship was played in Reykjavik over 21 completed or awarded games. Fischer won 12½–8½ after Game 21; Game 2 had been awarded to Spassky as a forfeit.',
    whyItMatters:
      'The match made Fischer the 11th undisputed World Chess Champion and became one of the most widely followed chess events of the Cold War era. Every game has a separate replay in the World Championship chapter.',
  },
];

export function featuredGameBySlug(slug: string): FeaturedGame | undefined {
  return FEATURED_GAMES.find((game) => game.slug === slug);
}

export const GAME_ROUTE_SLUGS = FEATURED_GAMES.filter((game) => game.kind === 'game' || game.kind === 'match').map(
  (game) => game.slug,
);

export const MATCH_LIST = Object.values(MATCHES);
