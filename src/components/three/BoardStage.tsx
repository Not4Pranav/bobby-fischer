'use client';

import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Role, Square } from 'chessops/types';
import { squareFile, squareRank } from 'chessops/util';
import type {
  BoardArrow,
  BoardHotspot,
  BoardOrientation,
  BoardTheme,
  CameraView,
  EnvironmentName,
  LastMove,
  LegalMove,
  PieceOnBoard,
  PieceTheme,
} from '@/features/chess/types';
import { CAMERA_VIEWS } from '@/features/chess/themes';
import { positionFromFen } from '@/features/chess/rules';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';
import { getBoardMaterialTextures, getPieceMaps, type SurfaceMaps } from './materials';
import MuseumPiece from './MuseumPiece';
import { pieceYaw, preloadStauntonPieces } from './pieces';

interface BoardStageProps {
  fen: string;
  orientation: BoardOrientation;
  boardTheme: BoardTheme;
  pieceTheme: PieceTheme;
  selected: Square | null;
  legalMoves: LegalMove[];
  lastMove: LastMove | null;
  kingSquare: Square | null;
  environment: EnvironmentName;
  hotspots?: BoardHotspot[];
  arrows?: BoardArrow[];
  interactive?: boolean;
  disabled?: boolean;
  onSelectSquare?: (square: Square) => void;
  onTryMove?: (from: Square, target: Square, promotion?: Role) => void;
  className?: string;
}

const VIEW_POSITIONS: Record<CameraView, [number, number, number]> = {
  white: [0, 8.9, 10.8],
  black: [0, 8.9, -10.8],
  top: [0, 16.4, 0.04],
  orbit: [7.0, 8.6, 9.2],
  space: [4.6, 6.4, 10.8],
};

const VIEW_TARGET: [number, number, number] = [0, 0.38, 0];

/** The board's plinth ends at -0.43; the floor sits on this plane. */
const STAGE_FLOOR_Y = -0.43;

const DESKTOP_FOV = 34;
const MOBILE_FOV = 46;

function squareToPosition(square: Square): [number, number, number] {
  return [squareFile(square) - 3.5, 0, 3.5 - squareRank(square)];
}

function pieceBoard(fen: string): PieceOnBoard[] {
  const pos = positionFromFen(fen);
  return Array.from(pos.board, ([square, piece]) => ({
    square,
    role: piece.role,
    color: piece.color,
  }));
}

function useBoardMaterials(theme: BoardTheme) {
  const materials = useMemo(() => {
    const textures = getBoardMaterialTextures(theme);
    const make = (
      maps: SurfaceMaps,
      options: { clearcoat: number; envMapIntensity: number; bumpScale: number },
    ) =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: maps.map,
        roughness: 1,
        roughnessMap: maps.roughnessMap,
        bumpMap: maps.bumpMap,
        bumpScale: options.bumpScale,
        metalness: 0.02,
        clearcoat: options.clearcoat,
        clearcoatRoughness: 0.32,
        envMapIntensity: options.envMapIntensity,
      });
    const lacquer = theme === 'marble' ? 0.42 : theme === 'contrast' ? 0.3 : 0.24;
    const light = make(textures.light, { clearcoat: lacquer, envMapIntensity: 0.5, bumpScale: 0.02 });
    const dark = make(textures.dark, { clearcoat: lacquer, envMapIntensity: 0.5, bumpScale: 0.02 });
    const frame = make(textures.frame, { clearcoat: 0.14, envMapIntensity: 0.45, bumpScale: 0.026 });
    return { light, dark, frame };
  }, [theme]);

  useEffect(() => () => {
    materials.light.dispose();
    materials.dark.dispose();
    materials.frame.dispose();
  }, [materials]);

  return materials;
}

function usePieceMaterials(theme: PieceTheme) {
  const materials = useMemo(() => {
    const make = (color: 'white' | 'black') => {
      const maps = getPieceMaps(theme, color === 'white' ? 'light' : 'dark');
      return new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: maps.map,
        roughness: 1,
        roughnessMap: maps.roughnessMap,
        bumpMap: maps.bumpMap,
        bumpScale: 0.012,
        metalness: 0.012,
        clearcoat: theme === 'contrast' ? 0.22 : 0.32,
        clearcoatRoughness: 0.42,
        envMapIntensity: 0.75,
        sheen: 0.16,
        sheenRoughness: 0.55,
        sheenColor: color === 'white' ? '#f6ead2' : '#7d8790',
      });
    };
    return { white: make('white'), black: make('black') };
  }, [theme]);

  useEffect(() => () => {
    materials.white.dispose();
    materials.black.dispose();
  }, [materials]);

  return materials;
}

function StageFallback({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <div className="stage-fallback">
      WebGL could not be started. Use the 2D board control, which runs the same chess rules.
    </div>
  );
}

function HotspotMarker({
  hotspot,
  active,
  onSelect,
}: {
  hotspot: BoardHotspot;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const height = Math.max(0.08, hotspot.y);
  return (
    <group>
      <mesh position={[hotspot.x, height / 2, hotspot.z]}>
        <cylinderGeometry args={[0.008, 0.008, height, 8]} />
        <meshBasicMaterial color="#c0a062" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh
        position={[hotspot.x, hotspot.y, hotspot.z]}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(hotspot.id);
        }}
      >
        <sphereGeometry args={[0.07, 18, 12]} />
        <meshStandardMaterial
          color="#c0a062"
          emissive="#c0a062"
          emissiveIntensity={active ? 1.6 : 0.5}
          roughness={0.32}
          metalness={0.65}
        />
      </mesh>
    </group>
  );
}

function BoardArrowMesh({ from, to }: { from: Square; to: Square }) {
  const [x1, , z1] = squareToPosition(from);
  const [x2, , z2] = squareToPosition(to);
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.05) return null;
  const headLength = Math.min(0.55, length * 0.45);
  const shaftLength = Math.max(0.05, length - headLength);
  const angle = Math.atan2(dx, dz);
  return (
    <group position={[x1, 0.12, z1]} rotation={[0, angle, 0]}>
      <mesh position={[0, 0, shaftLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, shaftLength, 12]} />
        <meshBasicMaterial color="#c0a062" transparent opacity={0.86} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, shaftLength + headLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.17, headLength, 14]} />
        <meshBasicMaterial color="#c0a062" transparent opacity={0.86} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ChessPiece({
  piece,
  square,
  selected,
  dragFrom,
  dragHover,
  material,
  interactive,
  disabled,
  moveFrom,
  reducedMotion,
  onPointerDown,
}: {
  piece: PieceOnBoard;
  square: Square;
  selected: Square | null;
  dragFrom: Square | null;
  dragHover: Square | null;
  material: THREE.Material;
  interactive: boolean;
  disabled: boolean;
  moveFrom?: [number, number, number] | null;
  reducedMotion?: boolean;
  onPointerDown: (square: Square, event: ThreeEvent<PointerEvent>) => void;
}) {
  const isDragSource = dragFrom === square;
  const displaySquare = (isDragSource ? dragHover ?? dragFrom : square) ?? square;
  const [x, , z] = squareToPosition(displaySquare);
  const y = isDragSource ? 0.42 : selected === square ? 0.045 : 0;
  const rotationY = pieceYaw(piece.role, piece.color);
  const groupRef = useRef<THREE.Group>(null);
  const fromX = moveFrom?.[0] ?? null;
  const fromZ = moveFrom?.[2] ?? null;

  useEffect(() => {
    const group = groupRef.current;
    if (!group || fromX === null || fromZ === null || reducedMotion) return;
    const proxy = { x: fromX, z: fromZ };
    group.position.x = fromX;
    group.position.z = fromZ;
    const tween = gsap.to(proxy, {
      x,
      z,
      duration: 0.22,
      ease: 'power2.out',
      onUpdate: () => {
        if (groupRef.current) {
          groupRef.current.position.x = proxy.x;
          groupRef.current.position.z = proxy.z;
        }
      },
    });
    return () => {
      tween.kill();
    };
    // Only the destination and origin matter for the slide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromX, fromZ, x, z, reducedMotion]);

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => onPointerDown(square, event);

  return (
    <group
      ref={groupRef}
      position={[x, y, z]}
      rotation={[0, rotationY, 0]}
      onPointerDown={handlePointerDown}
      onContextMenu={(event) => event.stopPropagation()}
    >
      <MuseumPiece role={piece.role} material={material} />
      {interactive && !disabled ? (
        <mesh position={[0, 0.25, 0]} visible={false}>
          <boxGeometry args={[0.92, 1.45, 0.92]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      ) : null}
    </group>
  );
}

function StageScene({
  fen,
  orientation,
  boardTheme,
  pieceTheme,
  selected,
  legalMoves,
  lastMove,
  kingSquare,
  hotspots,
  arrows,
  interactive,
  disabled,
  view,
  cameraNonce,
  onSelectSquare,
  onTryMove,
  onHotspotSelect,
  activeHotspot,
}: BoardStageProps & {
  view: CameraView;
  cameraNonce: number;
  onHotspotSelect: (id: string) => void;
  activeHotspot: string | null;
}) {
  const { gl, camera, controls, size } = useThree();
  const mobile = size.width / Math.max(size.height, 1) < 0.82;
  const reducedMotion = usePrefersReducedMotion();
  const pos = useMemo(() => positionFromFen(fen), [fen]);
  const pieces = useMemo(() => pieceBoard(fen), [fen]);
  const boardMaterials = useBoardMaterials(boardTheme);
  const pieceMaterials = usePieceMaterials(pieceTheme);
  const [dragFrom, setDragFrom] = useState<Square | null>(null);
  const [dragHover, setDragHover] = useState<Square | null>(null);
  const cameraPositioned = useRef(false);
  const dragHoverRef = useRef<Square | null>(null);
  const orientationRef = useRef(orientation);
  orientationRef.current = orientation;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const interactiveRef = useRef(interactive);
  interactiveRef.current = interactive;
  const onTryMoveRef = useRef(onTryMove);
  onTryMoveRef.current = onTryMove;
  const onSelectSquareRef = useRef(onSelectSquare);
  onSelectSquareRef.current = onSelectSquare;

  const squareGeometry = useMemo(() => new THREE.BoxGeometry(0.955, 0.046, 0.955), []);
  const hitGeometry = useMemo(() => new THREE.PlaneGeometry(0.98, 0.98), []);
  const hitMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );
  useEffect(
    () => () => {
      squareGeometry.dispose();
      hitGeometry.dispose();
      hitMaterial.dispose();
    },
    [hitGeometry, hitMaterial, squareGeometry],
  );

  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    perspective.fov = mobile ? MOBILE_FOV : DESKTOP_FOV;
    perspective.updateProjectionMatrix();
    const factor = mobile ? (view === 'space' ? 1.2 : 1.75) : 1;
    const base = VIEW_POSITIONS[view];
    const target: [number, number, number] = [base[0] * factor, base[1] * factor, base[2] * factor];
    const lookAt = VIEW_TARGET;
    const targetControls = controls as unknown as
      | { target: THREE.Vector3; update: () => void; enabled: boolean }
      | null;
    gsap.killTweensOf(camera.position);
    if (targetControls?.target) gsap.killTweensOf(targetControls.target);
    if (reducedMotion || !cameraPositioned.current) {
      camera.position.set(target[0], target[1], target[2]);
      if (targetControls?.target) targetControls.target.set(lookAt[0], lookAt[1], lookAt[2]);
      targetControls?.update();
      cameraPositioned.current = true;
      return;
    }
    gsap.to(camera.position, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration: 1.15,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: () => targetControls?.update(),
    });
    if (targetControls?.target) {
      gsap.to(targetControls.target, {
        x: lookAt[0],
        y: lookAt[1],
        z: lookAt[2],
        duration: 1.15,
        ease: 'power2.inOut',
        overwrite: true,
        onUpdate: () => targetControls?.update(),
      });
    }
    return () => {
      gsap.killTweensOf(camera.position);
      if (targetControls?.target) gsap.killTweensOf(targetControls.target);
    };
  }, [camera, cameraNonce, controls, mobile, reducedMotion, view]);

  const squareFromClient = useCallback(
    (clientX: number, clientY: number): Square | null => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06);
      const point = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(plane, point)) return null;
      const localX = orientationRef.current === 'white' ? point.x : -point.x;
      const localZ = orientationRef.current === 'white' ? point.z : -point.z;
      const file = Math.round(localX + 3.5);
      const rank = Math.round(3.5 - localZ);
      if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
      return (file + rank * 8) as Square;
    },
    [camera, gl.domElement],
  );

  useEffect(() => {
    if (dragFrom === null) return;
    const targetControls = controls as unknown as { enabled: boolean } | null;
    const onMove = (event: PointerEvent) => {
      const square = squareFromClient(event.clientX, event.clientY);
      dragHoverRef.current = square;
      setDragHover(square);
    };
    const onUp = (event: PointerEvent) => {
      const square = squareFromClient(event.clientX, event.clientY);
      const from = dragFrom;
      if (targetControls) targetControls.enabled = true;
      setDragFrom(null);
      setDragHover(null);
      dragHoverRef.current = null;
      if (square !== null && square !== from) onTryMoveRef.current?.(from, square);
    };
    const onCancel = () => {
      if (targetControls) targetControls.enabled = true;
      setDragFrom(null);
      setDragHover(null);
      dragHoverRef.current = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onCancel, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (targetControls) targetControls.enabled = true;
    };
  }, [controls, dragFrom, squareFromClient]);

  const selectedPosition = selected !== null ? squareToPosition(selected) : null;
  const kingPosition = kingSquare !== null ? squareToPosition(kingSquare) : null;

  const legalTargets = useMemo(() => {
    const targets = new Map<Square, boolean>();
    for (const move of legalMoves) {
      const capture = move.capture || targets.get(move.displayTo) === true;
      targets.set(move.displayTo, capture);
    }
    return Array.from(targets.entries());
  }, [legalMoves]);

  const lastMoveSquares = useMemo(() => {
    const set = new Set<Square>();
    if (lastMove) {
      set.add(lastMove.from);
      set.add(lastMove.displayTo);
    }
    return set;
  }, [lastMove]);

  const moveOrigin = (square: Square): [number, number, number] | null => {
    if (!lastMove) return null;
    if (lastMove.displayTo === square) return squareToPosition(lastMove.from);
    if (lastMove.rookFrom != null && lastMove.rookTo === square) return squareToPosition(lastMove.rookFrom);
    return null;
  };

  const handlePiecePointerDown = useCallback(
    (square: Square, event: ThreeEvent<PointerEvent>) => {
      if (!interactiveRef.current || disabledRef.current) return;
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation?.();
      if (selected !== null && legalMoves.some((move) => move.displayTo === square)) {
        onTryMoveRef.current?.(selected, square);
        return;
      }
      onSelectSquareRef.current?.(square);
      const piece = pos.board.get(square);
      if (piece && piece.color === pos.turn) {
        if (dragFrom !== null) return;
        const targetControls = controls as unknown as { enabled: boolean } | null;
        if (targetControls) targetControls.enabled = false;
        dragHoverRef.current = square;
        setDragHover(square);
        setDragFrom(square);
      }
    },
    [controls, dragFrom, legalMoves, pos, selected],
  );

  const handleSquarePointerDown = useCallback(
    (square: Square, event: ThreeEvent<PointerEvent>) => {
      if (!interactiveRef.current || disabledRef.current) return;
      event.stopPropagation();
      if (selected !== null && legalMoves.some((move) => move.displayTo === square)) {
        onTryMoveRef.current?.(selected, square);
        return;
      }
      onSelectSquareRef.current?.(square);
    },
    [legalMoves, selected],
  );

  const brassMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b08d57',
        metalness: 0.92,
        roughness: 0.3,
      }),
    [],
  );
  useEffect(
    () => () => {
      brassMaterial.dispose();
    },
    [brassMaterial],
  );

  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 26, 64]} />
      <ambientLight intensity={0.1} color="#d8d0c2" />
      <spotLight
        position={[4.6, 13.5, 6.2]}
        angle={0.42}
        penumbra={0.95}
        intensity={300}
        color="#ffe4c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6.5, 8.5, -5.0]} intensity={0.42} color="#9db4c8" />
      <spotLight position={[-2.5, 6.0, -10.0]} angle={0.55} penumbra={1} intensity={70} color="#e8c79a" />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f3e2cb"
          position={[0, 7.5, 0]}
          rotation-x={Math.PI / 2}
          scale={[10, 10, 1]}
        />
        <Lightformer form="rect" intensity={1.2} color="#f0dbc2" position={[0, 5.6, 5.4]} scale={[9, 3, 1]} />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#768da3"
          position={[-6.5, 3.6, -2.0]}
          rotation-y={Math.PI / 2}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#c8a87a"
          position={[6.0, 2.4, 3.0]}
          rotation-y={-Math.PI / 2}
          scale={[6, 3, 1]}
        />
        <Lightformer form="ring" intensity={0.5} color="#c0a062" position={[5.4, 4.8, 5.4]} scale={2.0} />
      </Environment>

      <mesh position={[0, STAGE_FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[9.5, 72]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.95} metalness={0} envMapIntensity={0.2} />
      </mesh>

      <group rotation={[0, orientation === 'black' ? Math.PI : 0, 0]}>
        <RoundedBox args={[9.72, 0.32, 9.72]} radius={0.07} smoothness={4} position={[0, -0.27, 0]} castShadow receiveShadow>
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox args={[9.08, 0.16, 9.08]} radius={0.03} smoothness={3} position={[0, -0.06, 0]} castShadow receiveShadow>
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        {Array.from({ length: 64 }, (_, square) => {
          const [x, , z] = squareToPosition(square as Square);
          const isLight = (squareFile(square as Square) + squareRank(square as Square)) % 2 === 1;
          return (
            <mesh
              key={`square-${square}`}
              geometry={squareGeometry}
              material={isLight ? boardMaterials.light : boardMaterials.dark}
              position={[x, 0.045, z]}
              receiveShadow
            />
          );
        })}
        <RoundedBox args={[9.02, 0.2, 0.34]} radius={0.028} smoothness={3} position={[0, 0.09, 4.36]} castShadow receiveShadow>
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox args={[9.02, 0.2, 0.34]} radius={0.028} smoothness={3} position={[0, 0.09, -4.36]} castShadow receiveShadow>
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.2, 8.38]}
          radius={0.028}
          smoothness={3}
          position={[4.36, 0.09, 0]}
          castShadow
          receiveShadow
        >
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.2, 8.38]}
          radius={0.028}
          smoothness={3}
          position={[-4.36, 0.09, 0]}
          castShadow
          receiveShadow
        >
          <primitive object={boardMaterials.frame} attach="material" />
        </RoundedBox>
        {[4.085, -4.085].map((offset) => (
          <group key={`inlay-${offset}`}>
            <mesh position={[0, 0.024, offset]} material={brassMaterial}>
              <boxGeometry args={[8.14, 0.006, 0.02]} />
            </mesh>
            <mesh position={[offset, 0.024, 0]} material={brassMaterial}>
              <boxGeometry args={[0.02, 0.006, 8.14]} />
            </mesh>
          </group>
        ))}

        {lastMoveSquares.size > 0
          ? Array.from(lastMoveSquares).map((square) => {
              const [x, , z] = squareToPosition(square);
              return (
                <mesh key={`last-${square}`} position={[x, 0.0695, z]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.94, 0.94]} />
                  <meshBasicMaterial color="#c0a062" transparent opacity={0.13} depthWrite={false} />
                </mesh>
              );
            })
          : null}

        {selectedPosition ? (
          <mesh position={[selectedPosition[0], 0.07, selectedPosition[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.94, 0.94]} />
            <meshBasicMaterial color="#c0a062" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        ) : null}

        {legalTargets.map(([square, capture]) => {
          const [x, , z] = squareToPosition(square);
          return (
            <mesh key={`legal-${square}-${capture ? 'c' : 'm'}`} position={[x, 0.0705, z]} rotation={[-Math.PI / 2, 0, 0]}>
              {capture ? (
                <ringGeometry args={[0.33, 0.4, 36]} />
              ) : (
                <circleGeometry args={[0.115, 28]} />
              )}
              <meshBasicMaterial
                color={capture ? '#c0a062' : '#ede6d6'}
                transparent
                opacity={capture ? 0.82 : 0.62}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          );
        })}

        {kingPosition ? (
          <mesh position={[kingPosition[0], 0.07, kingPosition[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.94, 0.94]} />
            <meshBasicMaterial color="#c46b5b" transparent opacity={0.48} depthWrite={false} />
          </mesh>
        ) : null}

        {Array.from({ length: 64 }, (_, square) => {
          const [x, , z] = squareToPosition(square as Square);
          return (
            <mesh
              key={`hit-${square}`}
              geometry={hitGeometry}
              material={hitMaterial}
              position={[x, 0.073, z]}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerDown={(event: ThreeEvent<PointerEvent>) => handleSquarePointerDown(square as Square, event)}
            />
          );
        })}

        {pieces.map((piece) => (
          <ChessPiece
            key={`${piece.square}-${piece.role}-${piece.color}`}
            piece={piece}
            square={piece.square}
            selected={selected}
            dragFrom={dragFrom}
            dragHover={dragHover}
            material={piece.color === 'white' ? pieceMaterials.white : pieceMaterials.black}
            interactive={interactive ?? true}
            disabled={disabled ?? false}
            moveFrom={moveOrigin(piece.square)}
            reducedMotion={reducedMotion}
            onPointerDown={handlePiecePointerDown}
          />
        ))}
        {(arrows ?? []).map((arrow, index) => (
          <BoardArrowMesh key={`arrow-${arrow.from}-${arrow.to}-${index}`} from={arrow.from} to={arrow.to} />
        ))}
      </group>

      {(hotspots ?? []).map((hotspot) => (
        <HotspotMarker
          key={hotspot.id}
          hotspot={hotspot}
          active={activeHotspot === hotspot.id}
          onSelect={onHotspotSelect}
        />
      ))}

      <ContactShadows
        position={[0, STAGE_FLOOR_Y + 0.003, 0]}
        opacity={0.55}
        scale={13}
        blur={2.4}
        far={1.4}
        resolution={512}
        color="#000000"
        frames={1}
      />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.075}
        enablePan
        panSpeed={0.6}
        rotateSpeed={0.75}
        zoomSpeed={0.8}
        minDistance={6.2}
        maxDistance={26}
        minPolarAngle={0.16}
        maxPolarAngle={1.46}
        target={VIEW_TARGET}
      />
    </>
  );
}

export default function BoardStage({
  fen,
  orientation,
  boardTheme,
  pieceTheme,
  selected,
  legalMoves,
  lastMove,
  kingSquare,
  environment,
  hotspots,
  arrows,
  interactive = true,
  disabled = false,
  onSelectSquare,
  onTryMove,
  className = '',
}: BoardStageProps) {
  const [view, setView] = useState<CameraView>('orbit');
  const [cameraNonce, setCameraNonce] = useState(0);
  const [ready, setReady] = useState(false);
  const [piecesReady, setPiecesReady] = useState(false);
  const [spaceOpen, setSpaceOpen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const activeHotspotData = (hotspots ?? []).find((hotspot) => hotspot.id === activeHotspot) ?? null;

  useEffect(() => {
    let cancelled = false;
    preloadStauntonPieces().then(() => {
      if (!cancelled) setPiecesReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const chooseView = (next: CameraView) => {
    setView(next);
    setCameraNonce((value) => value + 1);
    if (next === 'space' && (hotspots?.length ?? 0) > 0) setSpaceOpen(true);
  };

  const chooseHotspot = (id: string) => {
    setActiveHotspot(id);
    setSpaceOpen(true);
  };

  return (
    <div className={`stage-shell ${className}`.trim()} role="group" aria-label="Interactive chess board">
      <div className="stage-canvas" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: VIEW_POSITIONS.orbit, fov: DESKTOP_FOV, near: 0.1, far: 140 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          fallback={<StageFallback onReady={() => setReady(true)} />}
          onCreated={({ gl }) => {
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.0;
            setReady(true);
          }}
        >
          <StageScene
            fen={fen}
            orientation={orientation}
            boardTheme={boardTheme}
            pieceTheme={pieceTheme}
            selected={selected}
            legalMoves={legalMoves}
            lastMove={lastMove}
            kingSquare={kingSquare}
            environment={environment}
            hotspots={hotspots}
            arrows={arrows}
            interactive={interactive}
            disabled={disabled}
            onSelectSquare={onSelectSquare}
            onTryMove={onTryMove}
            view={view}
            cameraNonce={cameraNonce}
            onHotspotSelect={chooseHotspot}
            activeHotspot={activeHotspot}
          />
        </Canvas>
      </div>

      {!ready || !piecesReady ? (
        <div className="stage-loading" role="status">
          {ready ? 'Preparing the museum pieces' : 'Preparing the 3D board'}
        </div>
      ) : null}

      <div className="stage-bar">
        <div className="stage-bar-group" role="group" aria-label="Camera views">
          {CAMERA_VIEWS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`stage-view-button${view === entry.id ? ' is-active' : ''}`}
              aria-pressed={view === entry.id}
              onClick={() => chooseView(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <div className="stage-bar-group">
          <span className="stage-chip">{reducedMotion ? 'Reduced motion' : 'Drag, orbit, select'}</span>
          {environment !== 'void' && (hotspots?.length ?? 0) > 0 ? (
            <button
              type="button"
              className="stage-hotspot-toggle"
              aria-expanded={spaceOpen}
              onClick={() => setSpaceOpen((value) => !value)}
            >
              {spaceOpen ? 'Hide space notes' : 'Space notes'}
            </button>
          ) : null}
        </div>
      </div>

      {spaceOpen && (hotspots?.length ?? 0) > 0 ? (
        <aside className="space-panel" aria-label="Space notes">
          <div className="space-panel-head">
            <span>{environment === 'reykjavik' ? 'Reykjavik 1972' : environment === 'archive' ? 'Archive room' : environment === 'hall' ? 'Tournament hall' : environment === 'room' ? 'Chess room' : 'Space'}</span>
            <button type="button" className="text-button" style={{ padding: 0 }} onClick={() => setSpaceOpen(false)}>
              Close
            </button>
          </div>
          {activeHotspotData ? (
            <>
              <h4>{activeHotspotData.label}</h4>
              <p style={{ margin: '0 0 10px' }}>{activeHotspotData.note}</p>
            </>
          ) : (
            <p style={{ margin: '0 0 10px', color: 'var(--silver)' }}>
              Click a gold marker in the scene, or choose an object below. The room is an interpretive setting; the board carries the chess.
            </p>
          )}
          <ul>
            {(hotspots ?? []).map((hotspot) => (
              <li key={hotspot.id}>
                <button
                  type="button"
                  className={activeHotspot === hotspot.id ? 'is-active' : ''}
                  onClick={() => chooseHotspot(hotspot.id)}
                >
                  <span>{hotspot.label}</span>
                  <span aria-hidden="true">+</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </div>
  );
}
