'use client';

import dynamic from 'next/dynamic';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Role } from 'chessops/types';
import { STORAGE_KEYS, readLocal, writeLocal } from '@/features/chess/storage';
import { pieceImageSrc } from '@/features/chess/pieceImages';
import { playWoodSound, unlockAudio } from '@/features/chess/sound';

const IntroScene = dynamic(() => import('@/components/three/IntroScene'), {
  ssr: false,
  loading: () => null,
});

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

const BACK_RANK: Role[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

function StaticBoard() {
  return (
    <div className="intro-static-fallback" aria-hidden="true">
      <div className="intro-static-board">
        {Array.from({ length: 64 }, (_, index) => {
          const row = Math.floor(index / 8);
          const col = index % 8;
          const color: 'white' | 'black' | null =
            row === 0 || row === 1 ? 'black' : row === 6 || row === 7 ? 'white' : null;
          const role: Role | null =
            row === 0 || row === 7 ? BACK_RANK[col] : row === 1 || row === 6 ? 'pawn' : null;
          return (
            <span key={index}>
              {color && role ? (
                <img
                  className="intro-static-piece"
                  src={pieceImageSrc(color, role)}
                  alt=""
                  draggable={false}
                  decoding="async"
                />
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function IntroExperience({ onEnter }: { onEnter: () => void }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [showTitle, setShowTitle] = useState(false);
  const [canEnter, setCanEnter] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const enterTimer = useRef<number | null>(null);

  useEffect(() => {
    const supported = detectWebGL();
    setWebgl(supported);
    setSoundOn(readLocal<boolean>(STORAGE_KEYS.sound, true));
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('header, footer, .skip-link'));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    elements.forEach((element) => element.setAttribute('inert', ''));
    return () => {
      document.body.style.overflow = previousOverflow;
      elements.forEach((element) => element.removeAttribute('inert'));
    };
  }, []);

  useEffect(() => {
    if (!webgl || reducedMotion) return;
    const titleTimer = window.setTimeout(() => setShowTitle(true), 1600);
    const enterTimer = window.setTimeout(() => setCanEnter(true), 2400);
    return () => {
      window.clearTimeout(titleTimer);
      window.clearTimeout(enterTimer);
    };
  }, [reducedMotion, webgl]);

  useEffect(() => {
    if (webgl === false || reducedMotion) {
      setShowTitle(true);
      setCanEnter(true);
    }
  }, [reducedMotion, webgl]);

  const enter = () => {
    if (leaving) return;
    setLeaving(true);
    unlockAudio();
    enterTimer.current = window.setTimeout(onEnter, 620);
  };

  useEffect(
    () => () => {
      if (enterTimer.current !== null) window.clearTimeout(enterTimer.current);
    },
    [],
  );

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    writeLocal(STORAGE_KEYS.sound, next);
    unlockAudio();
    if (next) playWoodSound('tap', true, 0.04);
  };

  return (
    <motion.div
      className="intro-root"
      role="dialog"
      aria-modal="true"
      aria-label="Opening experience"
      onPointerDown={unlockAudio}
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {webgl === null ? null : webgl && !reducedMotion ? (
        <div className="intro-canvas" aria-hidden="true">
          <Canvas
            shadows
            dpr={[1, 1.6]}
            camera={{ position: [-7.95, 4.9, 6.85], fov: 34, near: 0.1, far: 140 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
            fallback={<StaticBoard />}
          >
            <IntroScene soundOn={soundOn} />
          </Canvas>
        </div>
      ) : (
        <StaticBoard />
      )}

      <div className="intro-top">
        <span className="intro-overline">A chess archive / New York · Reykjavík</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="intro-skip"
            aria-pressed={soundOn}
            onClick={toggleSound}
          >
            Sound · {soundOn ? 'On' : 'Off'}
          </button>
          <button type="button" className="intro-skip" onClick={enter}>
            Skip intro
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showTitle ? (
          <motion.div
            className="intro-bottom"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="intro-title-wrap">
              <h1 className="intro-title">Bobby Fischer</h1>
              <p className="intro-subtitle">The mind that changed chess forever.</p>
            </div>
            <div className="intro-actions">
              {canEnter ? (
                <button type="button" className="enter-button" onClick={enter}>
                  Enter experience <span className="arrow">→</span>
                </button>
              ) : (
                <span className="intro-overline">The board is still settling</span>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
