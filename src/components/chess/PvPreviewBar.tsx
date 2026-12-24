'use client';

import type { PvStep } from '@/features/chess/pvPreview';

interface PvPreviewBarProps {
  steps: PvStep[];
  step: number;
  onStep: (step: number) => void;
  onExit: () => void;
}

export default function PvPreviewBar({ steps, step, onStep, onExit }: PvPreviewBarProps) {
  const total = steps.length - 1;
  const current = steps[step];
  return (
    <div className="pv-preview-bar">
      <div className="pv-preview-head">
        <span className="note-tag engine">Engine line preview</span>
        <span className="small">A Stockfish line, not the historical record.</span>
      </div>
      <div className="pv-preview-controls">
        <button
          type="button"
          className="control-button"
          onClick={() => onStep(Math.max(0, step - 1))}
          disabled={step === 0}
        >
          ← Back
        </button>
        <span className="mono pv-preview-readout">
          {step === 0 ? 'Start position' : `${step} / ${total}${current.san ? ` · ${current.san}` : ''}`}
        </span>
        <button
          type="button"
          className="control-button"
          onClick={() => onStep(Math.min(total, step + 1))}
          disabled={step >= total}
        >
          Next →
        </button>
        <button type="button" className="control-button" onClick={onExit}>
          Return to position
        </button>
      </div>
      <p className="pv-preview-line mono" aria-label="Engine line in notation">
        {steps.slice(1).map((entry, index) => (
          <span key={`${entry.uci ?? 'move'}-${index}`} className={index + 1 === step ? 'is-current' : undefined}>
            {entry.san ?? '…'}
            {index + 1 < steps.length - 1 ? ' ' : ''}
          </span>
        ))}
      </p>
    </div>
  );
}
