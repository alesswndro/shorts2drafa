// Conferência do motor em código: explodido, montado e raio-x do cabeçote.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {EA888, Estado} from './motor';

const C: React.FC<{p: [number, number, number]; a: [number, number, number]}> = ({p, a}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...a); camera.updateProjectionMatrix(); return null;};
const tudo = (k: number, extra: Partial<Estado> = {}): Estado => ({ang: 0.7, bloco: k, vira: k, pistoes: k, cab: k, coman: k, corrente: k, inj: k, turbo: k, blocoVidro: 0, cabVidro: 0, quente: 0, ...extra});
const V: React.FC<{e: Estado; p: [number, number, number]; a: [number, number, number]; w: number; h: number}> = ({e, p, a, w, h}) => (
  <div style={{width: w, height: h, position: 'relative'}}>
    <ThreeCanvas width={w} height={h} camera={{fov: 28}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
      <Estudio /><C p={p} a={a} /><ambientLight intensity={0.2} />
      <EA888 e={e} />
    </ThreeCanvas>
  </div>
);
export const PreviaEA888: React.FC = () => {
  const {width, height} = useVideoConfig(), w = width / 4;
  return (
    <AbsoluteFill style={{flexDirection: 'row', background: '#050608'}}>
      <V w={w} h={height} e={tudo(0.0001)} p={[2.2, 1.4, 3.2]} a={[0, 0.35, 0]} />
      <V w={w} h={height} e={tudo(1)} p={[0.9, 0.7, 1.3]} a={[0, 0.15, 0]} />
      <V w={w} h={height} e={tudo(1, {blocoVidro: 1, cabVidro: 1, quente: 1})} p={[0.75, 0.6, 1.1]} a={[0, 0.12, 0]} />
      <V w={w} h={height} e={tudo(1, {blocoVidro: 1, cabVidro: 1, quente: 1})} p={[-1.1, 0.35, 0.25]} a={[0, 0.15, 0]} />
    </AbsoluteFill>
  );
};
