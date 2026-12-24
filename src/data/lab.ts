export type SpecLocator =
  | { kind: 'json'; path: string; sourceUrl?: string }
  | { kind: 'match'; match: '1972' | 'taimanov-1971' | 'larsen-1971' | 'petrosian-1971'; round: number; sourceUrl?: string };

export interface MindExperiment {
  id: string;
  concept: string;
  title: string;
  summary: string;
  historicalContext: string;
  game: SpecLocator;
  targetSan: string;
  /** Zero-based occurrence when the same SAN appears more than once. */
  targetOccurrence?: number;
  prompt: string;
  noteKind: 'interpretation' | 'documented';
  sourceUrl: string;
  sourceLabel: string;
}

export const MIND_EXPERIMENTS: MindExperiment[] = [
  {
    id: 'tactical-vision',
    concept: 'Tactical vision',
    title: 'The move the game is remembered for',
    summary:
      'Fischer, thirteen years old, meets Donald Byrne at the Marshall Chess Club. Choose the move you would play before the combination begins.',
    historicalContext:
      'The game was played on 17 October 1956 in the Rosenwald Trophy tournament. Fischer had Black. The move 17...Be6 is the point at which the game’s forcing sequence begins.',
    game: { kind: 'json', path: '/data/byrne-fischer-1956.json' },
    targetSan: 'Be6',
    prompt: 'Choose a move for Black in the position after 17.Kf1.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'opening-preparation',
    concept: 'Opening preparation',
    title: 'The opening choice in Game 6',
    summary:
      'The Queen’s Gambit Declined in Game 6 of the 1972 match becomes a closed positional fight. Choose White’s move at the end of the opening phase.',
    historicalContext:
      'Game 6 was played in Reykjavík on 23 July 1972. The score is complete in this archive; this position comes after the opening moves of the Queen’s Gambit Declined.',
    game: { kind: 'match', match: '1972', round: 6 },
    targetSan: 'Qa4',
    prompt: 'Choose a move for White in the position after 11...Be6.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/fischer-spassky-world-championship-28th-1972-r6',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'positional-understanding',
    concept: 'Positional understanding',
    title: 'Removing the bishop, then fixing the pawns',
    summary:
      'In Game 7 of the 1971 Candidates final, Fischer exchanges the bishop on e7 and follows with a queenside advance. Choose the exchange.',
    historicalContext:
      'Fischer played Tigran Petrosian in Buenos Aires in 1971. The seventh game of the match ended 1–0; the score is in the 1971 Candidates archive.',
    game: { kind: 'match', match: 'petrosian-1971', round: 7 },
    targetSan: 'Bxe7',
    prompt: 'Choose a move for White in the position after 16...Rfe8.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/fischer-petrosian-candidats-final-1971-r7',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'endgame-technique',
    concept: 'Endgame technique',
    title: 'The bishop on h2 and the final win',
    summary:
      'Game 21 of the 1972 match needed a win to secure the title. Choose the move that begins the liquidation on the kingside.',
    historicalContext:
      'The final game began in Reykjavík on 31 August 1972 and was adjourned; Spassky resigned the next day. Fischer had Black and won, reaching 12½–8½. The score is complete in the World Championship chapter.',
    game: { kind: 'match', match: '1972', round: 21 },
    targetSan: 'Bxh2+',
    prompt: 'Choose a move for Black in the position after 20.Rxd5.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/spassky-fischer-world-championship-28th-1972-r21',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'calculation',
    concept: 'Calculation',
    title: 'The final move of the Game of the Century',
    summary:
      'The 1956 score ends with a mating move. Choose Black’s last move in the game.',
    historicalContext:
      'The final position follows a forcing sequence that began with 17...Be6. The score in the archive ends after 41...Rc2.',
    game: { kind: 'json', path: '/data/byrne-fischer-1956.json' },
    targetSan: 'Rc2',
    prompt: 'Choose a move for Black in the final position of the game.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'strategic-planning',
    concept: 'Strategic planning',
    title: 'The rook lift to c1',
    summary:
      'In Game 6, Fischer brings a rook to the c-file before the position opens. Choose the move.',
    historicalContext:
      'Game 6 was played in Reykjavík in 1972. This position comes after 10.Nxd5 exd5 in the Queen’s Gambit Declined.',
    game: { kind: 'match', match: '1972', round: 6 },
    targetSan: 'Rc1',
    prompt: 'Choose a move for White in the position after 10...exd5.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/fischer-spassky-world-championship-28th-1972-r6',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'precision',
    concept: 'Precision',
    title: 'The king walks to d6',
    summary:
      'Game 1 of the 1972 match reached a long endgame. Choose the final move, which brings the white king to d6.',
    historicalContext:
      'The first game of the match was played on 11 July 1972 and ended 1–0. The final move was Spassky’s 56.Kd6; Fischer resigned after it. The score is in this archive.',
    game: { kind: 'match', match: '1972', round: 1 },
    targetSan: 'Kd6',
    targetOccurrence: 1,
    prompt: 'Choose a move for White in the final endgame position.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/spassky-fischer-world-championship-28th-1972-r1',
    sourceLabel: 'chess.rodeo library',
  },
  {
    id: 'psychological-pressure',
    concept: 'Psychological pressure',
    title: 'A must-win Game 3',
    summary:
      'After falling two points behind, Fischer faced Game 3. Choose the exchange on h5 from the game score.',
    historicalContext:
      'Game 2 was a forfeit; Spassky led 2–0. Game 3 on 16 July 1972 was Fischer’s first win of the match. The move 12.Bxh5 is in the score; no claim is made here about Fischer’s private thoughts.',
    game: { kind: 'match', match: '1972', round: 3 },
    targetSan: 'Bxh5',
    prompt: 'Choose a move for White in the position after 11...Nh5.',
    noteKind: 'interpretation',
    sourceUrl: 'https://chess.rodeo/library/games/spassky-fischer-world-championship-28th-1972-r3',
    sourceLabel: 'chess.rodeo library',
  },
];

export interface PuzzleRecord {
  id: string;
  title: string;
  difficulty: 'Study' | 'Advanced' | 'Master';
  game: SpecLocator;
  targetSan: string;
  /** Zero-based occurrence when the same SAN appears more than once. */
  targetOccurrence?: number;
  prompt: string;
  hints: string[];
  idea: string;
  gameResult: string;
  sourceUrl: string;
}

export const PUZZLES: PuzzleRecord[] = [
  {
    id: 'puzzle-opening-qa4',
    title: 'The queen steps to a4',
    difficulty: 'Study',
    game: { kind: 'match', match: '1972', round: 6 },
    targetSan: 'Qa4',
    prompt: 'Find Fischer’s move for White after 11...Be6.',
    hints: [
      'The move is a queen move; it is not a capture.',
      'The queen leaves the centre and looks at the queenside.',
    ],
    idea:
      'Fischer’s move 12.Qa4 begins the middlegame of Game 6. The historical target comes directly from the PGN; the engine panel gives a modern assessment, not a claim about Fischer’s thoughts.',
    gameResult: '1–0',
    sourceUrl: 'https://chess.rodeo/library/games/fischer-spassky-world-championship-28th-1972-r6',
  },
  {
    id: 'puzzle-positional-bxe7',
    title: 'Remove the bishop on e7',
    difficulty: 'Study',
    game: { kind: 'match', match: 'petrosian-1971', round: 7 },
    targetSan: 'Bxe7',
    prompt: 'Find Fischer’s move for White after 16...Rfe8.',
    hints: [
      'The move is a bishop capture.',
      'The bishop on c5 takes on e7.',
    ],
    idea:
      '17.Bxe7 is followed by 17...Rxe7 and 18.b4. The archive reads the sequence as a positional simplification; the move itself is part of the verified score.',
    gameResult: '1–0',
    sourceUrl: 'https://chess.rodeo/library/games/fischer-petrosian-candidats-final-1971-r7',
  },
  {
    id: 'puzzle-sacrifice-bxh2',
    title: 'The bishop sacrifice on h2',
    difficulty: 'Advanced',
    game: { kind: 'match', match: '1972', round: 21 },
    targetSan: 'Bxh2+',
    prompt: 'Find Fischer’s move for Black after 20.Rxd5.',
    hints: [
      'It is a bishop move that gives check.',
      'The bishop takes the pawn on h2.',
    ],
    idea:
      '20...Bxh2+ brings the king to h2; after 21.Kxh2 Rxd5 the game continued. Fischer won Game 21, reaching 12½ points and the title. The reading is historical interpretation.',
    gameResult: '0–1',
    sourceUrl: 'https://chess.rodeo/library/games/spassky-fischer-world-championship-28th-1972-r21',
  },
  {
    id: 'puzzle-exchange-bxh5',
    title: 'The exchange on h5',
    difficulty: 'Advanced',
    game: { kind: 'match', match: '1972', round: 3 },
    targetSan: 'Bxh5',
    prompt: 'Find Fischer’s move for White after 11...Nh5.',
    hints: [
      'The move is a bishop capture on the edge of the board.',
      'It is 12.Bxh5.',
    ],
    idea:
      'Fischer captured the knight on h5; after 12...gxh5 the game continued 13.Nc4. The move belongs to the score and the 1972 match context; the interpretation is not presented as Fischer’s private reasoning.',
    gameResult: '0–1',
    sourceUrl: 'https://chess.rodeo/library/games/spassky-fischer-world-championship-28th-1972-r3',
  },
  {
    id: 'puzzle-tactical-be6',
    title: 'The queen sacrifice',
    difficulty: 'Master',
    game: { kind: 'json', path: '/data/byrne-fischer-1956.json' },
    targetSan: 'Be6',
    prompt: 'Find Fischer’s move for Black after 17.Kf1.',
    hints: [
      'The move is a bishop move that leaves the queen on b6 to be taken.',
      'It is the move the Game of the Century is usually remembered for.',
    ],
    idea:
      '17...Be6 allows 18.Bxb6. After 18...Bxc4+ the attack proceeds with checks and culminates in 41...Rc2#. The move is documented in the score; this explanatory note is historical interpretation.',
    gameResult: '0–1',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
  },
  {
    id: 'puzzle-mate-rc2',
    title: 'The last move is mate',
    difficulty: 'Master',
    game: { kind: 'json', path: '/data/byrne-fischer-1956.json' },
    targetSan: 'Rc2',
    prompt: 'Find Fischer’s final move for Black in the Game of the Century.',
    hints: [
      'The move is a rook move.',
      'The rook ends on c2 and it is checkmate.',
    ],
    idea:
      '41...Rc2# ends the Game of the Century. The mate is part of the score; the label “mate” is a chess fact, not an invented historical document.',
    gameResult: '0–1',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
  },
];

export function experimentById(id: string): MindExperiment | undefined {
  return MIND_EXPERIMENTS.find((experiment) => experiment.id === id);
}

export function puzzleById(id: string): PuzzleRecord | undefined {
  return PUZZLES.find((puzzle) => puzzle.id === id);
}
