import * as THREE from 'three';
import type { BoardTheme, PieceTheme } from '@/features/chess/types';
import { PIECE_THEMES } from '@/features/chess/themes';

export interface SurfaceMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface BoardMaterialTextures {
  light: SurfaceMaps;
  dark: SurfaceMaps;
  frame: SurfaceMaps;
}

type SurfaceKind = 'wood' | 'marble' | 'turned';

function hash(x: number, y: number, seed: number): number {
  let n = x * 374761393 + y * 668265263 + seed * 1442695041;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  const u = smooth(xf);
  const v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number): number {
  let value = 0;
  let amplitude = 0.55;
  let frequency = 1;
  for (let i = 0; i < 4; i += 1) {
    value += valueNoise(x * frequency, y * frequency, seed + i * 17) * amplitude;
    amplitude *= 0.5;
    frequency *= 2.04;
  }
  return value;
}

function parseHex(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '');
  const full = cleaned.length === 3 ? cleaned.split('').map((c) => c + c).join('') : cleaned;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function textureFromCanvas(canvas: HTMLCanvasElement, colorSpace: THREE.ColorSpace): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds one deterministic surface set: albedo, roughness and bump canvases from a
 * single pass over the noise field. Nothing is loaded from the network.
 */
function createSurfaceSet(
  kind: SurfaceKind,
  baseHex: string,
  accentHex: string,
  seed: number,
  size: number,
  roughnessBase: number,
): SurfaceMaps {
  const albedoCanvas = document.createElement('canvas');
  const roughnessCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  roughnessCanvas.width = size;
  roughnessCanvas.height = size;
  bumpCanvas.width = size;
  bumpCanvas.height = size;

  const albedoCtx = albedoCanvas.getContext('2d');
  const roughnessCtx = roughnessCanvas.getContext('2d');
  const bumpCtx = bumpCanvas.getContext('2d');
  if (!albedoCtx || !roughnessCtx || !bumpCtx) throw new Error('2D canvas unavailable');

  const albedo = albedoCtx.createImageData(size, size);
  const roughness = roughnessCtx.createImageData(size, size);
  const bump = bumpCtx.createImageData(size, size);
  const base = parseHex(baseHex);
  const accent = parseHex(accentHex);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      let t: number;
      let detail: number;

      if (kind === 'wood') {
        const warp = fbm(u * 3.2, v * 1.6, seed) * 4.4;
        const ring = 0.5 + 0.5 * Math.sin((u * 7.2 + warp + Math.sin(v * 2.4 + seed) * 0.28) * Math.PI * 2);
        const fiber = fbm(u * 15, v * 92, seed + 91);
        const pore = fbm(u * 128, v * 54, seed + 140);
        t = clamp(0.05 + ring * 0.22 + fiber * 0.16 + pore * 0.08);
        detail = clamp(fiber * 0.62 + pore * 0.48);
      } else if (kind === 'marble') {
        const warp = fbm(u * 3.4, v * 3.4, seed) * 3.8;
        const vein = Math.abs(Math.sin((u * 2.4 + v * 1.8 + warp) * Math.PI * 2));
        const fine = fbm(u * 22, v * 22, seed + 43);
        const cloud = fbm(u * 2.4, v * 2.4, seed + 77);
        t = clamp(0.18 + (1 - vein) * 0.36 + fine * 0.3 + cloud * 0.16);
        detail = clamp((1 - vein) * 0.45 + fine * 0.55);
      } else {
        const streak = fbm(u * 46, v * 3.2, seed);
        const fine = fbm(u * 130, v * 7, seed + 19);
        const band = 0.5 + 0.5 * Math.sin((u * 18 + fbm(u * 4, v * 2, seed + 5) * 1.5) * Math.PI * 2);
        t = clamp(0.16 + band * 0.28 + streak * 0.34 + fine * 0.18);
        detail = clamp(streak * 0.66 + fine * 0.44);
      }

      const index = (y * size + x) * 4;
      albedo.data[index] = Math.round(mix(base[0], accent[0], t));
      albedo.data[index + 1] = Math.round(mix(base[1], accent[1], t));
      albedo.data[index + 2] = Math.round(mix(base[2], accent[2], t));
      albedo.data[index + 3] = 255;

      const rough = Math.round(
        clamp(roughnessBase + (0.5 - t) * 0.22 + (detail - 0.5) * 0.12) * 255,
      );
      roughness.data[index] = rough;
      roughness.data[index + 1] = rough;
      roughness.data[index + 2] = rough;
      roughness.data[index + 3] = 255;

      const height = Math.round(clamp(0.5 + (detail - 0.5) * 0.9 + (t - 0.5) * 0.22) * 255);
      bump.data[index] = height;
      bump.data[index + 1] = height;
      bump.data[index + 2] = height;
      bump.data[index + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedo, 0, 0);
  roughnessCtx.putImageData(roughness, 0, 0);
  bumpCtx.putImageData(bump, 0, 0);

  return {
    map: textureFromCanvas(albedoCanvas, THREE.SRGBColorSpace),
    roughnessMap: textureFromCanvas(roughnessCanvas, THREE.NoColorSpace),
    bumpMap: textureFromCanvas(bumpCanvas, THREE.NoColorSpace),
  };
}

interface SurfaceSpec {
  kind: SurfaceKind;
  base: string;
  accent: string;
  seed: number;
  roughness: number;
}

const BOARD_SPECS: Record<BoardTheme, { light: SurfaceSpec; dark: SurfaceSpec; frame: SurfaceSpec }> = {
  walnut: {
    light: { kind: 'wood', base: '#e3cda8', accent: '#c8a878', seed: 7, roughness: 0.44 },
    dark: { kind: 'wood', base: '#5c3a25', accent: '#2c1a11', seed: 19, roughness: 0.42 },
    frame: { kind: 'wood', base: '#4a2f1e', accent: '#22140d', seed: 61, roughness: 0.52 },
  },
  marble: {
    light: { kind: 'marble', base: '#d7d5cf', accent: '#afaea6', seed: 11, roughness: 0.26 },
    dark: { kind: 'marble', base: '#3e4246', accent: '#1b1f22', seed: 31, roughness: 0.3 },
    frame: { kind: 'wood', base: '#1b1d20', accent: '#08090b', seed: 67, roughness: 0.46 },
  },
  contrast: {
    light: { kind: 'marble', base: '#f3efe5', accent: '#e2dccf', seed: 13, roughness: 0.36 },
    dark: { kind: 'marble', base: '#1f4f4a', accent: '#12332f', seed: 37, roughness: 0.36 },
    frame: { kind: 'wood', base: '#0d1110', accent: '#050706', seed: 71, roughness: 0.5 },
  },
};

const boardCache = new Map<BoardTheme, BoardMaterialTextures>();
const pieceCache = new Map<string, SurfaceMaps>();

export function getBoardMaterialTextures(theme: BoardTheme): BoardMaterialTextures {
  const cached = boardCache.get(theme);
  if (cached) return cached;
  const specs = BOARD_SPECS[theme];
  const build = (spec: SurfaceSpec, size: number) =>
    createSurfaceSet(spec.kind, spec.base, spec.accent, spec.seed, size, spec.roughness);
  const textures: BoardMaterialTextures = {
    light: build(specs.light, 512),
    dark: build(specs.dark, 512),
    frame: build(specs.frame, 512),
  };
  textures.frame.map.repeat.set(2, 2);
  textures.frame.roughnessMap.repeat.set(2, 2);
  textures.frame.bumpMap.repeat.set(2, 2);
  boardCache.set(theme, textures);
  return textures;
}

const PIECE_ACCENTS: Record<PieceTheme, { light: string; dark: string }> = {
  classic: { light: '#c9b38a', dark: '#0e0a07' },
  ivory: { light: '#d8c6a4', dark: '#2a160f' },
  contrast: { light: '#ece2cf', dark: '#1a1a1a' },
};

const PIECE_SEEDS: Record<PieceTheme, { light: number; dark: number }> = {
  classic: { light: 73, dark: 89 },
  ivory: { light: 103, dark: 127 },
  contrast: { light: 149, dark: 163 },
};

export function getPieceMaps(theme: PieceTheme, color: 'light' | 'dark'): SurfaceMaps {
  const key = `${theme}-${color}`;
  const cached = pieceCache.get(key);
  if (cached) return cached;
  const palette = PIECE_THEMES[theme];
  const maps = createSurfaceSet(
    'turned',
    color === 'light' ? palette.light : palette.dark,
    PIECE_ACCENTS[theme][color],
    PIECE_SEEDS[theme][color],
    512,
    color === 'light' ? palette.lightRoughness : palette.darkRoughness,
  );
  pieceCache.set(key, maps);
  return maps;
}

export const BOARD_MATERIAL_NOTE =
  'Procedural canvas maps (walnut, marble and lacquer recipes) generated at runtime; no stock 3D assets.';
