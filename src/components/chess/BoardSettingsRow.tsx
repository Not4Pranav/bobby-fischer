'use client';

import { useCallback, useId, useState } from 'react';
import { playWoodSound } from '@/features/chess/sound';
import type { BoardOrientation } from '@/features/chess/types';
import type { useBoardSettings } from '@/features/chess/useBoardSettings';

type BoardSettings = ReturnType<typeof useBoardSettings>;

export interface BoardSettingsRowProps {
  settings: BoardSettings;
  orientation: BoardOrientation;
  onFlip: () => void;
  showFlip?: boolean;
}

export default function BoardSettingsRow({
  settings,
  orientation,
  onFlip,
  showFlip = true,
}: BoardSettingsRowProps) {
  const toggleSound = useCallback(() => {
    const next = !settings.soundOn;
    settings.updateSound(next);
    if (next) playWoodSound('tap', true, 0.045);
  }, [settings]);

  return (
    <div className="controls-row" role="group" aria-label="Board settings">
      <button
        type="button"
        className="control-button"
        onClick={settings.nextBoardTheme}
        aria-label={`Change board material. Current: ${settings.boardThemeLabel}`}
      >
        Board · {settings.boardThemeLabel}
      </button>
      <button
        type="button"
        className="control-button"
        onClick={settings.nextPieceTheme}
        aria-label={`Change piece finish. Current: ${settings.pieceThemeLabel}`}
      >
        Pieces · {settings.pieceThemeLabel}
      </button>
      <button type="button" className="control-button" onClick={toggleSound} aria-pressed={settings.soundOn}>
        Sound · {settings.soundOn ? 'On' : 'Off'}
      </button>
      {showFlip ? (
        <button type="button" className="control-button" onClick={onFlip}>
          Flip board · {orientation === 'white' ? 'White at bottom' : 'Black at bottom'}
        </button>
      ) : null}
    </div>
  );
}

export function BoardSettingsDisclosure({ settings, orientation, onFlip, showFlip = true }: BoardSettingsRowProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="workspace-settings-wrap">
      <button
        type="button"
        className="control-button workspace-settings-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Hide board settings' : 'Board settings'}
      </button>
      <div id={panelId} className="workspace-settings" data-open={open}>
        <BoardSettingsRow settings={settings} orientation={orientation} onFlip={onFlip} showFlip={showFlip} />
      </div>
    </div>
  );
}
