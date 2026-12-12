import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {EffectComposer, DepthOfField, Vignette, BrightnessContrast, HueSaturation, Bloom, Noise} from '@react-three/postprocessing';
import {R6, useR6, Expr} from './r6';
import {Luz, CamRig} from './cidade';
import {Outfit} from './roupa';
import {Cidade, K, Hum, cc} from '../cinco/Cinco';

const EU: Outfit = {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}};
const MAE: Outfit = {skin: '#B97A50', top: {kind: 'listrada', c: '#2BA59A', c2: '#F4F1E8'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#6B3A2A'}};
const GALERA: [string, string, Outfit, Expr][] = [
  ['franja', '#1E1A22', EU, 'nervoso'],
  ['longo', '#B8401E', MAE, 'desconfiado'],
  ['blackpower', '#1E1512', {skin: '#6B4226', top: {kind: 'jaqueta', c: '#C68A2E', c2: '#F2F2F2'}, bottom: {kind: 'calca', c: '#26324A'}}, 'choque'],
  ['coque', '#3A2418', {skin: '#E2B48A', top: {kind: 'xadrez', c: '#C0392B', c2: '#2A1A1A'}, bottom: {kind: 'jeans', c: '#3A5A8C'}}, 'bravo'],
  ['topete', '#2A1E1A', {skin: '#F2C9A0', top: {kind: 'social', c: '#F4F4F4', tie: '#C0392B'}, bottom: {kind: 'calca', c: '#2B2733', shoes: '#1A1A1A'}}, 'confiante'],
  ['cacheado', '#5A2E1E', {skin: '#8A5634', top: {kind: 'camiseta', c: '#FFD23F', logo: '10', c3: '#2B2733'}, bottom: {kind: 'bermuda', c: '#2B9FE6'}}, 'sorrisao'],
];

const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const Post: React.FC<{focus: number; range?: number; blur?: number}> = ({focus, range = 1.2, blur = 4}) => (
  <EffectComposer multisampling={0}>
    <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={blur} />
    <Bloom intensity={0.25} luminanceThreshold={0.85} />
    <HueSaturation saturation={-0.06} />
    <BrightnessContrast contrast={0.08} />
    <Vignette offset={0.3} darkness={0.55} />
    <Noise opacity={0.04} />
  </EffectComposer>
);

export const LookTest: React.FC<{shot?: number}> = ({shot = 0}) => {
  const {width, height} = useVideoConfig();
  const base = useR6();
  if (!base) return null;
  let scene: React.ReactNode = null;
  if (shot === 0) {
    // close: nervoso na rua, fundo desfocado
    const [, pos, look, fov] = cc(0, [0, 1.62, 0.8], -18, 2, 1.7, 32);
    scene = <>
      <CamRig pos={pos} look={look} fov={fov} /><Luz />
      <group scale={K}><Cidade />
        <Hum p={[0, 0.05, 0.8]}><R6 base={base} outfit={EU} cabelo={{style: 'franja', c: '#1E1A22'}} expr="nervoso" pose={{head: [0.05, -0.15, 0]}} /></Hum>
        <Hum p={[-2.5, 0.24, -3.6]}><R6 base={base} outfit={MAE} cabelo={{style: 'longo', c: '#B8401E'}} expr="desconfiado" /></Hum>
      </group>
      <Post focus={dist(pos, look)} range={1.0} blur={6} />
    </>;
  } else if (shot === 1) {
    const [, pos, look, fov] = cc(0, [0.12, 1.5, 0.45], 6, 4, 3.6, 32);
    scene = <>
      <CamRig pos={pos} look={look} fov={fov} /><Luz />
      <group scale={K}><Cidade />
        <Hum p={[-0.38, 0.05, 0.5]} r={0.85}><R6 base={base} outfit={EU} cabelo={{style: 'franja', c: '#1E1A22'}} expr="preocupado" pose={{head: [0.1, -0.35, 0]}} /></Hum>
        <Hum p={[0.62, 0.05, 0.35]} r={-1.0}><R6 base={base} outfit={MAE} cabelo={{style: 'coque', c: '#3A2418'}} expr="bravo" pose={{armL: [0, 0, 0.6], armR: [-1.5, 0, 0.2]}} /></Hum>
      </group>
      <Post focus={dist(pos, look)} range={2.2} blur={4} />
    </>;
  } else {
    scene = <>
      <CamRig pos={[0, 2.5, 9.5]} look={[0, 2.0, 0]} fov={30} /><Luz sun={[6, 10, 12]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#9AB87A" /></mesh>
      {GALERA.map(([st, hc, o, e], i) => (
        <R6 key={st} base={base} outfit={o} cabelo={{style: st, c: hc}} expr={e} position={[((i % 3) - 1) * 1.75, 0, i < 3 ? -3.2 : 0]} rotation={[0, ((i % 3) - 1) * -0.25, 0]} />
      ))}
    </>;
  }
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)'}}>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>
    </AbsoluteFill>
  );
};
