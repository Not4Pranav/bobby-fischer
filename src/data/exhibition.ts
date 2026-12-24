export interface ExhibitionStop {
  id: string;
  label: string;
  caption: string;
  source: string;
  camera: [number, number, number];
  target: [number, number, number];
  link?: { href: string; label: string };
}

export interface ExhibitionPlate {
  id: string;
  src: string;
  alt: string;
  credit: string;
}

export const EXHIBITION_PLATES: ExhibitionPlate[] = [
  {
    id: 'fischer-1956',
    src: '/archive/bobby-fischer-1956.jpg',
    alt: 'Bobby Fischer at thirteen at the Manhattan Chess Club, 1956.',
    credit: 'United Press, 1956. Public domain.',
  },
  {
    id: 'tal-fischer-leipzig-1960',
    src: '/archive/fischer-tal-leipzig-1960.jpg',
    alt: 'Mikhail Tal and Bobby Fischer at the Leipzig Olympiad, 1960.',
    credit: 'Bundesarchiv, Kohls / CC BY-SA 3.0 DE.',
  },
  {
    id: 'fischer-1966',
    src: '/archive/bobby-fischer-1966.jpg',
    alt: 'Associated Press portrait of Bobby Fischer, 1966.',
    credit: 'Associated Press, 1966. Public domain.',
  },
  {
    id: 'fischer-at-board-1971',
    src: '/archive/bobby-fischer-at-board-1971.jpg',
    alt: 'Bobby Fischer seated at a chessboard, 1971.',
    credit: 'Anefo / Dutch National Archives. CC0.',
  },
  {
    id: 'fischer-1972',
    src: '/archive/bobby-fischer-1972.jpg',
    alt: 'Bobby Fischer in Amsterdam, 1972.',
    credit: 'Bert Verhoeff for Anefo / Dutch National Archives. CC0.',
  },
  {
    id: 'fischer-manila-1976',
    src: '/archive/bobby-fischer-manila-1976.jpg',
    alt: 'Bobby Fischer in Manila, 1976.',
    credit: 'Associated Press, 1976. Public domain.',
  },
];

/**
 * Six camera stops in the exhibition room. Positions are scene units; the
 * room is an interpretive setting, not a reconstruction of a historical place.
 */
export const EXHIBITION_STOPS: ExhibitionStop[] = [
  {
    id: 'room',
    label: 'The room',
    caption:
      'One interpretive room for the archive: plaster walls, an oak floor, a light rig and one plinth. It is a setting designed for this exhibition, not a reconstruction of any historical venue.',
    source: 'Interpretive setting, designed for this archive.',
    camera: [7.2, 4.4, 9.2],
    target: [0, 1.5, -0.6],
  },
  {
    id: 'plates',
    label: 'Six plates',
    caption:
      'Six authentic photographs with their credits: Fischer at thirteen in 1956, Tal and Fischer at Leipzig in 1960, the 1966 AP portrait, the 1971 board photograph, the Amsterdam portrait of 1972 and Manila in 1976.',
    source: 'Archive plates: see /archives for each credit and licence.',
    camera: [0, 3.4, 6.4],
    target: [0, 3.2, -5.8],
    link: { href: '/archives', label: 'Open the archive plates' },
  },
  {
    id: 'board-white',
    label: 'The board, White’s side',
    caption:
      'The 3D board on its plinth, shown with the final position of Game 6 of the 1972 World Championship. Spassky resigned after 41.Qf4; the record is complete in the archive.',
    source: 'Score: chess.rodeo library. Game 6, 23 July 1972.',
    camera: [0, 2.6, 4.4],
    target: [0, 1.15, 0],
    link: { href: '/world-championship#match-timeline', label: 'Open the 1972 match timeline' },
  },
  {
    id: 'board-black',
    label: 'The board, Black’s side',
    caption:
      'The same position from the other side of the table. The pieces are the MIT-licensed Staunton models used throughout the archive; the board is procedural geometry.',
    source: '3D models: clarkerubber/Staunton-Pieces (MIT).',
    camera: [0, 2.6, -4.4],
    target: [0, 1.15, 0],
  },
  {
    id: 'game-six',
    label: 'Game 6',
    caption:
      'The final position of Game 6, 1972: Fischer’s 41.Qf4 ended the game by resignation. The move and the result are the record; the reading of the game as a positional achievement is interpretation.',
    source: 'Wikipedia: World Chess Championship 1972; chess.rodeo score.',
    camera: [2.9, 2.0, 3.1],
    target: [0, 1.05, 0],
    link: { href: '/world-championship', label: 'The 1972 chapter' },
  },
  {
    id: 'plinth',
    label: 'The plinth',
    caption:
      'A low angle on the plinth. The exhibition is kept separate from the gameplay pages, where every board is shown alone; here the room is allowed to frame it.',
    source: 'Exhibition text: this archive.',
    camera: [-3.4, 1.15, 3.6],
    target: [0, 0.95, 0],
  },
];
