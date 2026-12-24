export interface MasterclassStep {
  id: string;
  title: string;
  /** Editorial note shown above the board; labelled as interpretation where it argues. */
  note: string;
  puzzleId?: string;
  experimentId?: string;
  /** Curated key in the career archive, e.g. "1972:6" or "byrne-1956". */
  archiveKey?: string;
  targetSan?: string;
  targetOccurrence?: number;
}

export interface MasterclassCourse {
  id: string;
  title: string;
  level: string;
  summary: string;
  steps: MasterclassStep[];
}

/**
 * Four courses assembled from already verified material: the laboratory
 * experiments and puzzles, and positions in the career archive whose target
 * move is part of the checked annotation record.
 */
export const MASTERCLASS_COURSES: MasterclassCourse[] = [
  {
    id: '1972-in-six',
    title: '1972 in six lessons',
    level: 'Course · six steps',
    summary:
      'The Reykjavík match through six recorded positions: the opening surprise of Game 6, the must-win Game 3, the bishop sacrifice of Game 21, the long endgame of Game 1 and more.',
    steps: [
      {
        id: 'm1972-1',
        title: 'Game 3: the exchange on h5',
        note: 'After falling two points behind, Fischer won Game 3 on 16 July 1972. Find the capture on h5 from the verified score. The prompt is a position study; no claim is made about Fischer’s private thoughts.',
        puzzleId: 'puzzle-exchange-bxh5',
      },
      {
        id: 'm1972-2',
        title: 'Game 6: the rook lift before the position opens',
        note: 'Fischer brings a rook to the c-file before the centre opens in Game 6. This archive reads the move as a positional preparation; the move itself is in the score.',
        experimentId: 'strategic-planning',
      },
      {
        id: 'm1972-3',
        title: 'Game 6: the queen steps to a4',
        note: '12.Qa4 begins the middlegame of Game 6 after 11...Be6. The historical target comes directly from the PGN; the engine gives a modern assessment.',
        puzzleId: 'puzzle-opening-qa4',
      },
      {
        id: 'm1972-4',
        title: 'Game 6: the knight goes to e6',
        note: 'In Game 6, 18.Nxe6 is the next step in the same plan. The move is verified in the score; the reading of it here is interpretation.',
        archiveKey: '1972:6',
        targetSan: 'Nxe6',
      },
      {
        id: 'm1972-5',
        title: 'Game 21: the bishop lands on h2',
        note: 'The final game needed a win to secure the title. 20...Bxh2+ begins the liquidation on the kingside. The move is in the score; the engine panel is separate.',
        puzzleId: 'puzzle-sacrifice-bxh2',
      },
      {
        id: 'm1972-6',
        title: 'Game 1: the king walks to d6',
        note: 'The first game of the match reached a long endgame. The final move was Spassky’s 56.Kd6 and Fischer resigned after it. The score is complete in the archive.',
        experimentId: 'precision',
      },
    ],
  },
  {
    id: 'attacking-play',
    title: 'Fischer’s attacking play',
    level: 'Course · six steps',
    summary:
      'The forcing moves that made the Game of the Century and the 1972 games famous, taken from the verified scores and the archive’s labelled annotations.',
    steps: [
      {
        id: 'mattack-1',
        title: '1956: the bishop move that leaves the queen',
        note: '17...Be6 allows 18.Bxb6; after 18...Bxc4+ the attack proceeds by checks. The move is documented; the explanation is historical interpretation.',
        puzzleId: 'puzzle-tactical-be6',
      },
      {
        id: 'mattack-2',
        title: '1956: White takes the queen',
        note: 'White accepts the offer with 18.Bxb6. That the queen was not sufficient compensation is this archive’s reading of the position.',
        archiveKey: 'byrne-1956',
        targetSan: 'Bxb6',
      },
      {
        id: 'mattack-3',
        title: '1956: the bishop check on c4',
        note: '18...Bxc4+ is the check that sets the forcing sequence in motion; the game score carries it as a fact.',
        archiveKey: 'byrne-1956',
        targetSan: 'Bxc4',
      },
      {
        id: 'mattack-4',
        title: '1956: the knight goes to e4',
        note: '31...Ne4 is part of the same combination. The archive marks the move in the annotation panel and keeps engine alternatives separate.',
        archiveKey: 'byrne-1956',
        targetSan: 'Ne4',
      },
      {
        id: 'mattack-5',
        title: '1956: the final move',
        note: '41...Rc2# ends the Game of the Century. The mate is part of the score; the label “mate” is a chess fact.',
        puzzleId: 'puzzle-mate-rc2',
      },
      {
        id: 'mattack-6',
        title: '1971: the attack on d5',
        note: 'In the first game of the Candidates semi-final against Larsen, 20.Qxd5 is part of the verified score; the engine analysis after it is labelled as engine output.',
        archiveKey: 'larsen-1971:1',
        targetSan: 'Qxd5',
      },
    ],
  },
  {
    id: 'endgame-precision',
    title: 'Endgame precision',
    level: 'Course · five steps',
    summary:
      'Positions where the recorded move converts a small edge or saves a difficult ending, drawn from the 1971 and 1972 matches and the laboratory’s precision and endgame experiments.',
    steps: [
      {
        id: 'mend-1',
        title: '1971: remove the bishop on e7',
        note: 'In Game 7 against Petrosian, 17.Bxe7 forces an exchange of bishops and is followed by 18.b4. The historical point is in the score; the positional reading is interpretation.',
        experimentId: 'positional-understanding',
      },
      {
        id: 'mend-2',
        title: '1971: the same exchange as a puzzle',
        note: 'Find 17.Bxe7 in the Candidates final. The move is part of the verified score and the engine panel gives a modern assessment.',
        puzzleId: 'puzzle-positional-bxe7',
      },
      {
        id: 'mend-3',
        title: '1972: the bishop is left on h2',
        note: 'In Game 21, Fischer’s bishop sacrifice on h2 begins the kingside liquidation. Find the move from the verified score.',
        experimentId: 'endgame-technique',
      },
      {
        id: 'mend-4',
        title: '1972: the final move of Game 1',
        note: '56.Kd6 ended the first game of the match; Fischer resigned after it. The move is in the verified score.',
        archiveKey: '1972:1',
        targetSan: 'Kd6',
        targetOccurrence: 1,
      },
      {
        id: 'mend-5',
        title: '1972: the queen lands on f4',
        note: '41.Qf4 is the move after which Spassky resigned Game 6. The record carries the move and the result; the annotation here is interpretation.',
        archiveKey: '1972:6',
        targetSan: 'Qf4',
      },
    ],
  },
  {
    id: 'guess-the-move-archive',
    title: 'Guess-the-move archive',
    level: 'Course · six steps',
    summary:
      'A short tour of positions across the archive — from the 1956 Game of the Century to the 1971 and 1972 matches — using the same guess-the-move player as the trainer.',
    steps: [
      {
        id: 'mtour-1',
        title: '1956: the first move of the game',
        note: 'The Game of the Century begins with 1.Nf3. Find White’s opening move from the start position.',
        archiveKey: 'byrne-1956',
        targetSan: 'Nf3',
      },
      {
        id: 'mtour-2',
        title: '1971: the queen takes on d5',
        note: 'Game 1 of the 1971 semi-final against Larsen: 20.Qxd5 enters the decisive phase of the game.',
        archiveKey: 'larsen-1971:1',
        targetSan: 'Qxd5',
      },
      {
        id: 'mtour-3',
        title: '1972: the exchange on h5',
        note: 'Game 3 of the match: the capture on h5 is Fischer’s recorded move.',
        archiveKey: '1972:3',
        targetSan: 'Bxh5',
      },
      {
        id: 'mtour-4',
        title: '1972: the knight goes to e6',
        note: 'Game 6: the knight lands on e6 as the advantage grows.',
        archiveKey: '1972:6',
        targetSan: 'Nxe6',
      },
      {
        id: 'mtour-5',
        title: '1972: the bishop checks on h2',
        note: 'Game 21: the sacrifice on h2 begins the sequence that wins the title.',
        archiveKey: '1972:21',
        targetSan: 'Bxh2+',
      },
      {
        id: 'mtour-6',
        title: '1971: the bishop takes on e7',
        note: 'Game 7 of the Candidates final: the bishop exchange on e7 is the recorded move.',
        archiveKey: 'petrosian-1971:7',
        targetSan: 'Bxe7',
      },
    ],
  },
];

export function courseById(id: string): MasterclassCourse | undefined {
  return MASTERCLASS_COURSES.find((course) => course.id === id);
}
