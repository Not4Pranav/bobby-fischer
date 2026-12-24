'use client';

import { useCallback, useState } from 'react';
import { buildPvSteps, type PvStep } from './pvPreview';

export interface PvPreviewSession {
  pv: string[];
  steps: PvStep[];
  step: number;
}

export function usePvPreview() {
  const [preview, setPreview] = useState<PvPreviewSession | null>(null);

  const start = useCallback((fen: string, pv: string[] | null) => {
    if (!pv || pv.length === 0) {
      setPreview(null);
      return;
    }
    const steps = buildPvSteps(fen, pv, 10);
    if (steps.length <= 1) {
      setPreview(null);
      return;
    }
    setPreview({ pv, steps, step: 0 });
  }, []);

  const goTo = useCallback((step: number) => {
    setPreview((current) => {
      if (!current) return current;
      const clamped = Math.max(0, Math.min(step, current.steps.length - 1));
      return { ...current, step: clamped };
    });
  }, []);

  const clear = useCallback(() => setPreview(null), []);

  return { preview, start, goTo, clear };
}
