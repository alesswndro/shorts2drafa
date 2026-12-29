// Fotos paradas dos carros (viram public/longogol/*.png): raio-x do Gol sem motor (fundo) e Gol/Voyage de 3/4.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {abre} from '../ea888/carros';
import {useCarrosAP} from '../ap/carros';
const Cam: React.FC<{p: [number, number, number]; y: number}> = ({p, y}) => {const {camera, scene} = useThree(); camera.position.set(...p); camera.lookAt(0, y, 0); camera.updateProjectionMatrix(); scene.environmentIntensity = 1; return null;};
export const FotoCarro: React.FC<{i: number; raiox?: boolean; w: number; h: number}> = ({i, raiox = false, w, h}) => {
  const cs = useCarrosAP(); if (!cs) return null; const c = cs[i]; abre(c, raiox ? 1 : 0, 0.8);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <ThreeCanvas width={w} height={h} camera={{fov: 22}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}}>
        <Estudio /><Cam p={raiox ? [11.4, 1, 0] : [5, 1.75, 7.6]} y={raiox ? 0.75 : 0.62} />
        <ambientLight intensity={0.5} />
        {!raiox && <><spotLight position={[4, 5, 6]} intensity={160} angle={0.6} penumbra={1} color="#fff3e6" /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#14161a" /></mesh></>}
        <primitive object={raiox ? c.vidro : c.solido} dispose={null} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
