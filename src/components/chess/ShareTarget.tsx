'use client';

import { useEffect, useState } from 'react';
import Workbench from '@/components/chess/Workbench';

interface SharedDraft {
  text: string;
  mode: 'pgn' | 'fen';
  note: string;
}

export default function ShareTarget() {
  const [draft, setDraft] = useState<SharedDraft | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const title = params.get('title') ?? '';
    const text = params.get('text') ?? '';
    const url = params.get('url') ?? '';
    const combined = [title, text, url].filter(Boolean).join('\n').trim();
    const looksLikePgn = /\[Event\s+"|(^|\s)1\.\s*[a-hNBO]/.test(combined);
    const looksLikeFen = /(^|\n)\s*[rnbqkpRNBQKP1-8/]+ [wb] /.test(combined);
    if (looksLikePgn) {
      setDraft({
        text: combined,
        mode: 'pgn',
        note: 'Shared text looked like PGN, so it has been placed in the workbench ready to load.',
      });
    } else if (looksLikeFen) {
      setDraft({
        text: combined.match(/[rnbqkpRNBQKP1-8/]+ [wb] [KQkq-]+ [a-h1-8-]+ \d+ \d+/)?.[0] ?? combined,
        mode: 'fen',
        note: 'Shared text looked like a FEN position, so it has been placed in the workbench ready to load.',
      });
    } else {
      setDraft({
        text: combined,
        mode: 'pgn',
        note: combined
          ? 'Shared text is in the workbench box below. If it is a PGN score it can be loaded straight away; otherwise paste a game or position.'
          : 'Nothing was shared. Paste a PGN or FEN in the workbench below.',
      });
    }
  }, []);

  if (!draft) {
    return (
      <div className="center-state" role="status">
        Reading what was shared
      </div>
    );
  }

  return (
    <div>
      <p className="small" role="status" style={{ marginBottom: 16 }}>
        {draft.note}
      </p>
      <Workbench initialText={draft.text} initialMode={draft.mode} autoLoad={draft.mode === 'pgn' || draft.mode === 'fen'} />
    </div>
  );
}
