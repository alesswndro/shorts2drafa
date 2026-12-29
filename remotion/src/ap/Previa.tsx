// Conferência do motor AP: 6 vistas.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {EstadoAP, MotorAP, PADRAO} from './motor';
type P3 = [number, number, number];
const C: React.FC<{p: P3; a: P3}> = ({p, a}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(...a); camera.updateProjectionMatrix(); return null;};
const V: React.FC<{e: EstadoAP; p: P3; a?: P3}> = ({e, p, a = [0, 0.13, 0]}) => (
  <ThreeCanvas width={800} height={800} camera={{fov: 26, near: 0.02}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
    <Estudio /><C p={p} a={a} /><ambientLight intensity={0.5} /><spotLight position={[p[0], 2.2, p[2]]} intensity={14} angle={0.5} penumbra={1} /><pointLight position={[-1, 0.8, -1]} intensity={3} /><MotorAP e={e} />
  </ThreeCanvas>
);
export const PreviaAP: React.FC = () => (
  <AbsoluteFill style={{background: '#050608', display: 'grid', gridTemplateColumns: 'repeat(3, 800px)'}}>
    <V e={PADRAO(0.7)} p={[-0.95, 0.75, 1.05]} />
    <V e={PADRAO(0.7)} p={[-0.95, 0.75, -1.15]} />
    <V e={PADRAO(0.7)} p={[-1.5, 0.3, 0.1]} />
    <V e={PADRAO(0.7, {blocoVidro: 1, cabVidro: 1})} p={[-0.5, 0.4, 1.35]} />
    <V e={PADRAO(0.7, {turbo: 1, quente: 0.8})} p={[0.6, 0.35, -1.4]} a={[0, 0.13, -0.05]} />
    <V e={PADRAO(0.7, {gasta: 1})} p={[-0.62, 0.38, -0.2]} a={[-0.2, 0.25, 0]} />
  </AbsoluteFill>
);
