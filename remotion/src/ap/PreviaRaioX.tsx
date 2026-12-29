// Conferência dos 3 carros em raio-x com o AP no lugar: 3/4 de frente, lado, frente.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from './carros';
import {MotorAP, PADRAO} from './motor';
const Cam: React.FC<{p: [number, number, number]}> = ({p}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(0, 0.6, 0); camera.updateProjectionMatrix(); return null;};
const Um: React.FC<{c: Carro; p: [number, number, number]}> = ({c, p}) => {abre(c, 1, 1.1); return (
  <ThreeCanvas width={800} height={520} camera={{fov: 22}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}><Estudio /><Cam p={p} /><ambientLight intensity={0.8} /><primitive object={c.vidro.clone()} /><MotorNoCarroAP d={c.d}><MotorAP e={PADRAO(0.7)} /></MotorNoCarroAP></ThreeCanvas>);};
export const PreviaRaioXAP: React.FC = () => {const cs = useCarrosAP(); return (
  <AbsoluteFill style={{background: '#050608', display: 'grid', gridTemplateColumns: 'repeat(3, 800px)'}}>{cs && cs.flatMap((c, i) => ([[5, 2.6, 8], [10.5, 0.9, 0], [0, 1.2, 10.5]] as [number, number, number][]).map((p, j) => <Um key={`${i}${j}`} c={c} p={p} />))}</AbsoluteFill>);};
