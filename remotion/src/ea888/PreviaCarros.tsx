// Conferência dos 5 GLBs: frente, traseira e cofre em raio-x com o EA888 no lugar. Cada linha é um carro (prop "i" mostra um só, grande).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {abre, CARROS, useCarros} from './carros';
import {EA888} from './motor';
import {MotorNoCarro, PRONTO} from './Carros3D';

const Cam: React.FC<{p: [number, number, number]}> = ({p}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(0, 0.65, 0); camera.updateProjectionMatrix(); return null;};
const Um: React.FC<{i: number; p: [number, number, number]; k: number; w: number; h: number}> = ({i, p, k, w, h}) => {
  const quais = useMemo(() => [i], [i]), c = useCarros(quais)?.[0];
  if (c) abre(c, k);
  return (
    <div style={{width: w, height: h, position: 'relative'}}>
      {c && <ThreeCanvas width={w} height={h} camera={{fov: 17}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
        <Estudio /><Cam p={p} /><ambientLight intensity={0.6} /><hemisphereLight args={['#fff', '#444', 1.2]} /><primitive object={c.solido} />{k > 0 && <primitive object={c.vidro} />}
        {k > 0 && <MotorNoCarro d={c.d}><EA888 e={PRONTO(0.7)} /></MotorNoCarro>}
      </ThreeCanvas>}
      <div style={{position: 'absolute', left: 10, top: 5, color: '#fff', fontSize: 28}}>{CARROS[i].nome}</div>
    </div>
  );
};
export const PreviaCarros: React.FC<{i?: number}> = ({i}) => (
  <AbsoluteFill style={{background: '#050608', display: 'grid', gridTemplateColumns: 'repeat(3, 800px)'}}>
    {(i === undefined ? [0, 1, 2, 3, 4] : [i]).map((j) => <React.Fragment key={j}><Um i={j} k={0} p={[5, 2, 11]} w={800} h={480} /><Um i={j} k={0} p={[-3, 2, -11]} w={800} h={480} /><Um i={j} k={1} p={[6, 3.4, 10]} w={800} h={480} /></React.Fragment>)}
  </AbsoluteFill>
);
