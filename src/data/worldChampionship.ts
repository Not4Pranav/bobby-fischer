/**
 * The 1972 World Championship, game by game.
 *
 * Every entry is tied to the verified score (chess.rodeo) and to the sourced
 * match history (Wikipedia). `record`, `turningPoint` and `context` are
 * documented facts or sourced historical context; `reading` is interpretation and
 * is labelled as such wherever it is shown.
 */

export interface ChampionshipSource {
  label: string;
  url: string;
}

export type ChampionshipAnnotation = 'documented' | 'interpretation';

export interface ChampionshipEntry {
  round: number;
  date: string;
  site: string;
  white: 'Spassky' | 'Fischer';
  black: 'Spassky' | 'Fischer';
  /** Result from White's perspective, as in the verified score. */
  result: '1-0' | '0-1' | '½-½';
  outcome: 'Fischer win' | 'Spassky win' | 'Draw' | 'Spassky wins by forfeit';
  eco: string;
  opening: string;
  headline: string;
  /** Documented: what the score and the record show. */
  record: string;
  /** Documented: the move or moment that changed the game. */
  turningPoint: string;
  /** Documented historical context around the game. */
  context: string;
  /** Interpretation, labelled in the interface. */
  reading: string;
  kind: ChampionshipAnnotation;
  fischerPoints: number;
  spasskyPoints: number;
  forfeit?: boolean;
  sources: ChampionshipSource[];
}

export const WORLD_CHAMPIONSHIP_SOURCES: ChampionshipSource[] = [
  {
    label: 'Wikipedia: World Chess Championship 1972',
    url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972',
  },
  {
    label: 'chess.rodeo: Fischer vs Spassky, 1972 — game scores',
    url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972',
  },
  {
    label: '365Chess: World Championship 28th, 1972 — round record',
    url: 'https://www.365chess.com/tournaments/World_Championship_28th_1972',
  },
];

const WIKI: ChampionshipSource = WORLD_CHAMPIONSHIP_SOURCES[0];
const RODEO: ChampionshipSource = WORLD_CHAMPIONSHIP_SOURCES[1];

function entry(
  data: Omit<ChampionshipEntry, 'sources' | 'kind'> & { kind?: ChampionshipAnnotation },
): ChampionshipEntry {
  return { ...data, kind: data.kind ?? 'documented', sources: [WIKI, RODEO] };
}

const REYKJAVIK = 'Laugardalshöll, Reykjavík';

export const MATCH_1972: ChampionshipEntry[] = [
  entry({
    round: 1,
    date: '11 July 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '1-0',
    outcome: 'Spassky win',
    eco: 'E56',
    opening: 'Nimzo-Indian, main line',
    headline: 'A bishop left on h2',
    record:
      'Spassky won Game 1 with White. Fischer arrived about nine minutes after the scheduled start, then played a placid Nimzo-Indian that reached a drawn-looking endgame. Fischer resigned on move 56; Spassky led 1–0.',
    turningPoint:
      'On move 29 Fischer played 29...Bxh2. Spassky answered 30.g3, and the bishop had no route out. The game lasted two days: Spassky adjourned on move 41 and the position was resumed the next day.',
    context:
      'The first game drew about 2,300 spectators. Fischer left the playing table during play to protest the television cameras, and he later told his second, William Lombardy, that the cameras had distracted him.',
    reading:
      'Gligorić and Kasparov have both suggested that Fischer miscalculated the bishop’s escape, overlooking 34.Kxh3 in the line he had planned. That is the analysis of annotators, not a statement from Fischer.',
    kind: 'interpretation',
    fischerPoints: 0,
    spasskyPoints: 1,
  }),
  entry({
    round: 2,
    date: '13 July 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '0-1',
    outcome: 'Spassky wins by forfeit',
    eco: '—',
    opening: 'Forfeit (no moves)',
    headline: 'The game that was never played',
    record:
      'Game 2 was awarded to Spassky by forfeit. Fischer did not appear; chief arbiter Lothar Schmid started Fischer’s clock and, after an hour, declared the game lost under the match rules. The result stands as 0–1 with no moves, and Spassky led 2–0.',
    turningPoint:
      'The forfeit itself is the record: no pawn was moved and no move was scored. Fischer had objected to the film and television cameras, and the organisers had removed some but not all of them.',
    context:
      'The organisers had already removed the camera towers and backstage camera after Game 1. Fischer asked for all cameras out; the arbiter ruled the game forfeited when he did not appear. Fischer formally protested, and the match committee rejected the protest.',
    reading:
      'Later commentary, including Anatoly Karpov’s, has treated the forfeit as a psychological episode in the match. That reading is interpretation; the score contains no moves to analyse.',
    kind: 'interpretation',
    fischerPoints: 0,
    spasskyPoints: 2,
    forfeit: true,
  }),
  entry({
    round: 3,
    date: '16 July 1972',
    site: 'Backstage room, Laugardalshöll, Reykjavík',
    white: 'Spassky',
    black: 'Fischer',
    result: '0-1',
    outcome: 'Fischer win',
    eco: 'A77',
    opening: 'Modern Benoni, classical main line',
    headline: 'Fischer breaks through',
    record:
      'Fischer won Game 3 with Black, his first win against Spassky, to make the score 2–1. The game was adjourned and Spassky resigned the next day after Fischer sealed 41...Bd3+.',
    turningPoint:
      'After 11.Qc2 Fischer played 11...Nh5. Spassky took the knight with 12.Bxh5, and 12...gxh5 opened the g-file for Black’s attack. Spassky’s 15th and 18th moves were later criticised by annotators.',
    context:
      'The game was played in a small room backstage, out of sight of the spectators, after Spassky agreed to the change for one game. It was the first game after the forfeit and is often described as the match’s turning point.',
    reading:
      'Contemporaries found 11...Nh5 antipositional because it allows White to shatter Black’s kingside pawns; Fischer judged that his kingside counterplay was worth it. The move’s assessment is annotation, not part of the score.',
    kind: 'interpretation',
    fischerPoints: 1,
    spasskyPoints: 2,
  }),
  entry({
    round: 4,
    date: '18 July 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B88',
    opening: 'Sicilian, Sozin attack',
    headline: 'A pawn sacrifice, a draw',
    record:
      'Fischer played the Sozin Attack against Spassky’s Sicilian. Spassky sacrificed a pawn and built a kingside attack but could not convert it; the game was drawn after 45 moves.',
    turningPoint:
      'After 17...Bxc5+ Black had a slight advantage according to John Nunn’s analysis. Spassky’s attack never produced a winning continuation, and the game reached a draw.',
    context:
      'Fischer had booked flights home after Game 2 and was persuaded to stay and “give it a trial” under the changed conditions. Game 4 returned to the main hall.',
    reading:
      'Annotators have treated Spassky’s pawn sacrifice as a reasonable practical choice that did not quite yield a win. That is a modern reading of the position, not a claim about either player’s intentions.',
    kind: 'interpretation',
    fischerPoints: 1.5,
    spasskyPoints: 2.5,
  }),
  entry({
    round: 5,
    date: '20 July 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '0-1',
    outcome: 'Fischer win',
    eco: 'E41',
    opening: 'Nimzo-Indian, Hübner variation',
    headline: 'Level at 2½–2½',
    record:
      'Fischer won Game 5 with Black after Spassky resigned on move 27. The result made the score 2½–2½, with Fischer having drawn level from two points behind.',
    turningPoint:
      'Spassky played 27.Qc2 and Fischer answered 27...Bxa4. Spassky resigned: after 28.Qxa4 Qxe4, Black threatens both 29...Qxg2# and 29...Qxe1#.',
    context:
      'The game was another Nimzo-Indian, this time the Hübner Variation. Fischer’s defence left Spassky with weak pawns and a bishop pair without prospects, according to the annotations cited by Wikipedia.',
    reading:
      'Annotators called 27.Qc2 a blunder and the position after 26 moves favourable to Fischer. The move is in the score; the verdict on it is interpretation.',
    kind: 'interpretation',
    fischerPoints: 2.5,
    spasskyPoints: 2.5,
  }),
  entry({
    round: 6,
    date: '23 July 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '1-0',
    outcome: 'Fischer win',
    eco: 'D59',
    opening: 'Queen’s Gambit Declined, Tartakower system',
    headline: 'The Queen’s Gambit surprise',
    record:
      'Fischer opened 1.c4 instead of 1.e4 and transposed into the Queen’s Gambit Declined. He played 20.e4, and Spassky resigned after 41.Qf4. Fischer led for the first time, 3½–2½.',
    turningPoint:
      'Fischer’s 14.Bb5 met 14...a6, and 20.e4 struck at Black’s centre. After 20...d4 and 21.f4 White had the better position; 26.f5 began the final advance.',
    context:
      'It was only the third time Fischer had played 1.c4 in a serious game. Spassky played his favoured Tartakower Defence and, after the game, joined the audience in applauding Fischer’s win.',
    reading:
      'Annotator C. H. O’D. Alexander described the game as the first time Fischer had played the Queen’s Gambit in a serious game and said he played it to perfection. That is a contemporary assessment, not a fact of the score.',
    kind: 'interpretation',
    fischerPoints: 3.5,
    spasskyPoints: 2.5,
  }),
  entry({
    round: 7,
    date: '25 July 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B97',
    opening: 'Sicilian, Najdorf, Poisoned Pawn variation',
    headline: 'The Poisoned Pawn slips',
    record:
      'Spassky played 1.e4 for the first time in the match. Fischer defended with the Poisoned Pawn Variation of the Najdorf and reached a winning endgame, but Spassky found perpetual check and the game was drawn after 49 moves.',
    turningPoint:
      'Fischer won a pawn and consolidated it, but his later play let Spassky back in. In the final position Fischer had two extra pawns and had to repeat checks to avoid being checkmated by Spassky’s two rooks and knight.',
    context:
      'The game was the first appearance of the Poisoned Pawn Variation in the match. Fischer had used it as his main defence to 1.e4 before Reykjavík.',
    reading:
      'Annotator Aivars Gipslis judged that Fischer had the upper hand after 17...Nc6, and that his carelessness later allowed the draw. That is analysis, not a statement by either player.',
    kind: 'interpretation',
    fischerPoints: 4,
    spasskyPoints: 3,
  }),
  entry({
    round: 8,
    date: '27 July 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '1-0',
    outcome: 'Fischer win',
    eco: 'A39',
    opening: 'English, symmetrical, main line with d4',
    headline: 'An exchange given away',
    record:
      'Fischer again played 1.c4. Spassky sacrificed an exchange with 15...b5, giving up a rook for White’s bishop, and Fischer won after 37 moves. Fischer led 5–3.',
    turningPoint:
      'After Spassky’s 19...Nd7, annotators described a terrible mistake that allowed White to win back a pawn and left Black lost. Fischer’s 19.Rfd1 preceded the tactical sequence that decided the game.',
    context:
      'The opening transposed into a position similar to Game 6. The game was played two days after the drawn seventh game and gave Fischer his largest lead of the match so far.',
    reading:
      'Calling 15...b5 dubious and 19...Nd7 a decisive mistake is the assessment of annotators. The moves and result are the record.',
    kind: 'interpretation',
    fischerPoints: 5,
    spasskyPoints: 3,
  }),
  entry({
    round: 9,
    date: '1 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '½-½',
    outcome: 'Draw',
    eco: 'D41',
    opening: 'Queen’s Gambit Declined, Semi-Tarrasch',
    headline: 'A novelty in a quiet draw',
    record:
      'After an illness delay requested by Spassky, the game transposed into the Semi-Tarrasch Defence. Fischer played 9...b5, and the game was drawn after 29 moves.',
    turningPoint:
      'Fischer’s 9...b5 was a theoretical novelty at the time. The game simplified quickly and reached a quiet draw.',
    context:
      'Game 9 had been postponed by two days after Spassky took time off, citing illness. The opening transposed from the Queen’s Gambit.',
    reading:
      'Annotator Bruno Parma judged the position even after 13...0-0. That is an annotation of the position, not a claim about the players’ intentions.',
    kind: 'interpretation',
    fischerPoints: 5.5,
    spasskyPoints: 3.5,
  }),
  entry({
    round: 10,
    date: '3 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '1-0',
    outcome: 'Fischer win',
    eco: 'C95',
    opening: 'Ruy Lopez, closed, Breyer',
    headline: 'The Ruy Lopez bears down',
    record:
      'Fischer played the Breyer Variation of the Ruy Lopez. Spassky’s 25...Qxa5 gave Fischer the initiative; Fischer won after 56 moves under time pressure according to the annotations, and led 6½–3½.',
    turningPoint:
      'After 25...Qxa5 Fischer played 26.Bb3, starting a direct attack on Spassky’s king. Spassky sacrificed the exchange for a pawn, and although he had drawing chances, his later play was inexact.',
    context:
      'The Ruy Lopez was an opening in which Fischer was regarded as an expert. Game 10 extended his lead to three points.',
    reading:
      'Annotators praised 26.Bb3 and noted that Spassky had chances to draw before Fischer’s precise finish. Those judgments are interpretation.',
    kind: 'interpretation',
    fischerPoints: 6.5,
    spasskyPoints: 3.5,
  }),
  entry({
    round: 11,
    date: '6 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '1-0',
    outcome: 'Spassky win',
    eco: 'B97',
    opening: 'Sicilian, Najdorf, Poisoned Pawn variation',
    headline: '14.Nb1',
    record:
      'Spassky won Game 11 with White after Fischer resigned on move 31. It was Spassky’s first win since Games 1 and 2, and Fischer’s only loss with the Poisoned Pawn Variation in a competitive game.',
    turningPoint:
      'Spassky’s 14.Nb1 sent his knight back to its starting square and surprised Fischer. Fischer did not find the best defence, and Spassky trapped his queen before Fischer resigned.',
    context:
      'Game 11 again opened as a Sicilian Najdorf with the Poisoned Pawn. Fischer had lost a point, but still led 6½–4½.',
    reading:
      'Later analysis found that Black could have kept the balance with an accurate reply, and that Fischer was unprepared for 14.Nb1. That is a modern analytical assessment.',
    kind: 'interpretation',
    fischerPoints: 6.5,
    spasskyPoints: 4.5,
  }),
  entry({
    round: 12,
    date: '8 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'D66',
    opening: 'Queen’s Gambit Declined, neo-orthodox',
    headline: 'A bishop ending with no way through',
    record:
      'Fischer opened 1.c4 and transposed into the Queen’s Gambit Declined. Neither player found an advantage, and after 55 moves the game reached an opposite-coloured bishops ending. Spassky had an extra pawn but could not make progress; the draw was agreed.',
    turningPoint:
      'Fischer’s 19.Be4 met 19...Qb8. By 24...a5 the position was even according to annotators, and the game settled into the opposite-coloured bishops ending.',
    context:
      'Game 12 was the second consecutive game in which Fischer opened 1.c4. A quiet game followed.',
    reading:
      'Analysts gave Fischer a slight advantage after 19.Be4 and judged the game even by 24...a5. Those evaluations are annotation.',
    kind: 'interpretation',
    fischerPoints: 7,
    spasskyPoints: 5,
  }),
  entry({
    round: 13,
    date: '10 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '0-1',
    outcome: 'Fischer win',
    eco: 'B04',
    opening: 'Alekhine’s defence, modern variation',
    headline: 'The longest game',
    record:
      'Fischer won Game 13 with Black after 74 moves, the longest game of the match. The game was adjourned at move 42; Fischer analysed through the night, and Spassky missed a draw on move 69. Fischer led 8–5.',
    turningPoint:
      'After 8...a5 Fischer obtained the upper hand. Spassky missed 69.Rc3+, a draw discovered in analysis, and Fischer won the pawns-versus-rook ending.',
    context:
      'The game was adjourned at move 42. Fischer studied the position until 8 a.m.; Spassky’s seconds had concluded that the position was drawn. Spassky resigned on move 74.',
    reading:
      'Botvinnik called it “the highest creative achievement of Fischer”, and Bronstein said it was the game of the match that most appealed to him. Those are contemporary opinions, not statements of fact about the play.',
    kind: 'interpretation',
    fischerPoints: 8,
    spasskyPoints: 5,
  }),
  entry({
    round: 14,
    date: '15 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'D37',
    opening: 'Queen’s Gambit Declined, Harrwitz attack',
    headline: 'A pawn given, a pawn returned',
    record:
      'Game 14 was postponed at Spassky’s request. Fischer blundered a pawn on move 21, Spassky returned the pawn on move 27, and the game was drawn after 40 moves.',
    turningPoint:
      'After Fischer’s 18.Be5, Spassky played 18...Bxa4 and 19...Nc6, getting the upper hand. Fischer’s 21st move lost a pawn, but Spassky’s 27th move gave it back.',
    context:
      'The draw was the first of seven consecutive draws in Games 14 to 20. Fischer kept his three-point lead through the sequence.',
    reading:
      'Annotators judged Spassky to have the upper hand after 19...Nc6, and called 18.Be5 inaccurate. Those are annotations.',
    kind: 'interpretation',
    fischerPoints: 8.5,
    spasskyPoints: 5.5,
  }),
  entry({
    round: 15,
    date: '17 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B99',
    opening: 'Sicilian, Najdorf, main line',
    headline: 'The Najdorf holds the centre',
    record:
      'Fischer returned to the Najdorf Sicilian but played its main line rather than the Poisoned Pawn. On move 13 he sacrificed a pawn for counterplay; Spassky accepted, and the game was drawn by threefold repetition after 43 moves.',
    turningPoint:
      'Spassky took a second pawn with 29.Qxh5, which allowed Fischer a strong attack. Fischer was unable to convert it, and Spassky found the drawing moves in time pressure.',
    context:
      'The game was the first time Fischer had played the main line of the Najdorf in the match instead of the Poisoned Pawn. Spassky again had the upper hand after 19.c3 according to the annotations cited by Wikipedia.',
    reading:
      'Aivars Gipslis judged Spassky better after 19.c3, and modern annotators found that 13.Bxb5 would have been stronger for White in a later game. Those are interpretations.',
    kind: 'interpretation',
    fischerPoints: 9,
    spasskyPoints: 6,
  }),
  entry({
    round: 16,
    date: '20 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'C69',
    opening: 'Ruy Lopez, exchange variation',
    headline: 'Sixty moves for half a point',
    record:
      'Fischer played the Exchange Variation of the Ruy Lopez. A tactical sequence in the endgame produced a rook ending in which Spassky had an extra pawn but no way to win; the draw was agreed after 60 moves.',
    turningPoint:
      'After 22...Rxb2 Spassky’s extra pawn was nominal. The position was a theoretical draw, and Spassky prolonged the game until move 60 before agreeing to the draw.',
    context:
      'The Exchange Ruy Lopez was a line Fischer had played before. The game was the fourth consecutive draw, from Fischer’s 9–6 lead.',
    reading:
      'Annotators wrote that Spassky used his symbolic material advantage to prolong the game. The record shows only the moves and the agreed draw.',
    kind: 'interpretation',
    fischerPoints: 9.5,
    spasskyPoints: 6.5,
  }),
  entry({
    round: 17,
    date: '22 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B09',
    opening: 'Pirc defence, Austrian attack',
    headline: 'A first Pirc',
    record:
      'Fischer played the Pirc Defence for the first time in his career. The game ended in a draw by threefold repetition after 45 moves, with the score unchanged at 9½–6½.',
    turningPoint:
      'The game reached an unclear position after 18...Qc7. Spassky’s 22.Bxf8 and 23.Re3 traded pieces, and the draw by repetition followed.',
    context:
      'The choice of the Pirc was a departure from Fischer’s usual defences. The game was the fifth consecutive draw.',
    reading:
      'Bruno Parma judged the game unclear after 18...Qc7. That is an annotation, not a description of the result.',
    kind: 'interpretation',
    fischerPoints: 10,
    spasskyPoints: 7,
  }),
  entry({
    round: 18,
    date: '24 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B69',
    opening: 'Sicilian, Richter–Rauzer attack',
    headline: 'Threefold in the Rauzer',
    record:
      'The game opened with the Richter–Rauzer Attack. After 19...Ne5 the game was equal according to annotators, and it was drawn by threefold repetition after 47 moves.',
    turningPoint:
      'At move 31 Spassky played 31.Rf2, and the game repeated positions. The final sequence 45...Qc6 46.Qh6 Qf3 47.Qh7 Qc6 ended the game.',
    context:
      'Game 18 was the sixth consecutive draw. Fischer was within two points of the 12½ needed for the title.',
    reading:
      'Matanović and Ugrinović judged the game equal after 19...Ne5. The repetition and the result are the record.',
    kind: 'interpretation',
    fischerPoints: 10.5,
    spasskyPoints: 7.5,
  }),
  entry({
    round: 19,
    date: '27 August 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B05',
    opening: 'Alekhine’s defence, modern variation',
    headline: 'Sharp by 18...Bg5',
    record:
      'Game 19 was the second Alekhine’s Defence of the match. The game was drawn after 40 moves, with the score at 10½–7½.',
    turningPoint:
      'After Fischer’s 18...Bg5, annotators described a position with tactical chances for both sides. By 37...a6 the game had reached an equal endgame.',
    context:
      'The game was the seventh consecutive draw. It included two piece sacrifices by White and a rook counter-sacrifice by Black, according to the annotations cited by Wikipedia.',
    reading:
      'Gligorić, Bagirov and C. H. O’D. Alexander all published assessments of this position; their verdicts are commentary and are not part of the record.',
    kind: 'interpretation',
    fischerPoints: 11,
    spasskyPoints: 8,
  }),
  entry({
    round: 20,
    date: '29 August 1972',
    site: REYKJAVIK,
    white: 'Fischer',
    black: 'Spassky',
    result: '½-½',
    outcome: 'Draw',
    eco: 'B68',
    opening: 'Sicilian, Richter–Rauzer attack',
    headline: 'Fischer’s incorrect claim',
    record:
      'Game 20 was another Richter–Rauzer Attack. Spassky outplayed Fischer and got a better position, but Fischer headed for a drawish endgame and Spassky twice avoided a threefold repetition. After 54 moves Fischer made an incorrect claim of threefold repetition, and Spassky agreed to a draw anyway.',
    turningPoint:
      'The final position after 54...Nd4 had arisen twice before with Black to move, but not with White to move. Fischer claimed a repetition that was not there; Spassky accepted the draw.',
    context:
      'The game was the seventh consecutive draw. Fischer needed one more point for the title.',
    reading:
      'Annotators wrote that Fischer was content to play for a draw with White for the first time in the match. That is an assessment of his approach, not a statement in the score.',
    kind: 'interpretation',
    fischerPoints: 11.5,
    spasskyPoints: 8.5,
  }),
  entry({
    round: 21,
    date: '31 August – 1 September 1972',
    site: REYKJAVIK,
    white: 'Spassky',
    black: 'Fischer',
    result: '0-1',
    outcome: 'Fischer win',
    eco: 'B46',
    opening: 'Sicilian, Taimanov variation',
    headline: 'The sealed move and the title',
    record:
      'Fischer won Game 21 with Black. Spassky sealed 41.Bd7 after the adjournment at move 40, and on 1 September the arbiter announced that Spassky had resigned without resuming play. Fischer won the match 12½–8½ and became the eleventh undisputed World Chess Champion.',
    turningPoint:
      'Fischer’s 40th move was not the best; 40...Kg4 would have been stronger. Spassky’s sealed 41.Bd7 would have allowed 41...Kg4 and the advance of Black’s h-pawn; 41.Kh3 would have given White drawing chances.',
    context:
      'The match ended after Game 21. Fischer’s seven wins, three losses and eleven draws gave him 12½ points. The next day Spassky resigned by telephone. The match was his last competitive match for two decades.',
    reading:
      'Annotators marked 41.Bd7 as a mistake and 40...Kg4 as the stronger move. Those are analytical judgments; the sealed move and the resignation are the record.',
    kind: 'interpretation',
    fischerPoints: 12.5,
    spasskyPoints: 8.5,
  }),
];

export const MATCH_1972_BY_ROUND: Record<number, ChampionshipEntry> = Object.fromEntries(
  MATCH_1972.map((item) => [item.round, item]),
);

export function championshipEntryFor(round: number): ChampionshipEntry | undefined {
  return MATCH_1972_BY_ROUND[round];
}

export const MATCH_1972_SUMMARY = {
  fischerPoints: 12.5,
  spasskyPoints: 8.5,
  fischerWins: 7,
  spasskyWins: 3,
  draws: 11,
  games: 21,
};
