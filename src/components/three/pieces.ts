import * as THREE from 'three';
import type { Role } from 'chessops/types';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * 3D pieces: MIT-licensed Staunton STLs from clarkerubber/Staunton-Pieces.
 * See public/models/staunton/CREDITS.md and LICENSE.txt. The six files are
 * fetched lazily, once, when the 3D board is shown.
 */
export const STAUNTON_MODEL_URLS: Record<Role, string> = {
  king: '/models/staunton/king.stl',
  queen: '/models/staunton/queen.stl',
  rook: '/models/staunton/rook.stl',
  bishop: '/models/staunton/bishop.stl',
  knight: '/models/staunton/knight.stl',
  pawn: '/models/staunton/pawn.stl',
};

export const STAUNTON_ROLES: Role[] = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'];

/** Heights and footprint caps in board-square units (a square is 1 unit). */
const TARGET_HEIGHT: Record<Role, number> = {
  king: 1.52,
  queen: 1.38,
  bishop: 1.16,
  knight: 1.12,
  rook: 0.92,
  pawn: 0.7,
};

const MAX_FOOTPRINT: Record<Role, number> = {
  king: 0.82,
  queen: 0.8,
  bishop: 0.76,
  knight: 0.96,
  rook: 0.78,
  pawn: 0.66,
};

/**
 * The knight's facing is measured from the loaded mesh itself: the centroid of
 * the upper part of the piece (the head) against the centroid of the base. This
 * works whatever direction the source STL faces.
 */
const knightFacing = new Map<Role, number>();

/**
 * Yaw for a piece on the board. White knights face up the board (-Z) and Black
 * knights face down it (+Z); the other roles have no facing.
 */
export function pieceYaw(role: Role, color: 'white' | 'black'): number {
  if (role !== 'knight') return 0;
  const target = color === 'white' ? Math.PI / 2 : -Math.PI / 2;
  const facing = knightFacing.get(role);
  if (facing === undefined) return target;
  return target - facing;
}

/** Head direction relative to the +X axis, in the board's Y-rotation convention. */
function measureKnightFacing(role: Role, geometry: THREE.BufferGeometry, box: THREE.Box3): void {
  const positions = geometry.getAttribute('position');
  const height = box.max.y - box.min.y || 1;
  const baseLimit = box.min.y + height * 0.2;
  const topLimit = box.min.y + height * 0.62;
  let baseX = 0;
  let baseZ = 0;
  let baseCount = 0;
  let topX = 0;
  let topZ = 0;
  let topCount = 0;
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    if (y <= baseLimit) {
      baseX += x;
      baseZ += z;
      baseCount += 1;
    }
    if (y >= topLimit) {
      topX += x;
      topZ += z;
      topCount += 1;
    }
  }
  if (baseCount === 0 || topCount === 0) return;
  const dx = topX / topCount - baseX / baseCount;
  const dz = topZ / topCount - baseZ / baseCount;
  if (Math.hypot(dx, dz) < 0.001) return;
  knightFacing.set(role, Math.atan2(-dz, dx));
}

function normalisePieceGeometry(role: Role, source: THREE.BufferGeometry): THREE.BufferGeometry {
  const geometry = source.clone();
  geometry.computeBoundingBox();
  let box = geometry.boundingBox;
  if (!box) throw new Error(`The ${role} mesh has no bounds.`);

  // SolidWorks can export Z-up; Z is then the tallest axis, so turn it to Y-up.
  const initial = box.getSize(new THREE.Vector3());
  if (initial.z > initial.y && initial.z >= initial.x) {
    geometry.rotateX(-Math.PI / 2);
    geometry.computeBoundingBox();
    box = geometry.boundingBox;
  }
  if (!box) throw new Error(`The ${role} mesh has no bounds after rotation.`);

  const center = box.getCenter(new THREE.Vector3());
  geometry.translate(-center.x, -box.min.y, -center.z);
  geometry.computeBoundingBox();

  const size = geometry.boundingBox?.getSize(new THREE.Vector3());
  if (!size) throw new Error(`The ${role} mesh has no bounds after centring.`);
  const height = size.y || 1;
  const footprint = Math.max(size.x, size.z) || 1;
  const scale = Math.min(TARGET_HEIGHT[role] / height, MAX_FOOTPRINT[role] / footprint);
  geometry.scale(scale, scale, scale);

  // Weld the triangle soup so the wood reads as one smooth turned piece.
  const welded = mergeVertices(geometry, 0.0006);
  geometry.dispose();
  welded.computeBoundingBox();
  const finalBox = welded.boundingBox;
  if (!finalBox) throw new Error(`The ${role} mesh has no bounds after welding.`);
  if (role === 'knight') measureKnightFacing(role, welded, finalBox);

  // Wrap a wood-grain UV around the vertical axis so the existing piece maps
  // read as turned boxwood or ebony instead of a flat colour.
  const positions = welded.getAttribute('position');
  const uv = new Float32Array(positions.count * 2);
  const finalHeight = finalBox.max.y - finalBox.min.y || TARGET_HEIGHT[role];
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index) - finalBox.min.y;
    const z = positions.getZ(index);
    uv[index * 2] = (Math.atan2(x, z) + Math.PI) / (Math.PI * 2);
    uv[index * 2 + 1] = y / finalHeight;
  }
  welded.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  welded.computeVertexNormals();
  return welded;
}

function createFallbackGeometry(role: Role): THREE.BufferGeometry {
  const height = TARGET_HEIGHT[role];
  const geometry = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.25, height * 0.06),
      new THREE.Vector2(0.15, height * 0.22),
      new THREE.Vector2(0.12, height * 0.55),
      new THREE.Vector2(0.17, height * 0.78),
      new THREE.Vector2(0.09, height * 0.9),
      new THREE.Vector2(0.001, height),
    ],
    24,
  );
  geometry.computeVertexNormals();
  return geometry;
}

const loader = new STLLoader();
const geometryPromises = new Map<Role, Promise<THREE.BufferGeometry>>();
const resolved = new Map<Role, THREE.BufferGeometry>();

export function getLoadedPieceGeometry(role: Role): THREE.BufferGeometry | null {
  return resolved.get(role) ?? null;
}

/** Simple procedural shape used only if an STL cannot be fetched or parsed. */
export function fallbackPieceGeometry(role: Role): THREE.BufferGeometry {
  const existing = resolved.get(role);
  if (existing) return existing;
  const geometry = createFallbackGeometry(role);
  resolved.set(role, geometry);
  return geometry;
}

export function loadPieceGeometry(role: Role): Promise<THREE.BufferGeometry> {
  const existing = geometryPromises.get(role);
  if (existing) return existing;
  const promise = new Promise<THREE.BufferGeometry>((resolve, reject) => {
    loader.load(
      STAUNTON_MODEL_URLS[role],
      (loaded) => {
        try {
          const geometry = normalisePieceGeometry(role, loaded);
          loaded.dispose();
          resolved.set(role, geometry);
          resolve(geometry);
        } catch (error) {
          reject(error instanceof Error ? error : new Error(`The ${role} mesh could not be prepared.`));
        }
      },
      undefined,
      () => reject(new Error(`The ${role} mesh could not be loaded.`)),
    );
  });
  geometryPromises.set(role, promise);
  return promise;
}

export function preloadStauntonPieces(): Promise<void> {
  return Promise.all(
    STAUNTON_ROLES.map((role) =>
      loadPieceGeometry(role).catch(() => {
        fallbackPieceGeometry(role);
      }),
    ),
  ).then(() => undefined);
}
