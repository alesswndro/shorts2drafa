// Capas do 911 (9x16 e 3x4): traseira em vidro com o boxer atrás do eixo, resto do carro na cor.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {Boxer, EixoTraseiro} from './boxer';
import {Carro, EIXO, PM, useCarro911} from './carro';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const poe = (k: THREE.PerspectiveCamera, h: number) => {
  const alto = h > 1500, az = 0.8, el = 0.36, d = alto ? 16.6 : 11.9, alvo = V(0.05, alto ? 0.95 : 1.12, -0.3);
  k.fov = 26; k.aspect = 1080 / h; k.near = 0.05; k.far = 60; k.position.copy(alvo).add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, -Math.cos(az) * Math.cos(el) * d)); k.lookAt(alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();
};
const Cena: React.FC<{c: Carro; h: number; misterio: boolean}> = ({c, h, misterio}) => {
  const {camera, scene} = useThree(), w = misterio ? 1000 : -0.62; // mistério: o carro todo em vidro
  poe(camera as THREE.PerspectiveCamera, h);
  scene.environmentIntensity = 0.9; scene.environmentRotation.set(0, 0.25, 0);
  if (scene.fog) {(scene.fog as THREE.Fog).near = 24; (scene.fog as THREE.Fog).far = 46;}
  c.corte.constant = -w; c.u.uW.value = w; c.u.uF.value = misterio ? 0.62 : 0.5; c.u.uB.value = misterio ? 0 : 0.8; c.u.uE.value = 0; c.u.uS.value = 0; c.pinca.color.copy(c.pincaCor).multiplyScalar(0.5);
  // no vidro, as pinças do lado de lá parecem peças amarelas soltas atrás do motor e na cabine
  [c.solido, c.solidoR].forEach((r) => r.traverse((o) => {if (/Calipers00_(Rear|Front)Right/.test(o.name)) o.visible = !misterio;}));
  const m = <><group position={[PM.x, PM.y + 0.03, PM.z - 0.05]} scale={1.18}><Boxer ang={-2.2} /></group><group position={EIXO}><EixoTraseiro giro={0} /></group></>;
  return (
    <>
      <primitive object={c.solido} /><primitive object={c.vidro} />{m}
      <group scale={[1, -1, 1]}><primitive object={c.solidoR} />{!misterio && m}</group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} position={[0, 0.001, 0]}><planeGeometry args={[140, 140]} /><meshLambertMaterial color="#07080a" transparent opacity={0.97} /></mesh>
      <pointLight position={[0.7, 1.25, -2.6]} intensity={5} color="#ffe2c0" distance={4} />
      <pointLight position={[-0.9, 0.9, -1.9]} intensity={2.4} color="#a8ccff" distance={3} />
      {[1, -1].map((s) => <pointLight key={s} position={[s * 1.5, 0.9, -1.9]} intensity={3.2} color="#dfeaff" distance={2.4} />)}
    </>
  );
};
export const Cover911: React.FC<{h: number; misterio?: boolean}> = ({h, misterio = false}) => {
  useSF();
  const c = useCarro911(), alto = h > 1500, k = new THREE.PerspectiveCamera(); poe(k, h);
  const P = (x: number) => {const v = V(x, EIXO.y, EIXO.z).project(k); return `${(v.x * 0.5 + 0.5) * 1080} ${(-v.y * 0.5 + 0.5) * h}`;};
  return (
    <AbsoluteFill style={{background: '#07080B', fontFamily: SF}}>
      {c && <ThreeCanvas width={1080} height={h} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}}>
        <Estudio /><Cena c={c} h={h} misterio={misterio} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.5} /></EffectComposer>
      </ThreeCanvas>}
      <svg width={1080} height={h} style={{position: 'absolute'}}><path d={`M${P(1.25)} L${P(-1.25)}`} stroke="#7FB2FF" strokeWidth={4} strokeDasharray="24 10 5 10" /></svg>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: alto ? 270 : 90}}>
        <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 10, color: '#9AA3B2'}}>{misterio ? 'QUAL CARRO É ESSE?' : 'MOTOR BOXER · 6 CILINDROS'}</div>
        <div style={{marginTop: 24, fontWeight: 700, fontSize: alto ? 146 : 136, lineHeight: 0.98, letterSpacing: -4, color: '#fff', textAlign: 'center'}}>Motor no lugar<br /><span style={{color: '#FF5A36'}}>errado.</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
