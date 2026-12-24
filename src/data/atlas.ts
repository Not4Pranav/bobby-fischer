export interface AtlasVenue {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  years: string;
  note: string;
  links: { href: string; label: string }[];
  sourceName?: string;
  sourceUrl?: string;
}

export const ATLAS_VENUES: AtlasVenue[] = [
  {
    id: 'chicago',
    name: 'Chicago',
    country: 'United States',
    lat: 41.88,
    lon: -87.63,
    years: '1943',
    note: 'Robert James Fischer was born in Chicago on 9 March 1943. The family soon moved to Brooklyn.',
    links: [{ href: '/biography/1943-born', label: 'Exhibit: Born in Chicago' }],
    sourceName: 'Wikipedia: Bobby Fischer',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bobby_Fischer',
  },
  {
    id: 'brooklyn',
    name: 'Brooklyn, New York',
    country: 'United States',
    lat: 40.68,
    lon: -73.94,
    years: '1949',
    note: 'Fischer learned the moves at six after his sister brought home a chess set. The timeline corrects the loose claim that he “gained attention” that year.',
    links: [{ href: '/biography/1949-learns-chess', label: 'Exhibit: A chess set at six' }],
    sourceName: 'Wikipedia: Bobby Fischer',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bobby_Fischer',
  },
  {
    id: 'new-york',
    name: 'New York',
    country: 'United States',
    lat: 40.71,
    lon: -74.01,
    years: '1956',
    note: 'The third Lessing J. Rosenwald Trophy Tournament at the Marshall Chess Club, where the thirteen-year-old Fischer played Donald Byrne on 17 October 1956.',
    links: [
      { href: '/games/game-of-the-century', label: 'The Game of the Century' },
      { href: '/biography/1956-weekend', label: 'Exhibit: 1956' },
    ],
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956',
  },
  {
    id: 'leipzig',
    name: 'Leipzig',
    country: 'Germany',
    lat: 51.34,
    lon: 12.37,
    years: '1960',
    note: 'The 14th Chess Olympiad, where the Bundesarchiv photograph of Tal and Fischer was taken.',
    links: [{ href: '/archives#plate=tal-fischer-leipzig-1960', label: 'Archive plate: Tal and Fischer, Leipzig' }],
    sourceName: 'Wikimedia Commons / Bundesarchiv',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1960_in_Leipzig.jpg',
  },
  {
    id: 'curacao',
    name: 'Curaçao',
    country: 'Netherlands Antilles',
    lat: 12.17,
    lon: -68.99,
    years: '1962',
    note: 'The 1962 Candidates Tournament. The career archive holds the games; the event index lists the tournament record.',
    links: [{ href: '/events', label: 'Find the event in the index' }],
    sourceName: 'Wikipedia: Bobby Fischer',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bobby_Fischer',
  },
  {
    id: 'palma',
    name: 'Palma de Mallorca',
    country: 'Spain',
    lat: 39.57,
    lon: 2.65,
    years: '1970',
    note: 'The Palma de Mallorca Interzonal, 9 November – 13 December 1970. Fischer scored 18½/23 and advanced to the 1971 Candidates.',
    links: [
      { href: '/games/palma-1970', label: 'The 23 Palma games' },
      { href: '/events/1970-palma-de-mallorca-interzonal', label: 'Event page and checked crosstable' },
    ],
    sourceName: 'OlimpBase: Interzonal, Palma de Mallorca 1970',
    sourceUrl: 'https://www.olimpbase.org/ind-wcc/wc1972-iz.html',
  },
  {
    id: 'siegen',
    name: 'Siegen',
    country: 'Germany',
    lat: 50.87,
    lon: 8.03,
    years: '1970',
    note: 'The 1970 Chess Olympiad. The archive holds a photograph of Fischer’s handwritten scoresheet from the round 3 game against Najdorf.',
    links: [{ href: '/archives#plate=score-card-1970', label: 'Archive plate: the score sheet' }],
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fischer_Score_Card.jpg',
  },
  {
    id: 'vancouver',
    name: 'Vancouver',
    country: 'Canada',
    lat: 49.28,
    lon: -123.12,
    years: '1971',
    note: 'The Candidates quarter-final against Mark Taimanov: Fischer won all six games.',
    links: [{ href: '/games/taimanov-1971', label: 'Taimanov 1971 match' }],
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971',
  },
  {
    id: 'denver',
    name: 'Denver',
    country: 'United States',
    lat: 39.74,
    lon: -104.99,
    years: '1971',
    note: 'The Candidates semi-final against Bent Larsen: another 6–0 result for Fischer.',
    links: [{ href: '/games/larsen-1971', label: 'Larsen 1971 match' }],
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971',
  },
  {
    id: 'buenos-aires',
    name: 'Buenos Aires',
    country: 'Argentina',
    lat: -34.6,
    lon: -58.38,
    years: '1971',
    note: 'The Candidates final against Tigran Petrosian: Fischer won 6½–2½ to earn the right to challenge for the world title.',
    links: [
      { href: '/games/petrosian-1971', label: 'Petrosian 1971 match' },
      { href: '/events/1971-candidates-final-fischer-vs-petrosian', label: 'Event page' },
    ],
    sourceName: 'chess.rodeo library',
    sourceUrl: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971',
  },
  {
    id: 'reykjavik',
    name: 'Reykjavík',
    country: 'Iceland',
    lat: 64.15,
    lon: -21.94,
    years: '1972',
    note: 'Laugardalshöll hosted the World Chess Championship, 11 July – 1 September 1972. Fischer won 12½–8½.',
    links: [
      { href: '/world-championship', label: 'World Championship 1972' },
      { href: '/events/1972-world-championship-reykjavik-1972', label: 'Event page' },
      { href: '/es/world-championship', label: 'La película de 1972 en español' },
    ],
    sourceName: 'Wikipedia: World Chess Championship 1972',
    sourceUrl: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972',
  },
  {
    id: 'sveti-stefan',
    name: 'Sveti Stefan',
    country: 'Montenegro',
    lat: 42.26,
    lon: 18.89,
    years: '1992',
    note: 'The opening games of the unofficial 1992 rematch were played at Sveti Stefan while UN sanctions against the Federal Republic of Yugoslavia were in force.',
    links: [
      { href: '/games/rematch-1992', label: 'The 1992 rematch' },
      { href: '/documents#unscr-757', label: 'Resolution 757 transcript' },
    ],
    sourceName: 'UN Security Council Resolution 757 (1992)',
    sourceUrl: 'https://hrlibrary.umn.edu/peace/docs/scres757.html',
  },
  {
    id: 'belgrade',
    name: 'Belgrade',
    country: 'Serbia',
    lat: 44.82,
    lon: 20.46,
    years: '1992',
    note: 'The later games of the 1992 rematch were played in Belgrade. The match finished Fischer 17½–12½; it is labelled unofficial.',
    links: [
      { href: '/games/rematch-1992', label: 'The 1992 rematch' },
      { href: '/documents#sanctions-1992-record', label: 'Sanctions record note' },
    ],
    sourceName: 'Wikipedia: Fischer–Spassky (1992 match)',
    sourceUrl: 'https://en.wikipedia.org/wiki/Fischer%E2%80%93Spassky_(1992_match)',
  },
  {
    id: 'manila',
    name: 'Manila',
    country: 'Philippines',
    lat: 14.6,
    lon: 120.98,
    years: '1976',
    note: 'An Associated Press photograph of Fischer in Manila, dated 20 September 1976, is held in the archive collection.',
    links: [{ href: '/archives#plate=fischer-manila-1976', label: 'Archive plate: Manila, 1976' }],
    sourceName: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_in_Manila,_1976.jpg',
  },
];

export interface RatingEntry {
  label: string;
  rating: number;
}

/**
 * Official FIDE rating-list entries for Fischer as recorded by OlimpBase.
 * Later lists carry him inactive at 2780; they are not plotted as new results.
 */
export const RATING_HISTORY: RatingEntry[] = [
  { label: '1967', rating: 2670 },
  { label: '1968', rating: 2710 },
  { label: '1969', rating: 2720 },
  { label: '1970', rating: 2720 },
  { label: 'Jan 1971', rating: 2740 },
  { label: 'Jul 1971', rating: 2760 },
  { label: 'Jul 1972', rating: 2785 },
  { label: 'Jul 1973', rating: 2780 },
  { label: 'May 1974', rating: 2780 },
  { label: 'Jan 1975', rating: 2780 },
];

export const RATING_SOURCE = {
  name: 'OlimpBase: Fischer, Robert James — FIDE rating history',
  url: 'https://olimpbase.org/Elo/player/Fischer,%20Robert%20James.html',
};

/** Rough equirectangular land outlines for the schematic venue map (lon, lat pairs). */
export const LAND_OUTLINES: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66], [-140, 70], [-125, 60], [-123, 49], [-117, 32], [-105, 22], [-97, 18], [-88, 21],
    [-83, 10], [-78, 8], [-81, 25], [-75, 35], [-66, 45], [-56, 50], [-60, 58], [-80, 70], [-100, 72],
    [-125, 72], [-155, 71],
  ],
  // Greenland
  [[-55, 82], [-20, 80], [-20, 60], [-45, 60], [-60, 72]],
  // South America
  [
    [-81, 10], [-75, 5], [-60, 5], [-50, 0], [-35, -5], [-38, -15], [-48, -25], [-58, -38], [-66, -45],
    [-72, -52], [-73, -40], [-70, -20], [-80, -5],
  ],
  // Eurasia
  [
    [-9, 37], [-5, 48], [8, 57], [5, 60], [15, 68], [28, 71], [60, 70], [100, 76], [140, 73], [180, 66],
    [170, 60], [160, 52], [142, 45], [130, 35], [122, 30], [115, 20], [107, 10], [100, 3], [80, 8],
    [72, 20], [65, 25], [58, 22], [48, 13], [43, 12], [35, 30], [27, 37], [20, 40], [15, 40], [12, 45], [3, 42],
  ],
  // Africa
  [
    [-17, 15], [-16, 28], [-5, 36], [10, 37], [25, 32], [35, 30], [43, 12], [51, 12], [40, -2], [40, -15],
    [35, -25], [20, -35], [15, -30], [12, -15], [8, 4], [-8, 5],
  ],
  // Australia
  [[114, -22], [122, -18], [130, -12], [142, -11], [153, -25], [150, -37], [140, -38], [130, -32], [115, -34]],
];

export function projectLonLat(lon: number, lat: number, width = 1000, height = 500): [number, number] {
  return [((lon + 180) / 360) * width, ((90 - lat) / 180) * height];
}
