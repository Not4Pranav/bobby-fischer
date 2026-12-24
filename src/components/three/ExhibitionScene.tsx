'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, useTexture } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { makeSquare } from 'chessops/util';
import type { Square } from 'chessops/types';
import { EXHIBITION_PLATES, EXHIBITION_STOPS } from '@/data/exhibition';
import { positionFromFen } from '@/features/chess/rules';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';
import MuseumPiece from './MuseumPiece';
import { pieceYaw, preloadStauntonPieces } from './pieces';

const BOARD_TOP = 0.95;

function squareToWorld(square: Square, size: number): [number, number] {
  const file = square % 8;
  const rank = Math.floor(square / 8);
  return [(file - 3.5) * size, (3.5 - rank) * size];
}

class PlateBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Plate({ src, position }: { src: string; position: [number, number, number] }) {
  const texture = useTexture(src);
  texture.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={position}>
      <planeGeometry args={[1.7, 2.16]} />
      <meshStandardMaterial map={texture} roughness={0.85} metalness={0} />
    </mesh>
  );
}

function PlateGroup() {
  return (
    <PlateBoundary>
      <Suspense fallback={null}>
        {EXHIBITION_PLATES.map((plate, index) => (
          <group key={plate.id}>
            <mesh position={[-5 + index * 2, 3.3, -5.9]}>
              <boxGeometry args={[1.94, 2.4, 0.08]} />
              <meshStandardMaterial color="#c0a062" roughness={0.45} metalness={0.55} />
            </mesh>
            <mesh position={[-5 + index * 2, 3.3, -5.84]}>
              <boxGeometry args={[1.74, 2.2, 0.03]} />
              <meshStandardMaterial color="#0d0c0b" roughness={0.9} />
            </mesh>
            <Plate src={plate.src} position={[-5 + index * 2, 3.3, -5.82]} />
          </group>
        ))}
      </Suspense>
    </PlateBoundary>
  );
}

function BoardOnPlinth({ fen }: { fen: string }) {
  const position = useMemo(() => positionFromFen(fen), [fen]);
  const squareSize = 0.25;
  const squares = useMemo(() => {
    const list: { square: Square; light: boolean }[] = [];
    for (let index = 0; index < 64; index += 1) {
      const file = index % 8;
      const rank = Math.floor(index / 8);
      const square = (file + rank * 8) as Square;
      list.push({ square, light: (file + rank) % 2 === 1 });
    }
    return list;
  }, []);
  const lightMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#e3d3b2', roughness: 0.55, clearcoat: 0.25 }),
    [],
  );
  const darkMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#5c3b25', roughness: 0.6, clearcoat: 0.25 }),
    [],
  );
  const ivoryMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#e8ddc5', roughness: 0.42, clearcoat: 0.18 }),
    [],
  );
  const ebonyMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#1c1713', roughness: 0.38, clearcoat: 0.3 }),
    [],
  );

  const pieces = useMemo(() => Array.from(position.board, ([square, piece]) => ({ square, ...piece })), [position]);

  return (
    <group>
      {/* plinth */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.8, 3.3]} />
        <meshStandardMaterial color="#2b1b12" roughness={0.62} metalness={0.05} />
      </mesh>
      {/* board frame and base */}
      <mesh position={[0, 0.87, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.44, 0.12, 2.44]} />
        <meshStandardMaterial color="#3b2418" roughness={0.5} metalness={0.08} />
      </mesh>
      {squares.map(({ square, light }) => {
        const [x, z] = squareToWorld(square, squareSize);
        return (
          <mesh key={makeSquare(square)} position={[x, BOARD_TOP - 0.02, z]} receiveShadow>
            <boxGeometry args={[squareSize, 0.03, squareSize]} />
            <primitive object={light ? lightMaterial : darkMaterial} attach="material" />
          </mesh>
        );
      })}
      {pieces.map((piece) => {
        const [x, z] = squareToWorld(piece.square, squareSize);
        return (
          <group
            key={`${makeSquare(piece.square)}-${piece.role}`}
            position={[x, BOARD_TOP, z]}
            rotation={[0, pieceYaw(piece.role, piece.color), 0]}
          >
            <MuseumPiece role={piece.role} material={piece.color === 'white' ? ivoryMaterial : ebonyMaterial} />
          </group>
        );
      })}
    </group>
  );
}

function CameraRig({ activeStop }: { activeStop: number }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as
    | { target: THREE.Vector3; update: () => void }
    | null;
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const stop = EXHIBITION_STOPS[activeStop] ?? EXHIBITION_STOPS[0];
    if (!controls) {
      camera.position.set(...stop.camera);
      camera.lookAt(...stop.target);
      return;
    }
    const duration = reducedMotion ? 0 : 1.5;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);
    gsap.to(camera.position, {
      x: stop.camera[0],
      y: stop.camera[1],
      z: stop.camera[2],
      duration,
      ease: 'power2.inOut',
      onUpdate: () => controls.update(),
    });
    gsap.to(controls.target, {
      x: stop.target[0],
      y: stop.target[1],
      z: stop.target[2],
      duration,
      ease: 'power2.inOut',
      onUpdate: () => controls.update(),
    });
  }, [activeStop, camera, controls, reducedMotion]);

  return null;
}

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#2b211a" roughness={0.72} metalness={0.04} />
      </mesh>
      <mesh position={[0, 5, -6]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshStandardMaterial color="#625a50" roughness={0.95} />
      </mesh>
      <mesh position={[-10, 5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[24, 10]} />
        <meshStandardMaterial color="#4a433b" roughness={0.95} />
      </mesh>
      <mesh position={[10, 5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[24, 10]} />
        <meshStandardMaterial color="#4a433b" roughness={0.95} />
      </mesh>
      {/* a simple light bar over the plinth */}
      <mesh position={[0, 5.4, 0]}>
        <boxGeometry args={[3.4, 0.08, 0.24]} />
        <meshStandardMaterial color="#c0a062" emissive="#c0a062" emissiveIntensity={0.35} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

export interface ExhibitionSceneProps {
  fen: string;
  activeStop: number;
  quality: 'draft' | 'standard' | 'high';
  paused: boolean;
  onReady?: () => void;
}

export default function ExhibitionScene({ fen, activeStop, quality, paused, onReady }: ExhibitionSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const readyRef = useRef(false);
  const dpr: number | [number, number] = quality === 'draft' ? 1 : quality === 'high' ? [1, 2] : [1, 1.5];

  useEffect(() => {
    preloadStauntonPieces().catch(() => undefined);
  }, []);

  return (
    <Canvas
      key={quality}
      shadows={quality !== 'draft'}
      dpr={dpr}
      frameloop={paused || reducedMotion ? 'demand' : 'always'}
      camera={{ position: EXHIBITION_STOPS[activeStop]?.camera ?? EXHIBITION_STOPS[0].camera, fov: 42, near: 0.1, far: 90 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        if (!readyRef.current) {
          readyRef.current = true;
          onReady?.();
        }
      }}
    >
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 16, 34]} />
      <ambientLight intensity={0.32} />
      <spotLight
        position={[0, 6.2, 2.4]}
        angle={0.5}
        penumbra={0.7}
        intensity={130}
        color="#f3e3c3"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />
      <pointLight position={[-5, 3.6, 4]} intensity={28} color="#c9a36b" />
      <pointLight position={[5.5, 3.2, -2]} intensity={16} color="#8fa3c7" />
      <Room />
      <PlateGroup />
      <BoardOnPlinth fen={fen} />
      <ContactShadows position={[0, 0.012, 0]} opacity={0.5} scale={9} blur={2.4} far={3.2} color="#000000" />
      <CameraRig activeStop={activeStop} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={1.8}
        maxDistance={15}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 - 0.03}
        target={[0, 1.3, 0]}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}
