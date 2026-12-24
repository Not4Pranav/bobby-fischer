export type ArchiveCollection = 'Portraits' | 'At the board' | 'Later years' | 'Documents & scores';

export interface ArchiveItem {
  id: string;
  kind: 'photograph' | 'document';
  collection: ArchiveCollection;
  title: string;
  date: string;
  caption: string;
  image?: string;
  alt?: string;
  credit: string;
  licence: string;
  licenceUrl?: string;
  sourceName: string;
  sourceUrl: string;
  note?: string;
}

/**
 * Only rights-cleared reproductions ship here. No archival image is generated.
 * The 1956, 1966, 1967 and 1976 photographs are public domain in the United
 * States; the 1971 board photograph and the 1972 Amsterdam portraits are CC0
 * releases from the Dutch National Archives; the Leipzig 1960 photograph is
 * CC BY-SA 3.0 DE (Bundesarchiv); the 1970 score sheet was released to the
 * public domain by its owner.
 */
export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: 'fischer-1956',
    kind: 'photograph',
    collection: 'Portraits',
    title: 'Bobby Fischer, 13, at the Manhattan Chess Club',
    date: '3 April 1956',
    caption:
      'A thirteen-year-old Fischer at the Manhattan Chess Club during a tournament. The photograph was distributed by United Press in April 1956, the year of the Game of the Century.',
    image: '/archive/bobby-fischer-1956.jpg',
    alt: 'Black-and-white photograph of thirteen-year-old Bobby Fischer resting his head on his hands beside a chessboard.',
    credit: 'United Press, 1956.',
    licence: 'Public domain (United States; copyright not renewed)',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_at_13_years_old_portrait_photo_01.jpg',
  },
  {
    id: 'fischer-1966',
    kind: 'photograph',
    collection: 'Portraits',
    title: 'Associated Press portrait',
    date: 'Published March 1966',
    caption:
      'The Associated Press portrait of Fischer that circulated in newspapers in 1966. The AP caption described it as a recent photograph made in New York.',
    image: '/archive/bobby-fischer-1966.jpg',
    alt: 'Black-and-white portrait of Bobby Fischer in a suit, facing forward.',
    credit: 'Associated Press, 1966.',
    licence: 'Public domain (United States, published without copyright notice)',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1966_portrait.jpg',
  },
  {
    id: 'fischer-1967',
    kind: 'photograph',
    collection: 'Portraits',
    title: 'Boy’s Life portrait',
    date: 'June 1967',
    caption:
      'Fischer as pictured in the June 1967 issue of Boy’s Life. The image is a portrait, not a magazine cover; the cover itself is not reproduced here.',
    image: '/archive/bobby-fischer-1967.jpg',
    alt: 'Black-and-white head-and-shoulders portrait of Bobby Fischer looking toward the camera.',
    credit: 'Boy’s Life, June 1967.',
    licence: 'Public domain (United States, published without copyright notice)',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer.jpg',
  },
  {
    id: 'tal-fischer-leipzig-1960',
    kind: 'photograph',
    collection: 'At the board',
    title: 'Tal and Fischer at the Leipzig Olympiad',
    date: '1 November 1960 (archive caption date)',
    caption:
      'Mikhail Tal of the Soviet Union and Bobby Fischer at the board during the 14th Chess Olympiad in Leipzig. This is a cropped detail from the German Federal Archive photograph; the archive caption dates the scene to 1 November 1960.',
    image: '/archive/fischer-tal-leipzig-1960.jpg',
    alt: 'Black-and-white photograph of two chess players, Mikhail Tal and Bobby Fischer, seated at a chessboard during a tournament.',
    credit:
      'Ulrich Kohls / German Federal Archive (Bundesarchiv), Bild 183-76052-0335. Cropped by Karpouzi. Attribution: Bundesarchiv, Kohls / CC-BY-SA 3.0 DE.',
    licence: 'CC BY-SA 3.0 DE',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de/',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1960_in_Leipzig.jpg',
    note: 'Cropped and colour-corrected derivative of the Bundesarchiv original. The original is licensed CC BY-SA 3.0 DE; the crop is by Karpouzi and carries the same licence.',
  },
  {
    id: 'fischer-at-board-1971',
    kind: 'photograph',
    collection: 'At the board',
    title: 'Fischer at the board, 1971',
    date: '15 July 1971',
    caption:
      'Bobby Fischer at the chessboard. Anefo black-and-white negative dated 15 July 1971 in the Dutch National Archives; the archive record does not name the photographer or the venue.',
    image: '/archive/bobby-fischer-at-board-1971.jpg',
    alt: 'Black-and-white photograph of Bobby Fischer seated at a chessboard.',
    credit: 'Anefo / Dutch National Archives, The Hague. Photographer unknown.',
    licence: 'CC0 1.0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceName: 'Wikimedia Commons',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Schaker_Bobby_Fisher_aan_bord_(archief),_Bestanddeelnr_924-7362.jpg',
    note: 'Archives inventory 2.24.01.04, item 924-7362. The source filename spells the surname “Fisher”; the caption here uses the standard spelling.',
  },
  {
    id: 'fischer-1972',
    kind: 'photograph',
    collection: 'Portraits',
    title: 'Fischer in Amsterdam before the title match',
    date: '31 January 1972',
    caption:
      'Bobby Fischer photographed in Amsterdam on 31 January 1972, before the Reykjavík world championship match.',
    image: '/archive/bobby-fischer-1972.jpg',
    alt: 'Black-and-white portrait of Bobby Fischer in a dark coat and tie in Amsterdam, 1972.',
    credit: 'Bert Verhoeff for Anefo / Dutch National Archives, The Hague.',
    licence: 'CC0 1.0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972.jpg',
  },
  {
    id: 'fischer-1972-cropped',
    kind: 'photograph',
    collection: 'Portraits',
    title: 'Fischer in Amsterdam, cropped view',
    date: '31 January 1972',
    caption:
      'A cropped version of the Amsterdam portrait, used for the wide plate in the 1972 chapter. The underlying photograph is the same CC0 image.',
    image: '/archive/bobby-fischer-1972-cropped.jpg',
    alt: 'Cropped black-and-white portrait of Bobby Fischer in Amsterdam, 1972.',
    credit:
      'Bert Verhoeff for Anefo / Dutch National Archives, The Hague. Cropped by a Wikimedia Commons contributor.',
    licence: 'CC0 1.0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972_(cropped).jpg',
  },
  {
    id: 'fischer-manila-1976',
    kind: 'photograph',
    collection: 'Later years',
    title: 'Fischer in Manila, 1976',
    date: '20 September 1976',
    caption:
      'Associated Press photograph of Bobby Fischer in Manila. The AP record dates the picture to 20 September 1976.',
    image: '/archive/bobby-fischer-manila-1976.jpg',
    alt: 'Black-and-white photograph of Bobby Fischer in Manila, 1976.',
    credit: 'Associated Press, 1976.',
    licence: 'Public domain (United States, published without copyright notice)',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_in_Manila,_1976.jpg',
  },
  {
    id: 'score-card-1970',
    kind: 'photograph',
    collection: 'Documents & scores',
    title: 'Fischer’s score sheet, Siegen 1970',
    date: '1970',
    caption:
      'Bobby Fischer’s handwritten game notation, in descriptive notation, from his round 3 game against Miguel Najdorf at the 1970 Chess Olympiad in Siegen. This is a photograph of the scoresheet, not a facsimile typeset by this archive.',
    image: '/archive/fischer-score-card-1970.jpg',
    alt: 'Photograph of a handwritten chess score sheet filled with moves in descriptive notation.',
    credit:
      'Score sheet owned and photographed by Michael L. Kaufman, 2006; released by the photographer for any purpose.',
    licence: 'Public domain (ineligible for copyright; released by the photographer)',
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fischer_Score_Card.jpg',
  },
  {
    id: 'score-transcription-1956',
    kind: 'document',
    collection: 'Documents & scores',
    title: 'Byrne–Fischer, 1956: score transcription',
    date: '17 October 1956',
    caption:
      'The complete move record, in algebraic notation, as held in the Games library. This is a typeset transcription, not a facsimile of a manuscript scoresheet.',
    credit: 'Transcribed from the verified PGN record; original moves are facts of the game.',
    licence:
      'This transcription: original editorial work for this archive. The moves are not a facsimile or an invented document.',
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
    note: '1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2# 0–1.',
  },
];

export const ARCHIVE_COLLECTIONS: ArchiveCollection[] = (
  ['Portraits', 'At the board', 'Later years', 'Documents & scores'] as ArchiveCollection[]
).filter((collection) =>
  ARCHIVE_ITEMS.some((item) => item.kind === 'photograph' && item.collection === collection),
);

export function archiveItemById(id: string): ArchiveItem | undefined {
  return ARCHIVE_ITEMS.find((item) => item.id === id);
}
