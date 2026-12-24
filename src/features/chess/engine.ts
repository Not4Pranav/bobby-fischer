'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Color } from 'chessops/types';

export interface EngineLine {
  multipv: number;
  depth: number;
  scoreCp?: number;
  scoreMate?: number;
  pvUci: string[];
}

export interface EngineSnapshot {
  status: 'idle' | 'loading' | 'ready' | 'analysing' | 'error';
  engineName: string;
  depth: number;
  turn: Color;
  fen: string;
  lines: EngineLine[];
  bestMoveUci: string | null;
  error: string | null;
}

interface EngineJob {
  fen: string;
  chess960: boolean;
}

type Listener = () => void;

const INITIAL: EngineSnapshot = {
  status: 'idle',
  engineName: 'Stockfish',
  depth: 0,
  turn: 'white',
  fen: '',
  lines: [],
  bestMoveUci: null,
  error: null,
};

class EngineClient {
  private snapshot: EngineSnapshot = INITIAL;
  private listeners = new Set<Listener>();
  private worker: Worker | null = null;
  private activeJob: EngineJob | null = null;
  private queuedJob: EngineJob | null = null;
  private ready = false;
  private started = false;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): EngineSnapshot => this.snapshot;

  private emit(patch: Partial<EngineSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  private spawn(): void {
    if (this.started) return;
    this.started = true;
    if (typeof Worker === 'undefined') {
      this.emit({ status: 'error', error: 'Web Workers are unavailable in this browser.' });
      return;
    }
    try {
      // The fragment carries the wasm path to the single-threaded build.
      this.worker = new Worker(
        '/engine/stockfish-nnue-16-single.js#/engine/stockfish-nnue-16-single.wasm',
      );
      this.emit({ status: 'loading', error: null });
      this.worker.onmessage = (event: MessageEvent<string>) => this.handleMessage(String(event.data));
      this.worker.onerror = () => {
        this.ready = false;
        this.emit({ status: 'error', error: 'The local Stockfish build could not be loaded.' });
      };
      this.worker.postMessage('uci');
    } catch {
      this.emit({ status: 'error', error: 'The local Stockfish build could not be started.' });
    }
  }

  private send(command: string): void {
    this.worker?.postMessage(command);
  }

  private startJob(job: EngineJob): void {
    this.activeJob = job;
    this.queuedJob = null;
    this.emit({
      status: 'analysing',
      fen: job.fen,
      turn: job.fen.split(' ')[1] === 'b' ? 'black' : 'white',
      lines: [],
      depth: 0,
      bestMoveUci: null,
      error: null,
    });
    this.send(`setoption name UCI_Chess960 value ${job.chess960 ? 'true' : 'false'}`);
    this.send(`setoption name MultiPV value 3`);
    this.send(`position fen ${job.fen}`);
    this.send('go depth 14');
  }

  private handleMessage(line: string): void {
    if (line === 'uciok') {
      this.send('setoption name Threads value 1');
      this.send('setoption name Hash value 16');
      this.send('isready');
      return;
    }
    if (line === 'readyok') {
      this.ready = true;
      if (this.snapshot.status === 'loading') this.emit({ status: 'ready' });
      if (this.queuedJob) this.startJob(this.queuedJob);
      return;
    }
    if (line.startsWith('id name ')) {
      this.emit({ engineName: line.slice(8).trim() });
      return;
    }
    if (line.startsWith('info ')) {
      this.handleInfo(line);
      return;
    }
    if (line.startsWith('bestmove ')) {
      const parts = line.split(' ');
      this.activeJob = null;
      const next = this.queuedJob;
      this.emit({ bestMoveUci: parts[1] ?? null, status: next ? 'analysing' : 'ready' });
      if (next) this.startJob(next);
    }
  }

  private handleInfo(line: string): void {
    if (!this.activeJob) return;
    const tokens = line.split(' ');
    let depth = this.snapshot.depth;
    let multipv = 1;
    let scoreCp: number | undefined;
    let scoreMate: number | undefined;
    let pv: string[] = [];
    for (let i = 1; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (token === 'depth') {
        depth = Number(tokens[i + 1]);
        i += 1;
      } else if (token === 'multipv') {
        multipv = Number(tokens[i + 1]);
        i += 1;
      } else if (token === 'score') {
        const kind = tokens[i + 1];
        if (kind === 'cp') scoreCp = Number(tokens[i + 2]);
        if (kind === 'mate') scoreMate = Number(tokens[i + 2]);
        i += 2;
      } else if (token === 'pv') {
        pv = tokens.slice(i + 1);
        break;
      }
    }
    if (pv.length === 0) return;
    const nextLine: EngineLine = { multipv, depth, scoreCp, scoreMate, pvUci: pv };
    const lines = [...this.snapshot.lines];
    const index = lines.findIndex((entry) => entry.multipv === multipv);
    if (index >= 0) lines[index] = nextLine;
    else lines.push(nextLine);
    lines.sort((a, b) => a.multipv - b.multipv);
    this.emit({ lines, depth });
  }

  analyze(fen: string, chess960 = false): void {
    this.spawn();
    if (!this.ready) {
      this.queuedJob = { fen, chess960 };
      if (this.snapshot.status !== 'loading' && this.snapshot.status !== 'error') {
        this.emit({ status: 'loading', error: null });
      }
      if (this.snapshot.status === 'error') {
        this.ready = false;
        this.started = false;
        this.worker = null;
        this.spawn();
        this.queuedJob = { fen, chess960 };
      }
      return;
    }
    if (this.activeJob) {
      this.queuedJob = { fen, chess960 };
      this.send('stop');
    } else {
      this.startJob({ fen, chess960 });
    }
  }

  stop(): void {
    this.queuedJob = null;
    if (this.activeJob) {
      this.send('stop');
      this.emit({ status: 'ready' });
    }
  }
}

const client = new EngineClient();

export function useEngine() {
  const [snapshot, setSnapshot] = useState<EngineSnapshot>(INITIAL);

  useEffect(() => {
    const unsubscribe = client.subscribe(() => setSnapshot(client.getSnapshot()));
    setSnapshot(client.getSnapshot());
    return unsubscribe;
  }, []);

  const analyze = useCallback((fen: string, chess960 = false) => {
    client.analyze(fen, chess960);
  }, []);

  const stop = useCallback(() => {
    client.stop();
  }, []);

  return { ...snapshot, analyze, stop };
}
