import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {extend} from '@react-three/fiber';
extend({RoundedBoxGeometry});

/** boneco de blocos genérico (cabeça cúbica, tronco, braços e pernas retangulares) — sem marca/IP */
const Bloco: React.FC<{pos: [number, number, number]; size: [number, number, number]; color: string; rot?: [number, number, number]}> = ({pos, size, color, rot = [0, 0, 0]}) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow>
    {/* @ts-ignore */}
    <roundedBoxGeometry args={[...size, 3, Math.min(...size) * 0.12]} />
    <meshStandardMaterial color={color} roughness={0.55} />
  </mesh>
);

export const Boneco: React.FC<{x?: number; z?: number; ry?: number; shirt?: string; pants?: string; skin?: string; walk?: number; wave?: number; jump?: number}> = ({
  x = 0, z = 0, ry = 0, shirt = '#2B9FE6', pants = '#2C3E66', skin = '#F2C14E', walk = 0, wave = 0, jump = 0,
}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 4) * 0.7 * walk;
  const y = jump * Math.abs(Math.sin(f / 6)) * 0.6;
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      {/* pernas (pivô no quadril) */}
      <group position={[-0.25, 1, 0]} rotation={[sw, 0, 0]}><Bloco pos={[0, -0.5, 0]} size={[0.48, 1, 0.48]} color={pants} /></group>
      <group position={[0.25, 1, 0]} rotation={[-sw, 0, 0]}><Bloco pos={[0, -0.5, 0]} size={[0.48, 1, 0.48]} color={pants} /></group>
      {/* tronco */}
      <Bloco pos={[0, 1.5, 0]} size={[1, 1, 0.5]} color={shirt} />
      {/* braços (pivô no ombro) */}
      <group position={[-0.75, 1.95, 0]} rotation={[-sw, 0, 0]}><Bloco pos={[0, -0.45, 0]} size={[0.48, 1, 0.48]} color={skin} /></group>
      <group position={[0.75, 1.95, 0]} rotation={[sw, 0, wave ? 2.6 + Math.sin(f / 3) * 0.4 : 0]}><Bloco pos={[0, -0.45, 0]} size={[0.48, 1, 0.48]} color={skin} /></group>
      {/* cabeça */}
      <Bloco pos={[0, 2.45, 0]} size={[0.85, 0.85, 0.85]} color={skin} />
      {/* rosto */}
      {[-0.19, 0.19].map((ex) => (
        <group key={ex}>
          <Bloco pos={[ex, 2.52, 0.43]} size={[0.2, 0.22, 0.03]} color="#FFFFFF" />
          <Bloco pos={[ex + 0.03, 2.5, 0.45]} size={[0.1, 0.13, 0.02]} color="#17131F" />
          <Bloco pos={[ex, 2.72, 0.44]} size={[0.24, 0.06, 0.02]} color="#17131F" rot={[0, 0, ex < 0 ? 0.25 : -0.25]} />
        </group>
      ))}
      <Bloco pos={[0, 2.26, 0.43]} size={[0.3, 0.12, 0.02]} color="#7A2230" />
    </group>
  );
};

const Casa: React.FC<{x: number; z: number; c: string; h?: number}> = ({x, z, c, h = 3}) => (
  <group position={[x, 0, z]}>
    <Bloco pos={[0, h / 2, 0]} size={[3, h, 3]} color={c} />
    <Bloco pos={[0, h + 0.3, 0]} size={[3.3, 0.6, 3.3]} color="#B5462E" />
    <Bloco pos={[0, 0.9, 1.51]} size={[0.8, 1.8, 0.05]} color="#6B4A2E" />
    <Bloco pos={[0.9, h * 0.65, 1.51]} size={[0.6, 0.6, 0.05]} color="#9FD3EE" />
  </group>
);

export const BlockTest: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const camZ = interpolate(f, [0, 90], [9, 5.5]);
  const camX = interpolate(f, [0, 90], [-2, 0.6]);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#7FB6DE,#CFE6F2)'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 40, position: [camX, 3.2, camZ]}} onCreated={({camera}) => camera.lookAt(0, 1.6, 0)}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 9, 6]} intensity={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#7FB069" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[4, 60]} /><meshStandardMaterial color="#5F6470" /></mesh>
        <Casa x={-5} z={-4} c="#E8735A" />
        <Casa x={-1} z={-7} c="#5BB0D9" h={4} />
        <Casa x={4} z={-5} c="#F2C14E" />
        <Boneco x={interpolate(f, [0, 90], [-1.5, 0.3])} ry={0.6} walk={1} />
        <Boneco x={1.8} z={-0.5} ry={-0.5} shirt="#E5484D" pants="#3A3A48" skin="#8A5634" wave={1} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
