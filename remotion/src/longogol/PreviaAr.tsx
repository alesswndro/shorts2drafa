// Conferência do boxer a ar: 6 vistas.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {EstadoAr, MotorAr} from './motorAr';
type P3 = [number, number, number];
const C: React.FC<{p: P3}> = ({p}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(-0.03, 0.05, 0); camera.updateProjectionMatrix(); return null;};
const V: React.FC<{e: Partial<EstadoAr>; p: P3}> = ({e, p}) => (
  <ThreeCanvas width={800} height={640} camera={{fov: 28, near: 0.02}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
    <Estudio /><C p={p} /><ambientLight intensity={0.5} /><spotLight position={[p[0], 2.2, p[2]]} intensity={14} angle={0.5} penumbra={1} /><pointLight position={[-1, 0.8, -1]} intensity={3} /><MotorAr e={{ang: 0.7, vidro: 0, capa: 1, ar: 0, quente: 0, vento: 0.1, ...e}} />
  </ThreeCanvas>
);
export const PreviaAr: React.FC = () => (
  <AbsoluteFill style={{background: '#050608', display: 'grid', gridTemplateColumns: 'repeat(3, 800px)'}}>
    <V e={{}} p={[-1.25, 0.7, 1.0]} /><V e={{capa: 0}} p={[-1.25, 0.7, 1.0]} /><V e={{capa: 0, vidro: 1}} p={[-0.5, 1.5, 0.5]} />
    <V e={{capa: 0, ar: 1}} p={[-0.7, 0.35, 1.5]} /><V e={{capa: 0, quente: 1}} p={[0.7, 0.4, 1.3]} /><V e={{capa: 0, vidro: 1}} p={[-1.7, 0.1, 0]} />
  </AbsoluteFill>
);
