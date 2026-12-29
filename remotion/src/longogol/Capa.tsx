// Capas do vídeo longo do Gol: traseira prata de verdade, frente em raio-x com o motor do Fusca aceso lá dentro.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from '../ap/carros';
import {MotorAr} from './motorAr';

const LAR = '#FF5A36';
type C = {az: number; el: number; d: number; alvo: [number, number, number]; fov: number};
const Cena: React.FC<{gol: Carro; c: C}> = ({gol, c}) => {
  const {scene, camera} = useThree(), k = camera as THREE.PerspectiveCamera, a = new THREE.Vector3(...c.alvo);
  k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.set(a.x + Math.sin(c.az) * Math.cos(c.el) * c.d, a.y + Math.sin(c.el) * c.d, a.z + Math.cos(c.az) * Math.cos(c.el) * c.d); k.lookAt(a); k.updateProjectionMatrix(); k.updateMatrixWorld();
  abre(gol, 0.29, 1.1); scene.environmentRotation.set(0, 1.5, 0); scene.environmentIntensity = 1.15; if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  return (
    <>
      <primitive object={gol.solido} dispose={null} /><primitive object={gol.vidro} dispose={null} />
      <MotorNoCarroAP d={gol.d}><group scale={1.28}><MotorAr e={{ang: 0.6, vidro: 0, capa: 0, ar: 0, quente: 0.95, vento: 0}} /></group></MotorNoCarroAP>
      <pointLight position={[0.9, 1.2, 2.5]} intensity={11} color="#fff0dc" distance={2} /><pointLight position={[-0.2, 0.8, 2.8]} intensity={8} color="#ffffff" distance={2} /><pointLight position={[0, 0.25, 1.15]} intensity={2.2} color="#ff5a1e" distance={0.9} />
      <pointLight position={[3, 2.2, -0.6]} intensity={26} color="#e8f0ff" distance={7} /><pointLight position={[-3, 0.9, -3.2]} intensity={24} color="#a8ccff" distance={7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#0c0e12" /></mesh>
    </>
  );
};
export const CapaGol: React.FC = () => {
  useSF(); const {width: w, height: h} = useVideoConfig(), cs = useCarrosAP(), deitada = w > h;
  const c: C = deitada ? {az: 0.72, el: 0.17, d: 7.5, alvo: [-0.72, 0.69, 1.03], fov: 24} : {az: 0.66, el: 0.2, d: 9.9, alvo: [0.1, 1.13, 0.48], fov: 28};
  const k = new THREE.PerspectiveCamera(c.fov, w / h, 0.05, 60), a = new THREE.Vector3(...c.alvo); k.position.set(a.x + Math.sin(c.az) * Math.cos(c.el) * c.d, a.y + Math.sin(c.el) * c.d, a.z + Math.cos(c.az) * Math.cos(c.el) * c.d); k.lookAt(a); k.updateMatrixWorld(); k.updateProjectionMatrix();
  const v = new THREE.Vector3(0.12, 0.36, 1.62).project(k), px = (v.x * 0.5 + 0.5) * w, py = (-v.y * 0.5 + 0.5) * h, lx = deitada ? 585 : 80, ly = deitada ? 935 : 1275;
  const tam = deitada ? 232 : 236;
  return (
    <AbsoluteFill style={{background: '#07080B'}}>
      {cs && <ThreeCanvas width={w} height={h} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2}}><Estudio /><Cena gol={cs[2]} c={c} /><EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur /></EffectComposer></ThreeCanvas>}
      <AbsoluteFill style={{background: deitada ? 'linear-gradient(90deg, rgba(7,8,11,.75), transparent 48%)' : 'linear-gradient(rgba(7,8,11,.8), transparent 45%)'}} />
      <div style={{position: 'absolute', left: deitada ? 80 : 70, top: deitada ? 90 : 90, fontFamily: SF, color: '#fff'}}>
        <div style={{fontWeight: 700, fontSize: deitada ? 50 : 46, letterSpacing: 6, color: '#c3cad5'}}>VW GOL · 1980</div>
        <div style={{fontWeight: 700, fontSize: tam, lineHeight: 0.95, letterSpacing: -tam * 0.045, marginTop: 24}}>Nasceu<br /><span style={{color: LAR}}>errado</span></div>
      </div>
      <svg width={w} height={h} style={{position: 'absolute'}}><path d={deitada ? `M${lx + 24} ${ly} L${px} ${py}` : `M${px} ${ly - 60} L${px} ${py}`} stroke="#fff" strokeWidth={5} /><circle cx={px} cy={py} r={11} fill="#fff" /></svg>
      <div style={{position: 'absolute', ...(deitada ? {right: w - lx} : {left: 70}), top: ly - 48, fontFamily: SF, fontWeight: 700, fontSize: deitada ? 76 : 80, lineHeight: 1.1, letterSpacing: -2, color: '#fff', whiteSpace: 'nowrap'}}>Motor de Fusca</div>
    </AbsoluteFill>
  );
};
