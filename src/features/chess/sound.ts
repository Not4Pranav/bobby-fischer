import type { GameResult } from './types';

export type SoundName = 'tap' | 'capture' | 'check' | 'select';

let audioContext: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tap(ctx: AudioContext, when: number, gainValue: number): void {
  const length = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const env = Math.pow(1 - i / length, 5);
    const noise = Math.random() * 2 - 1;
    last = last * 0.78 + noise * 0.22;
    data[i] = (last * 0.8 + noise * 0.2) * env;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(640, when);
  filter.Q.setValueAtTime(0.9, when);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gainValue, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
  source.connect(filter).connect(g).connect(ctx.destination);
  source.start(when);
  source.stop(when + 0.1);
}

/** Short, synthetic wood contacts. No recorded audio is used. */
export function playWoodSound(name: SoundName = 'tap', enabled = true, volume = 0.1): void {
  if (!enabled) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime + 0.002;
  const gain = Math.max(0, Math.min(0.12, volume));
  tap(ctx, now, gain);
  if (name === 'capture') tap(ctx, now + 0.035, gain * 0.8);
  if (name === 'check') tap(ctx, now + 0.08, gain * 0.65);
}

export function unlockAudio(): void {
  const ctx = context();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

export function resultText(result: GameResult): string {
  if (result === '1-0') return 'White won';
  if (result === '0-1') return 'Black won';
  if (result === '1/2-1/2') return 'Draw';
  return 'Unfinished';
}
