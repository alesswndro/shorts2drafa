// Conferência dos GLBs do AP como vieram do autor: 4 vistas (frente 3/4, traseira 3/4, lado, frente). Uma linha por carro.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {Estudio} from '../rx7/Teste';

const CARROS = [{arq: 'gol', comp: 3.81}, {arq: 'voyage', comp: 4.06}, {arq: 'escort', comp: 4.06}];
const VISTAS: [number, number, number][] = [[6, 2.4, 9], [-6, 2.4, -9], [11, 1.2, 0], [0, 1.4, 11]];
const Cam: React.FC<{p: [number, number, number]}> = ({p}) => {const {camera} = useThree(); camera.position.set(...p); camera.lookAt(0, 0.62, 0); camera.updateProjectionMatrix(); return null;};
export const PreviaCarrosAP: React.FC = () => {
  const [cs, setC] = useState<THREE.Group[] | null>(null), [h] = useState(() => delayRender('carros do AP', {timeoutInMilliseconds: 240000}));
  useEffect(() => {
    Promise.all(CARROS.map(async ({arq, comp}) => {
      const r = (await new GLTFLoader().loadAsync(staticFile(`ap/carros/${arq}.glb`))).scene as THREE.Group, g = new THREE.Group(); g.add(r); g.updateMatrixWorld(true);
      let b = new THREE.Box3().setFromObject(g); const s = b.getSize(new THREE.Vector3()); console.log(arq, 'caixa', s.toArray().join(' '));
      if (s.x > s.z) g.rotation.y = -Math.PI / 2;
      g.scale.setScalar(comp / Math.max(s.x, s.z)); g.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(g); const k = b.getCenter(new THREE.Vector3()); g.position.set(-k.x, -b.min.y, -k.z);
      const raiz = new THREE.Group(); raiz.add(g); return raiz;
    })).then((v) => {setC(v); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#22252b', display: 'grid', gridTemplateColumns: 'repeat(4, 640px)'}}>
      {cs && cs.flatMap((c, i) => VISTAS.map((p, j) => (
        <ThreeCanvas key={`${i}-${j}`} width={640} height={440} camera={{fov: 20}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping}}>
          <Estudio /><Cam p={p} /><ambientLight intensity={1} /><hemisphereLight args={['#fff', '#666', 2]} /><primitive object={c.clone(true)} />
        </ThreeCanvas>)))}
    </AbsoluteFill>
  );
};
