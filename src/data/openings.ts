import type { SourceLink } from './timeline';

export interface OpeningFamily {
  id: string;
  label: string;
  shortLabel: string;
  path: string[];
  fischerColor: 'white' | 'black' | 'both';
  description: string;
  note: string;
  source: SourceLink;
}

export const OPENING_FAMILIES: OpeningFamily[] = [
  {
    id: 'all',
    label: 'All included games',
    shortLabel: 'All',
    path: [],
    fischerColor: 'both',
    description:
      'Every verified score in the archive corpus. The frequency at each node is the frequency within these games, not an all-time database claim.',
    note:
      'The explorer is computed in the browser from the included PGN records: the 60 games of My 60 Memorable Games, the 1956 Game of the Century, the 1971 Candidates matches and the 1972 World Championship.',
    source: { label: 'chess.rodeo library', url: 'https://chess.rodeo/library/players/fischer' },
  },
  {
    id: 'ruy-lopez',
    label: 'Ruy Lopez',
    shortLabel: 'Ruy Lopez',
    path: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    fischerColor: 'white',
    description:
      'The Ruy Lopez begins 1.e4 e5 2.Nf3 Nc6 3.Bb5. Fischer played it with White throughout his career, including the 1972 match; this tree follows those White games.',
    note:
      'The explorer opens at the position after 3.Bb5 and counts only Fischer’s games as White. The engine panel is separate from the historical tree.',
    source: { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
  },
  {
    id: 'king-indian',
    label: 'King’s Indian Defence',
    shortLabel: 'King’s Indian',
    path: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],
    fischerColor: 'black',
    description:
      'Fischer used the King’s Indian Defence as Black in the late 1950s and early 1960s. This tree starts after the main King’s Indian setup.',
    note:
      'The King’s Indian tree is seeded at 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6. Games are grouped by the move sequence from that seed; a transposition with a different move order is not merged into the same branch.',
    source: { label: 'chess.rodeo: Fischer game archive', url: 'https://chess.rodeo/library/players/fischer' },
  },
  {
    id: 'sicilian',
    label: 'Sicilian Defence',
    shortLabel: 'Sicilian',
    path: ['e4', 'c5'],
    fischerColor: 'black',
    description:
      'The Sicilian Defence begins 1.e4 c5. Fischer met it with White and played it himself; this tree follows the games he played as Black, most famously in his Najdorf defences.',
    note:
      'The Sicilian tree starts after 1...c5 and counts only Fischer’s games as Black. The archive separates move frequencies from engine lines; Stockfish does not add moves to the historical tree.',
    source: { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
  },
  {
    id: 'nimzo-indian',
    label: 'Nimzo-Indian Defence',
    shortLabel: 'Nimzo-Indian',
    path: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
    fischerColor: 'black',
    description:
      'The Nimzo-Indian begins 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4. Fischer played it as Black in the 1972 match, including Game 5 at Reykjavík.',
    note:
      'The Nimzo-Indian tree begins after 3...Bb4. The Game 5 position is in the 1972 chapter; the opening explorer counts only the games present in the archive.',
    source: { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
  },
];

export function openingFamilyById(id: string): OpeningFamily | undefined {
  return OPENING_FAMILIES.find((family) => family.id === id);
}
