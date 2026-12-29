// Capas do EA888 (9x16 e 3x4). Principal: Golf e Macan em raio-x com o mesmo motor. Mistério: só o motor, sem entregar qual é.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro, useCarros} from './carros';
import {MotorNoCarro, PRONTO} from './Carros3D';
import {EA888} from './motor';

export const Cam: React.FC<{alvo: [number, number, number]; az: number; el: number; d: number; env: number}> = ({alvo, az, el, d, env}) => {
  const {camera, scene} = useThree(), k = camera as THREE.PerspectiveCamera;
  k.fov = 26; k.near = 0.05; k.far = 60; k.position.set(alvo[0] + Math.sin(az) * Math.cos(el) * d, alvo[1] + Math.sin(el) * d, alvo[2] + Math.cos(az) * Math.cos(el) * d); k.lookAt(...alvo); k.updateProjectionMatrix();
  scene.environmentIntensity = env; scene.environmentRotation.set(0, 0.9, 0); if (scene.fog) {(scene.fog as THREE.Fog).near = 24; (scene.fog as THREE.Fog).far = 46;}
  return null;
};
export const Tela: React.FC<{w: number; h: number; top: number; children: React.ReactNode}> = ({w, h, top, children}) => (
  <div style={{position: 'absolute', left: 0, top, width: w, height: h}}>
    <ThreeCanvas width={w} height={h} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}}>
      <Estudio />{children}
      <EffectComposer multisampling={8}><Bloom intensity={0.45} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur /></EffectComposer>
    </ThreeCanvas>
  </div>
);
const CarroCapa: React.FC<{c: Carro; d: number; az: number}> = ({c, d, az}) => {
  abre(c, 1, 1.05); const [x, y, z] = c.d.motor;
  return (
    <>
      <Cam alvo={[0, 0.52, 0.3]} az={az} el={0.26} d={d} env={0.7} />
      <primitive object={c.vidro} dispose={null} /><MotorNoCarro d={c.d}><EA888 e={PRONTO(0.7)} /></MotorNoCarro>
      <pointLight position={[x + 0.6, y + 0.95, z + 0.7]} intensity={15} color="#ffd9b0" distance={2.6} />
      <pointLight position={[x - 0.6, y + 0.5, z + 0.9]} intensity={8} color="#dfeaff" distance={2.4} />
    </>
  );
};
const DOIS = [4, 0], NENHUM: number[] = [];
export const CoverEA888: React.FC<{h: number; misterio?: boolean}> = ({h, misterio = false}) => {
  useSF();
  const cs = useCarros(misterio ? NENHUM : DOIS), alto = h > 1500, t0 = alto ? 600 : 416, hc = (h - t0 - (alto ? 200 : 0)) / 2;
  return (
    <AbsoluteFill style={{background: '#050608', fontFamily: SF}}>
      {misterio && <Tela w={1080} h={h} top={0}>
        <Cam alvo={[0.01, alto ? 0.26 : 0.29, 0]} az={-0.72} el={0.27} d={alto ? 2.6 : 2.2} env={0.75} />
        <EA888 e={PRONTO(0.9, {blocoVidro: 1, cabVidro: 1, quente: 0.8})} />
        <spotLight position={[0.6, 2.4, 1.3]} intensity={14} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
        <pointLight position={[-1.4, 0.6, -0.9]} intensity={3} color="#a8ccff" distance={4} />
      </Tela>}
      {!misterio && cs && cs.map((c, i) => <Tela key={i} w={1080} h={hc} top={t0 + i * hc}><CarroCapa c={c} d={6.7} az={0.62} /></Tela>)}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: alto ? 250 : 80}}>
        <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 10, color: '#9AA3B2'}}>{misterio ? '4 CILINDROS · 2.0 TURBO' : 'EA888 · 2.0 TURBO'}</div>
        <div style={{marginTop: 24, fontWeight: 700, fontSize: alto ? 142 : 132, lineHeight: 0.98, letterSpacing: -4, color: '#fff', textAlign: 'center'}}>
          {misterio ? <>Qual <span style={{color: '#FF5A36'}}>motor</span><br />é esse?</> : <>Golf e Porsche,<br /><span style={{color: '#FF5A36'}}>mesmo</span> motor</>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
