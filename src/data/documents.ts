export type DocumentKind = 'treaty' | 'record' | 'score';

export interface ArchiveDocument {
  id: string;
  title: string;
  date: string;
  kind: DocumentKind;
  /** One-paragraph description of what the record is and why it matters here. */
  summary: string;
  /** Verified transcription excerpts (or, for record notes, the sourced facts). */
  transcription: string[];
  transcriptionLabel: string;
  note: string;
  sources: { label: string; url: string }[];
}

/**
 * The documents vault holds verified transcriptions and sourced record notes.
 * It never reproduces a facsimile that has not been checked, and quotations
 * are limited to the passages printed here.
 */
export const ARCHIVE_DOCUMENTS: ArchiveDocument[] = [
  {
    id: 'unscr-757',
    title: 'United Nations Security Council Resolution 757 (1992)',
    date: '30 May 1992',
    kind: 'treaty',
    summary:
      'Adopted unanimously at the Council’s 3082nd meeting, the resolution ordered sanctions against the Federal Republic of Yugoslavia (Serbia and Montenegro). Paragraph 8(b) is the provision that bore directly on the 1992 Fischer–Spassky rematch: it called on States to prevent the participation of persons or groups representing the Federal Republic of Yugoslavia in sporting events on their territory.',
    transcription: [
      'The Security Council, …',
      'Acting under Chapter VII of the Charter of the United Nations,',
      '8. Decides that all States shall:',
      '(a) Reduce the level of the staff at diplomatic missions and consular posts in the Federal Republic of Yugoslavia (Serbia and Montenegro);',
      '(b) Take the necessary steps to prevent the participation in sporting events on their territory of persons or groups representing the Federal Republic of Yugoslavia (Serbia and Montenegro);',
      '(c) Suspend scientific and technical cooperation and cultural exchanges and visits involving persons or groups officially sponsored by or representing the Federal Republic of Yugoslavia (Serbia and Montenegro).',
    ],
    transcriptionLabel: 'Transcription of the resolution’s preamble and paragraph 8. The full text is at the source link.',
    note: 'The match was played at Sveti Stefan and Belgrade while the resolution was in force. The archive labels the 30-game rematch unofficial and keeps it outside the 126-game corpus.',
    sources: [
      {
        label: 'United Nations, S/RES/757 (1992) — full text via the University of Minnesota Human Rights Library',
        url: 'https://hrlibrary.umn.edu/peace/docs/scres757.html',
      },
      {
        label: 'United Nations Digital Library record 142881',
        url: 'https://digitallibrary.un.org/record/142881',
      },
    ],
  },
  {
    id: 'fide-1975-title',
    title: 'The 1975 title: record note',
    date: '3 April 1975',
    kind: 'record',
    summary:
      'The 1975 World Chess Championship was not played. Bobby Fischer was to defend against Anatoly Karpov in Manila from 1 June 1975, but the match format could not be agreed. FIDE named Karpov World Champion by default on 3 April 1975.',
    transcription: [
      'Record note, not a quotation: the 1975 match was scheduled for Manila and was not played after the dispute over the match format could not be resolved.',
      'On 3 April 1975 FIDE declared Anatoly Karpov World Champion by default.',
    ],
    transcriptionLabel: 'A sourced factual note, not a facsimile of a FIDE document.',
    note: 'The archive treats 1972 as the last World Championship Fischer won at the board. The 1975 default is recorded as a separate chapter in the timeline.',
    sources: [
      {
        label: 'Wikipedia: World Chess Championship 1975',
        url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1975',
      },
      {
        label: 'Wikipedia: Bobby Fischer',
        url: 'https://en.wikipedia.org/wiki/Bobby_Fischer',
      },
    ],
  },
  {
    id: 'sanctions-1992-record',
    title: 'The 1992 rematch and the sanctions: record note',
    date: '1992–1993',
    kind: 'record',
    summary:
      'The 1992 rematch was billed as a World Chess Championship but was an unofficial match: Fischer won 10 games to Spassky’s 5, with 15 draws. It was played in the Federal Republic of Yugoslavia while United Nations sanctions were in force. After the match, United States federal authorities charged Fischer with violating the sanctions; he remained outside the United States for more than a decade.',
    transcription: [
      'Record note, not a quotation: the match was played at Sveti Stefan and Belgrade in 1992 and finished with Fischer winning 10 games, Spassky 5, with 15 drawn.',
      'The 30 games are included in this archive as an unofficial rematch and are labelled as such throughout.',
    ],
    transcriptionLabel: 'A sourced factual note, not a facsimile of a court or government document.',
    note: 'The archive does not reproduce the indictment text. The match record is kept separate from the official career statistics.',
    sources: [
      {
        label: 'Wikipedia: Fischer–Spassky (1992 match)',
        url: 'https://en.wikipedia.org/wiki/Fischer%E2%80%93Spassky_(1992_match)',
      },
      {
        label: 'Wikipedia: Bobby Fischer',
        url: 'https://en.wikipedia.org/wiki/Bobby_Fischer',
      },
    ],
  },
  {
    id: 'score-1956',
    title: 'Byrne–Fischer, 1956: typeset score transcription',
    date: '17 October 1956',
    kind: 'score',
    summary:
      'The complete move record of the Game of the Century in algebraic notation, as held in the Games library. This is a typeset transcription of the verified score, not a facsimile of a handwritten scoresheet.',
    transcription: [
      '1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2# 0–1.',
    ],
    transcriptionLabel: 'Typeset algebraic transcription. The moves are facts of the game; the notation is editorial.',
    note: 'Every move is replayed through chessops when the game page loads.',
    sources: [
      {
        label: 'chess.rodeo library: Byrne vs Fischer, 1956',
        url: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
      },
      {
        label: 'Wikipedia: Game of the Century',
        url: 'https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)',
      },
    ],
  },
];

export function documentById(id: string): ArchiveDocument | undefined {
  return ARCHIVE_DOCUMENTS.find((doc) => doc.id === id);
}
