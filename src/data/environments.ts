import type { BoardHotspot, EnvironmentName } from '@/features/chess/types';
import type { SourceLink } from './timeline';

export interface EnvironmentInfo {
  id: EnvironmentName;
  label: string;
  setting: string;
  intro: string;
  disclaimer: string;
  hotspots: BoardHotspot[];
  sources: SourceLink[];
}

export const ENVIRONMENTS: Record<EnvironmentName, EnvironmentInfo> = {
  void: {
    id: 'void',
    label: 'The dark room',
    setting: 'A single light over the board',
    intro:
      'The opening environment is deliberately empty: a board, a spotlight and the dark around it. It is a stage for the first entry, not a reconstruction of a room.',
    disclaimer: 'No archival claim is made here; the space is a visual setting for the opening.',
    hotspots: [],
    sources: [],
  },
  room: {
    id: 'room',
    label: 'The Chess Room',
    setting: 'A study for analysis',
    intro:
      'The Chess Room is an interpretive frame around the board for analysis work. The 3D scene shows the board alone under one focused light; the room is the place the laboratory reads into it, not furniture built around it.',
    disclaimer:
      'This is an interpretive frame, not a photographed room and not a claim about Fischer’s own house or furniture. The 3D stage shows the board by itself.',
    hotspots: [],
    sources: [
      { label: 'Wikipedia: Bobby Fischer', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
  },
  hall: {
    id: 'hall',
    label: 'The Tournament Hall',
    setting: 'A row of boards under a low ceiling',
    intro:
      'The Tournament Hall is an interpretive frame around the board for the 1971 Candidates matches. The 3D scene shows the board alone; the hall is the setting the match pages describe, not a constructed venue.',
    disclaimer:
      'An interpretive frame for the 1971 Candidates, not a reconstruction of any venue. The 3D stage shows the board by itself, and no claim is made about the exact furniture or lighting.',
    hotspots: [],
    sources: [
      { label: 'chess.rodeo: Fischer vs Taimanov, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971' },
      { label: 'chess.rodeo: Fischer vs Larsen, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971' },
    ],
  },
  archive: {
    id: 'archive',
    label: 'The Fischer Archive',
    setting: 'A reading room for photographs, scores and source records',
    intro:
      'The Fischer Archive is a reading frame for photographs, scores and source records. The 3D scene shows the board alone, replaying the 1956 Game of the Century while the archive page carries the provenance behind the collection.',
    disclaimer:
      'An interpretive frame for reading the archive. The photographs in the collection are authentic and individually credited; the 3D stage shows the board by itself, and no room is reconstructed.',
    hotspots: [],
    sources: [
      { label: 'Wikimedia Commons: Bobby Fischer photographs', url: 'https://commons.wikimedia.org/wiki/Category:Bobby_Fischer' },
      { label: 'chess.rodeo: Byrne vs Fischer, 1956', url: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956' },
    ],
  },
  reykjavik: {
    id: 'reykjavik',
    label: 'Reykjavik 1972',
    setting: 'An interpretive championship room',
    intro:
      'Reykjavik 1972 is an interpretive frame for the world championship match, with the board at its centre. The 3D scene shows the board alone; the 1972 chapter carries the match record while each game is replayed from the library.',
    disclaimer:
      'Interpretive frame. The 1972 match was played at Laugardalshöll, Reykjavík; the 3D stage shows the board alone and makes no claim about the exact room, furniture, colours or lighting.',
    hotspots: [],
    sources: [
      { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
      { label: 'Wikipedia: World Chess Championship 1972', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972' },
    ],
  },
};

export const ENVIRONMENT_LIST = Object.values(ENVIRONMENTS);
