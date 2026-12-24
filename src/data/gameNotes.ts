import type { AnnotationKind } from '@/features/chess/types';

export interface GameNote {
  san: string;
  /** Zero-based occurrence when the same SAN appears more than once in a score. */
  occurrence?: number;
  title: string;
  text: string;
  kind: AnnotationKind;
  sourceLabel: string;
  sourceUrl: string;
}

const BYRNE_SOURCE = {
  sourceLabel: 'chess.rodeo library',
  sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
};

const I1972_SOURCE = {
  sourceLabel: 'chess.rodeo library',
  sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972',
};

export const GAME_NOTES: Record<string, GameNote[]> = {
  'byrne-1956': [
    {
      san: 'Be6',
      title: '17...Be6: the queen is left to be taken',
      text:
        'Fischer’s bishop move leaves the queen on b6 attacked by the bishop on c5. White can take the queen with 18.Bxb6, but after 18...Bxc4+ Black has checks and a forcing attack. The move is in the verified score; this explanation is historical interpretation, and the engine panel gives a modern assessment.',
      kind: 'interpretation',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Bxb6',
      title: '18.Bxb6: the queen is taken',
      text:
        'White accepts the offer and captures the queen on b6. The move is in the score; that obtaining the queen for bishop and rook was not sufficient compensation is this archive’s reading of the position.',
      kind: 'interpretation',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Bxc4',
      title: '18...Bxc4+: the check that begins the attack',
      text:
        'Fischer answers the capture with check along the a2–g8 diagonal. The check is a fact of the score; describing it as the start of the forcing sequence is interpretation.',
      kind: 'interpretation',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Ne2',
      occurrence: 1,
      title: '21...Ne2+: repeating the check',
      text:
        'The knight returns to e2 with check. Both this move and 19...Ne2+ are in the verified score; no claim is made here about what Fischer calculated move by move.',
      kind: 'documented',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Nxd1',
      title: '25...Nxd1: the knight takes the rook',
      text:
        'After 24...Ra4 25.Qxb6, the knight takes the rook on d1. The material count and the move sequence are recorded facts; the assessment of the position belongs to analysis, not to the score.',
      kind: 'documented',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Ne4',
      title: '31...Ne4: the knight returns to the centre',
      text:
        'Fischer brings the knight back to e4. The move is part of the verified score; engine analysis after it is labelled separately as engine output.',
      kind: 'documented',
      ...BYRNE_SOURCE,
    },
    {
      san: 'Rc2',
      title: '41...Rc2#: the score ends in mate',
      text:
        'The final move of the game delivers checkmate. The score is complete and ends 0–1; the checkmate label is a fact about the recorded position, not an added annotation.',
      kind: 'documented',
      ...BYRNE_SOURCE,
    },
  ],
  '1972:1': [
    {
      san: 'Kd6',
      occurrence: 1,
      title: '56.Kd6: the final king move',
      text:
        'In the longest game of the match, Spassky brings his king to d6. The move is part of the score; the reading of it as an endgame technical decision is this archive’s interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
  ],
  '1972:3': [
    {
      san: 'Bxh5',
      title: '12.Bxh5: an exchange after a two-point deficit',
      text:
        'After the Game 2 forfeit, Fischer was two points behind. In Game 3 he captured the knight on h5 with his bishop; after 12...gxh5 the position opened along the kingside. The move is documented in the score; the context is historical.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
  ],
  '1972:6': [
    {
      san: 'Qa4',
      title: '12.Qa4: the opening move',
      text:
        'The queen steps to a4 in a closed Queen’s Gambit Declined. The move is part of the Game 6 score; any modern evaluation belongs to Stockfish, not to the historical record.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'Rc1',
      title: '11.Rc1: a rook takes the c-file',
      text:
        'Fischer places a rook on c1 before the position is fully open. The move is in the verified score; the description of it as a strategic build-up is interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'c4',
      title: '1.c4: the Queen’s Gambit surprise',
      text:
        'Game 6 opens with 1.c4. The 1972 chapter notes that Fischer had rarely chosen it in serious play; the move itself is documented in the score.',
      kind: 'documented',
      ...I1972_SOURCE,
    },
    {
      san: 'Nxe6',
      title: '19.Nxe6: bishop for knight',
      text:
        'Fischer exchanges his bishop on e6 for the knight, and 19...fxe6 follows. The sequence is in the score; the positional judgement is interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'e4',
      title: '20.e4: the central advance',
      text:
        'The 1972 chapter identifies 20.e4 as the key move of Game 6. The move is in the verified score; calling it the turning point is this archive’s reading, with modern evaluation left to Stockfish.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'e5',
      title: '22.e5: the pawn pushes on',
      text:
        'White advances the pawn to e5, gaining space and restricting Black’s pieces. The move is part of the record; the explanation is interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'Rxf6',
      title: '38.Rxf6: the rook takes on f6',
      text:
        'Fischer gives up the exchange to strip the pawn shield: 38...gxf6 39.Rxf6 leaves Black under a heavy attack. The moves are documented; the verdict is historical interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
    {
      san: 'Qf4',
      title: '41.Qf4: Spassky resigns',
      text:
        'The score of Game 6 ends after 41.Qf4 with Spassky’s resignation. The result is a fact of the record; the appraisal of the attack belongs to commentary.',
      kind: 'documented',
      ...I1972_SOURCE,
    },
  ],
  '1972:21': [
    {
      san: 'Bxh2+',
      title: '20...Bxh2+: the bishop on h2',
      text:
        'Fischer needed a win to reach 12½ points. With 20...Bxh2+ he gives up the bishop for the h2 pawn; after 21.Kxh2 Rxd5, the game went into an endgame that Fischer eventually won when Spassky resigned. The moves are in the score; the description of the move as a resource is historical interpretation.',
      kind: 'interpretation',
      ...I1972_SOURCE,
    },
  ],
  '1971:petrosian:7': [
    {
      san: 'Bxe7',
      title: '17.Bxe7: removing the bishop',
      text:
        'In the seventh game of the Candidates final, Fischer exchanges the bishop on e7. After 17...Rxe7, 18.b4 binds the queenside. The move is from the score; the positional explanation is interpretation.',
      kind: 'interpretation',
      sourceLabel: 'chess.rodeo library',
      sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971',
    },
  ],
  '1971:larsen:1': [
    {
      san: 'Qxd5',
      title: '20.Qxd5: the attack on d5',
      text:
        'In the first Game of the semi-final, Fischer plays 20.Qxd5. The move is part of the verified score; engine analysis after it is labelled as engine output.',
      kind: 'interpretation',
      sourceLabel: 'chess.rodeo library',
      sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971',
    },
  ],
};

export function notesForGame(key: string): GameNote[] {
  return GAME_NOTES[key] ?? [];
}

export function gameKeyForMatch(match: string, round: number): string {
  if (match === '1972') return `1972:${round}`;
  if (match === 'petrosian-1971') return `1971:petrosian:${round}`;
  if (match === 'larsen-1971') return `1971:larsen:${round}`;
  if (match === 'taimanov-1971') return `1971:taimanov:${round}`;
  return `${match}:${round}`;
}
