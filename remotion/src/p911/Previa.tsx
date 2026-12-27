// Prévia rápida do GLB do 911, só pra conferir o modelo.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const Cam: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const {camera} = useThree(); camera.position.set(...pos); camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld(); return null;
};
export const Previa911: React.FC = () => {
  const [car, setCar] = useState<THREE.Object3D | null>(null);
  const [h] = useState(() => delayRender('glb', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    new GLTFLoader().load(staticFile('p911/911-992.glb'), (g) => {
      const r = g.scene;
      r.traverse((o) => {const m = o as THREE.Mesh; if (!m.isMesh) return; const mat = m.material as THREE.MeshStandardMaterial; if (mat.name.startsWith('car_vpnt')) {mat.color = new THREE.Color('#b8bcc2'); mat.metalness = 0.8; mat.roughness = 0.3;}});
      // normaliza: 4,52 m de comprimento, centrado, rodas no chão
      let b = new THREE.Box3().setFromObject(r), sz = b.getSize(new THREE.Vector3());
      if (sz.x > sz.z) r.rotation.y = Math.PI / 2;
      b = new THREE.Box3().setFromObject(r); sz = b.getSize(new THREE.Vector3());
      r.scale.multiplyScalar(4.52 / sz.z);
      b = new THREE.Box3().setFromObject(r); const c = b.getCenter(new THREE.Vector3());
      r.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
      const g2 = new THREE.Group(); g2.add(r); setCar(g2); continueRender(h);
    });
  }, [h]);
  const vista = (pos: [number, number, number]) => (
    <div style={{flex: 1, position: 'relative'}}>
      {car && <ThreeCanvas width={1000} height={560} camera={{fov: 30}}>
        <color attach="background" args={['#2b2f36']} />
        <hemisphereLight args={['#ffffff', '#333', 2]} /><directionalLight position={[5, 8, 5]} intensity={2} />
        <primitive object={car.clone()} /><Cam pos={pos} />
      </ThreeCanvas>}
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#222', display: 'grid', gridTemplateColumns: '1fr 1fr'}}>
      {vista([6, 2.2, 7])}{vista([9.5, 1, 0])}{vista([-6, 2.5, -7])}{vista([0, 10, 0.01])}
    </AbsoluteFill>
  );
};
