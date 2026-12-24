'use client';

import { useState } from 'react';

export default function CopyCitation({ text, label = 'Copy citation' }: { text: string; label?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2400);
    } catch {
      setStatus('failed');
      window.setTimeout(() => setStatus('idle'), 2400);
    }
  };

  return (
    <span className="copy-citation">
      <button type="button" className="control-button" onClick={copy}>
        {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'copied' ? 'Citation copied to the clipboard' : status === 'failed' ? 'Copy failed' : ''}
      </span>
    </span>
  );
}
