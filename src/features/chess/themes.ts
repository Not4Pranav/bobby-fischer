import type { BoardTheme, PieceTheme } from './types';

export const BOARD_THEMES: Record<
  BoardTheme,
  {
    label: string;
    light: string;
    dark: string;
    frame: string;
    coord: string;
    plaque: string;
  }
> = {
  walnut: {
    label: 'Walnut & Maple',
    light: '#e3cda8',
    dark: '#5c3a25',
    frame: '#3f2a1b',
    coord: '#d8c4a5',
    plaque: '#b99a5c',
  },
  marble: {
    label: 'Marble & Slate',
    light: '#d7d5cf',
    dark: '#3e4246',
    frame: '#1b1d20',
    coord: '#e4e0d7',
    plaque: '#b99a5c',
  },
  contrast: {
    label: 'High Contrast',
    light: '#f3efe5',
    dark: '#1f4f4a',
    frame: '#0d1110',
    coord: '#ffffff',
    plaque: '#e0c381',
  },
};

export const PIECE_THEMES: Record<
  PieceTheme,
  {
    label: string;
    light: string;
    dark: string;
    lightRoughness: number;
    darkRoughness: number;
  }
> = {
  classic: {
    label: 'Boxwood & Ebony',
    light: '#e9dfc7',
    dark: '#261d17',
    lightRoughness: 0.38,
    darkRoughness: 0.3,
  },
  ivory: {
    label: 'Ivory & Walnut',
    light: '#f2ead9',
    dark: '#4d2f21',
    lightRoughness: 0.42,
    darkRoughness: 0.34,
  },
  contrast: {
    label: 'Ivory & Black',
    light: '#fffaf0',
    dark: '#080808',
    lightRoughness: 0.55,
    darkRoughness: 0.28,
  },
};

export const CAMERA_VIEWS = [
  { id: 'white', label: 'White' },
  { id: 'black', label: 'Black' },
  { id: 'top', label: 'Top' },
  { id: 'orbit', label: 'Free' },
  { id: 'space', label: 'Space' },
] as const;
