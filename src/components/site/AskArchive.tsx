'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

interface AskSource {
  n: number;
  title: string;
  href: string;
  kind: string;
}

interface AskResponse {
  answer?: string;
  sources?: AskSource[];
  grounded?: boolean;
  error?: string;
  message?: string;
  refusal?: boolean;
}

const SAMPLE_QUESTIONS = [
  'How did Fischer score at the 1970 Palma de Mallorca Interzonal?',
  'What happened in Game 6 of the 1972 World Championship?',
  'Who did Fischer beat 6–0 in the 1971 Candidates?',
  'What is the record of the 1992 rematch?',
];

function renderAnswer(text: string, sources: AskSource[]): ReactNode[] {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, index) => {
    const match = part.match(/^\[(\d+)\]$/);
    if (match) {
      const number = Number(match[1]);
      const exists = sources.some((source) => source.n === number);
      if (exists) {
        return (
          <a key={`cite-${index}`} className="ask-cite" href={`#ask-source-${number}`} aria-label={`Source ${number}`}>
            [{number}]
          </a>
        );
      }
    }
    return <span key={`text-${index}`}>{part}</span>;
  });
}

export default function AskArchive() {
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'answered' | 'error'>('idle');
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const lastQuestion = useRef('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = question.replace(/\s+/g, ' ').trim();
    if (trimmed.length < 3) {
      setStatus('error');
      setErrorMessage('Write a question about the archive first (at least three characters).');
      return;
    }
    lastQuestion.current = trimmed;
    setStatus('loading');
    setResponse(null);
    setErrorMessage(null);
    try {
      const result = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      let payload: AskResponse | null = null;
      try {
        payload = (await result.json()) as AskResponse;
      } catch {
        payload = null;
      }
      if (!result.ok) {
        setStatus('error');
        setErrorMessage(
          payload?.message ??
            (result.status === 404
              ? 'Ask the archive needs the site’s small server. Run the app with its Dockerfile to switch it on.'
              : 'The question could not be answered just now. Try again in a moment.'),
        );
        return;
      }
      setResponse(payload);
      setStatus('answered');
    } catch {
      setStatus('error');
      setErrorMessage('The answering service could not be reached. Check your connection and try again.');
    }
  };

  const sources = response?.sources ?? [];
  const answer = response?.answer ?? '';
  const answerNodes = useMemo(() => (answer ? renderAnswer(answer, sources) : []), [answer, sources]);

  return (
    <div>
      <form className="ask-form" onSubmit={submit}>
        <label htmlFor="ask-question">Question for the archive</label>
        <textarea
          id="ask-question"
          ref={inputRef}
          value={question}
          maxLength={500}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="For example: How did Fischer score in the 1971 Candidates final?"
          aria-describedby="ask-help"
        />
        <div className="study-actions">
          <button type="submit" className="control-button is-primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Reading the archive…' : 'Ask the archive'}
          </button>
          <span className="footnote" id="ask-help">
            Answers come only from passages in this archive, with numbered citations. Up to 500 characters.
          </span>
        </div>
      </form>

      <div className="study-actions" style={{ marginTop: 12 }}>
        {SAMPLE_QUESTIONS.map((sample) => (
          <button
            key={sample}
            type="button"
            className="filter-button"
            onClick={() => {
              setQuestion(sample);
              inputRef.current?.focus();
            }}
          >
            {sample}
          </button>
        ))}
      </div>

      {status === 'loading' ? (
        <p className="ask-status" role="status">
          Searching the archive and reading the closest passages…
        </p>
      ) : null}

      {status === 'error' && errorMessage ? (
        <div className="error-state" role="alert" style={{ marginTop: 18 }}>
          {errorMessage}
        </div>
      ) : null}

      {status === 'answered' && response ? (
        <div className="ask-answer" aria-live="polite">
          <p className="eyebrow" style={{ marginBottom: 6 }}>
            {response.grounded === false ? 'Not found in the archive' : 'Grounded answer'}
          </p>
          <p>{answerNodes}</p>
          {response.grounded === false ? (
            <p className="footnote">
              The archive refuses rather than inventing an answer. Try a player, event, year or opening that appears in
              the record.
            </p>
          ) : null}
          {sources.length > 0 ? (
            <>
              <p className="eyebrow" style={{ margin: '16px 0 4px' }}>
                Sources
              </p>
              <ol className="ask-sources">
                {sources.map((source) => (
                  <li key={source.n} id={`ask-source-${source.n}`}>
                    <Link href={source.href}>
                      <span className="ask-source-n">[{source.n}]</span>
                      <span className="search-item-title">{source.title}</span>
                      <span className="search-item-meta">Open in the archive</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </>
          ) : null}
          {lastQuestion.current ? (
            <p className="footnote" style={{ marginTop: 12 }}>
              Question asked: “{lastQuestion.current}”. Answers are generated from archive passages and should be
              checked against the linked source; the archive is the authority, not the model.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
