export interface TourStop {
  title: string;
  href: string;
  caption: string;
}

export const TOUR_STOPS: TourStop[] = [
  {
    title: 'The Game of the Century',
    href: '/games/game-of-the-century#ply=33',
    caption: 'Start after 17.Kf1, the position before 17...Be6 in Byrne–Fischer, 1956.',
  },
  {
    title: 'The corpus',
    href: '/games/corpus#game=byrne-1956',
    caption: 'Every verified record opens on the same rules-driven board: replay, branch, analyse.',
  },
  {
    title: 'Palma de Mallorca, 1970',
    href: '/games/palma-1970',
    caption: 'Fischer scored 18½/23 at the Interzonal; all 23 games are in the archive.',
  },
  {
    title: 'The 1971 Candidates',
    href: '/games/petrosian-1971',
    caption: 'Taimanov, Larsen and Petrosian: the three matches replayed in full.',
  },
  {
    title: 'Reykjavík, 1972',
    href: '/world-championship',
    caption: 'The match documentary, the running score and all 21 entries — Game 2 is the forfeit.',
  },
  {
    title: 'Game 6, 1972',
    href: '/world-championship#round=6',
    caption: 'Jump straight to Game 6 and its Queen’s Gambit Declined on the board.',
  },
  {
    title: 'The 1992 rematch',
    href: '/games/rematch-1992',
    caption: 'All 30 games of the unofficial rematch, replayed from the Mark Weeks record.',
  },
  {
    title: 'Chess Laboratory',
    href: '/laboratory',
    caption: 'Experiments, puzzles and a workbench for opening any PGN or FEN.',
  },
  {
    title: 'Archives',
    href: '/archives',
    caption: 'Rights-cleared photographs with creator, date, licence and source.',
  },
  {
    title: 'Sources and method',
    href: '/legacy#sources',
    caption: 'How the archive separates the documented record, interpretation and engine output.',
  },
];

export const TOUR_EVENT = 'fischer-tour-change';
export const TOUR_STORAGE_KEY = 'fischer-tour-v1';

export interface TourState {
  active: boolean;
  step: number;
}

export function readTour(): TourState {
  if (typeof window === 'undefined') return { active: false, step: 0 };
  try {
    const raw = window.localStorage.getItem(TOUR_STORAGE_KEY);
    if (!raw) return { active: false, step: 0 };
    const parsed = JSON.parse(raw) as Partial<TourState>;
    const step = Number.isFinite(parsed.step) ? Math.max(0, Math.min(Number(parsed.step), TOUR_STOPS.length - 1)) : 0;
    return { active: parsed.active === true, step };
  } catch {
    return { active: false, step: 0 };
  }
}

export function writeTour(state: TourState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable; the tour still advances in memory through the event.
  }
  window.dispatchEvent(new Event(TOUR_EVENT));
}

export function startTour(): void {
  writeTour({ active: true, step: 0 });
}
