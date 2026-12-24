'use client';

import gsap from 'gsap';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import type { Square } from 'chessops/types';
import { squareFile, squareRank } from 'chessops/util';
import { INITIAL_FEN, positionFromFen } from '@/features/chess/rules';
import { playWoodSound } from '@/features/chess/sound';
import { getBoardMaterialTextures, getPieceMaps, type SurfaceMaps } from './materials';
import MuseumPiece from './MuseumPiece';
import { pieceYaw } from './pieces';

function squareToPosition(square: Square): [number, number, number] {
  return [squareFile(square) - 3.5, 0, 3.5 - squareRank(square)];
}

export default function IntroScene({ soundOn }: { soundOn: boolean }) {
  const { camera, size } = useThree();
  const groups = useRef<Array<THREE.Group | null>>([]);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = size.width / Math.max(size.height, 1) < 0.82;

  const pieces = useMemo(() => {
    const pos = positionFromFen(INITIAL_FEN);
    return Array.from(pos.board, ([square, piece]) => ({
      square,
      role: piece.role,
      color: piece.color,
    }));
  }, []);

  const materials = useMemo(() => {
    const boardTextures = getBoardMaterialTextures('walnut');
    const makeBoard = (maps: SurfaceMaps, bumpScale: number, clearcoat: number) =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: maps.map,
        roughness: 1,
        roughnessMap: maps.roughnessMap,
        bumpMap: maps.bumpMap,
        bumpScale,
        metalness: 0.02,
        clearcoat,
        clearcoatRoughness: 0.32,
        envMapIntensity: 0.5,
      });
    const makePiece = (color: 'light' | 'dark') => {
      const maps = getPieceMaps('classic', color);
      return new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: maps.map,
        roughness: 1,
        roughnessMap: maps.roughnessMap,
        bumpMap: maps.bumpMap,
        bumpScale: 0.012,
        metalness: 0.012,
        clearcoat: 0.32,
        clearcoatRoughness: 0.42,
        envMapIntensity: 0.75,
        sheen: 0.16,
        sheenRoughness: 0.55,
        sheenColor: color === 'light' ? '#f6ead2' : '#7d8790',
      });
    };
    const boardLight = makeBoard(boardTextures.light, 0.02, 0.24);
    const boardDark = makeBoard(boardTextures.dark, 0.02, 0.24);
    const frame = makeBoard(boardTextures.frame, 0.026, 0.14);
    const white = makePiece('light');
    const black = makePiece('dark');
    return { boardLight, boardDark, frame, white, black };
  }, []);

  useEffect(
    () => () => {
      materials.boardLight.dispose();
      materials.boardDark.dispose();
      materials.frame.dispose();
      materials.white.dispose();
      materials.black.dispose();
    },
    [materials],
  );

  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    perspective.fov = mobile ? 48 : 34;
    perspective.near = 0.1;
    perspective.far = 140;
    perspective.updateProjectionMatrix();

    if (reducedMotion) {
      camera.position.set(0, mobile ? 7.4 : 4.8, mobile ? 22.0 : 9.6);
      camera.lookAt(0, 0.58, 0);
      return;
    }

    const proxy = {
      angle: mobile ? -0.35 : -0.9,
      radius: mobile ? 32 : 11.8,
      height: mobile ? 10.8 : 5.4,
      lookY: 0.58,
      endRadius: mobile ? 30 : 9.6,
      endHeight: mobile ? 9.6 : 4.2,
      endAngle: 0.08,
    };
    const apply = () => {
      camera.position.set(
        Math.sin(proxy.angle) * proxy.radius,
        proxy.height,
        Math.cos(proxy.angle) * proxy.radius,
      );
      camera.lookAt(0, proxy.lookY, 0);
    };
    apply();

    const timeline = gsap.timeline();
    timeline.to(
      proxy,
      {
        angle: proxy.endAngle,
        radius: proxy.endRadius,
        height: proxy.endHeight,
        duration: 6.6,
        ease: 'power2.inOut',
        onUpdate: apply,
      },
      0,
    );
    return () => {
      timeline.kill();
      gsap.killTweensOf(proxy);
    };
  }, [camera, mobile, reducedMotion]);

  useEffect(() => {
    const objects = groups.current.filter((entry): entry is THREE.Group => entry !== null);
    if (objects.length === 0) return;
    if (reducedMotion) {
      objects.forEach((group) => {
        group.position.y = 0;
        group.scale.setScalar(1);
      });
      return;
    }

    const timeline = gsap.timeline({ delay: 0.4 });
    objects.forEach((group, index) => {
      group.position.y = 2.7 + (index % 4) * 0.12;
      group.scale.setScalar(0.7);
      const delay = index * 0.05;
      timeline.to(
        group.position,
        {
          y: 0,
          duration: 0.68,
          ease: 'power2.out',
        },
        0.02 + delay,
      );
      timeline.to(
        group.scale,
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.56,
          ease: 'power2.out',
        },
        0.02 + delay,
      );
      if (index % 3 === 0) {
        timeline.call(
          () => playWoodSound('tap', soundRef.current, 0.033),
          [],
          0.66 + delay,
        );
      }
    });
    return () => {
      timeline.kill();
      objects.forEach((group) => {
        gsap.killTweensOf(group.position);
        gsap.killTweensOf(group.scale);
      });
    };
  }, [reducedMotion]);

  const boardSquares = useMemo(
    () => Array.from({ length: 64 }, (_, square) => square as Square),
    [],
  );

  return (
    <>
      <color attach="background" args={['#030303']} />
      <fog attach="fog" args={['#030303', 20, 46]} />
      <ambientLight intensity={0.08} color="#d8d0c2" />
      <spotLight
        position={[2.8, 12.4, 4.4]}
        angle={0.4}
        penumbra={0.96}
        intensity={320}
        color="#ffe4c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6, 8, -4.6]} intensity={0.4} color="#9db4c8" />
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

      <group rotation={[0, 0.06, 0]}>
        <RoundedBox args={[9.72, 0.32, 9.72]} radius={0.07} smoothness={4} position={[0, -0.27, 0]} castShadow receiveShadow>
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox args={[9.08, 0.16, 9.08]} radius={0.03} smoothness={3} position={[0, -0.06, 0]} castShadow receiveShadow>
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>
        {boardSquares.map((square) => {
          const [x, , z] = squareToPosition(square);
          const light = (squareFile(square) + squareRank(square)) % 2 === 1;
          return (
            <mesh
              key={`intro-square-${square}`}
              position={[x, 0.045, z]}
              castShadow
              receiveShadow
              material={light ? materials.boardLight : materials.boardDark}
            >
              <boxGeometry args={[0.955, 0.046, 0.955]} />
            </mesh>
          );
        })}
        <RoundedBox args={[9.02, 0.2, 0.34]} radius={0.028} smoothness={3} position={[0, 0.09, 4.36]} castShadow receiveShadow>
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox args={[9.02, 0.2, 0.34]} radius={0.028} smoothness={3} position={[0, 0.09, -4.36]} castShadow receiveShadow>
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.2, 8.38]}
          radius={0.028}
          smoothness={3}
          position={[4.36, 0.09, 0]}
          castShadow
          receiveShadow
        >
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.2, 8.38]}
          radius={0.028}
          smoothness={3}
          position={[-4.36, 0.09, 0]}
          castShadow
          receiveShadow
        >
          <primitive object={materials.frame} attach="material" />
        </RoundedBox>

        {pieces.map((piece, index) => {
          const [x, , z] = squareToPosition(piece.square);
          const rotationY = pieceYaw(piece.role, piece.color);
          const material = piece.color === 'white' ? materials.white : materials.black;
          return (
            <group
              key={`intro-piece-${piece.square}-${piece.role}`}
              ref={(node) => {
                groups.current[index] = node;
              }}
              position={[x, reducedMotion ? 0 : 2.7, z]}
              rotation={[0, rotationY, 0]}
              scale={reducedMotion ? 1 : 0.7}
            >
              <MuseumPiece role={piece.role} material={material} />
            </group>
          );
        })}
      </group>
    </>
  );
}
