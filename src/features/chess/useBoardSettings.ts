'use client';

import { useCallback, useEffect, useState } from 'react';
import type { BoardTheme, PieceTheme } from './types';
import { BOARD_THEMES, PIECE_THEMES } from './themes';
import { STORAGE_KEYS, readLocal, writeLocal } from './storage';

const BOARD_ORDER: BoardTheme[] = ['walnut', 'marble', 'contrast'];
const PIECE_ORDER: PieceTheme[] = ['classic', 'ivory', 'contrast'];

export function useBoardSettings() {
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('walnut');
  const [pieceTheme, setPieceTheme] = useState<PieceTheme>('classic');
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setBoardTheme(readLocal<BoardTheme>(STORAGE_KEYS.boardTheme, 'walnut'));
    setPieceTheme(readLocal<PieceTheme>(STORAGE_KEYS.pieceTheme, 'classic'));
    setSoundOn(readLocal<boolean>(STORAGE_KEYS.sound, true));
  }, []);

  const updateBoardTheme = useCallback((theme: BoardTheme) => {
    setBoardTheme(theme);
    writeLocal(STORAGE_KEYS.boardTheme, theme);
  }, []);

  const updatePieceTheme = useCallback((theme: PieceTheme) => {
    setPieceTheme(theme);
    writeLocal(STORAGE_KEYS.pieceTheme, theme);
  }, []);

  const updateSound = useCallback((enabled: boolean) => {
    setSoundOn(enabled);
    writeLocal(STORAGE_KEYS.sound, enabled);
  }, []);

  const nextBoardTheme = useCallback(() => {
    const index = BOARD_ORDER.indexOf(boardTheme);
    updateBoardTheme(BOARD_ORDER[(index + 1) % BOARD_ORDER.length]);
  }, [boardTheme, updateBoardTheme]);

  const nextPieceTheme = useCallback(() => {
    const index = PIECE_ORDER.indexOf(pieceTheme);
    updatePieceTheme(PIECE_ORDER[(index + 1) % PIECE_ORDER.length]);
  }, [pieceTheme, updatePieceTheme]);

  return {
    boardTheme,
    pieceTheme,
    soundOn,
    boardThemeLabel: BOARD_THEMES[boardTheme].label,
    pieceThemeLabel: PIECE_THEMES[pieceTheme].label,
    updateBoardTheme,
    updatePieceTheme,
    updateSound,
    nextBoardTheme,
    nextPieceTheme,
  };
}
