'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import type { Role } from 'chessops/types';
import { fallbackPieceGeometry, getLoadedPieceGeometry, loadPieceGeometry } from './pieces';

interface MuseumPieceProps {
  role: Role;
  material: THREE.Material;
}

/**
 * One Staunton piece. The geometry is shared per role through the cache in
 * pieces.ts; if the STL cannot be loaded a simple fallback shape is shown so
 * the board never goes empty.
 */
export default function MuseumPiece({ role, material }: MuseumPieceProps) {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(() =>
    getLoadedPieceGeometry(role),
  );

  useEffect(() => {
    if (geometry) return;
    const ready = getLoadedPieceGeometry(role);
    if (ready) {
      setGeometry(ready);
      return;
    }
    let cancelled = false;
    loadPieceGeometry(role)
      .then((loaded) => {
        if (!cancelled) setGeometry(loaded);
      })
      .catch(() => {
        if (!cancelled) setGeometry(fallbackPieceGeometry(role));
      });
    return () => {
      cancelled = true;
    };
  }, [geometry, role]);

  if (!geometry) return null;

  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
}
