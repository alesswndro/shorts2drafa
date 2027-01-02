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

// ── versão 2: oficina iluminada ao fundo, texto pesado em caixa alta e carro maior
export const pintaOficina = (w: number, h: number, chao: number, vid = false, cor2 = false) => {
  const pinta = (g: CanvasRenderingContext2D) => {
    const gr = (y0: number, y1: number, ...cs: string[]) => {const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q;};
    g.fillStyle = gr(0, chao, ...(cor2 ? ['#12606f', '#1f93a3', '#177585'] : ['#1b3a44', '#2f626c', '#234c56'])); g.fillRect(0, 0, w, chao);
    g.fillStyle = 'rgba(8,22,28,.55)'; for (let x = 0; x < w; x += w / 9) g.fillRect(x, 0, 7, chao);
    // portão aberto com fim de tarde
    const px = w * 0.6, pw = w * 0.34; g.fillStyle = gr(chao * 0.16, chao, '#ffb765', '#ff8b45', '#c8502c'); g.fillRect(px, chao * 0.16, pw, chao * 0.84);
    g.fillStyle = 'rgba(60,20,10,.45)'; for (let i = 1; i < 5; i++) g.fillRect(px + (pw * i) / 5, chao * 0.16, 9, chao); g.fillRect(px, chao * 0.5, pw, 9);
    // prateleiras
    const cor = ['#d9532f', '#d6a23a', '#8fb4bd', '#e4dccb', '#3f7f8c', '#a53a26'];
    for (let r = 0; r < 3; r++) {const y = chao * (0.42 + r * 0.22); g.fillStyle = '#0f2127'; g.fillRect(w * 0.03, y, w * 0.5, 12); for (let i = 0; i < 15; i++) {const bh = chao * (0.07 + ((i * 37 + r * 53) % 10) / 110); g.fillStyle = cor[(i * 5 + r * 2) % 6]; g.fillRect(w * (0.04 + i * 0.032), y - bh, w * 0.023, bh);}}
    // luminárias
    g.fillStyle = '#fff3d8'; for (const x of [0.06, 0.36, 0.66]) g.fillRect(w * x, chao * 0.1, w * 0.2, 16);
    // piso com o reflexo do portão
    g.fillStyle = gr(chao, h, ...(cor2 ? ['#d98a4e', '#a35f38', '#5a3528'] : ['#6b5f57', '#4a4442', '#26262a'])); g.fillRect(0, chao, w, h - chao);
    const q = g.createLinearGradient(0, chao, 0, chao + h * 0.42); q.addColorStop(0, 'rgba(255,150,80,.55)'); q.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = q; g.fillRect(px - 60, chao, pw + 120, h * 0.42);
  };
  const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = w; a.height = b.height = h; pinta(a.getContext('2d')!);
  const g = b.getContext('2d')!; g.filter = vid ? 'blur(34px) saturate(.3) brightness(.5)' : 'blur(13px)'; g.drawImage(a, -30, -30, w + 60, h + 60);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const pintaSombra = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, q = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(0.55, 'rgba(0,0,0,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
};
const Cena2: React.FC<{gol: Carro; c: C; w: number; h: number; chao: number; vid?: boolean; cor2?: boolean}> = ({gol, c, w, h, chao, vid, cor2}) => {
  const {scene, camera} = useThree(), k = camera as THREE.PerspectiveCamera, a = new THREE.Vector3(...c.alvo);
  const fundo = React.useMemo(() => pintaOficina(w, h, chao, vid, cor2), [w, h, chao, vid, cor2]), sombra = React.useMemo(pintaSombra, []);
  k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.set(a.x + Math.sin(c.az) * Math.cos(c.el) * c.d, a.y + Math.sin(c.el) * c.d, a.z + Math.cos(c.az) * Math.cos(c.el) * c.d); k.lookAt(a); k.updateProjectionMatrix(); k.updateMatrixWorld();
  abre(gol, 0.29, 1.1); scene.background = fundo; scene.fog = null; scene.environmentRotation.set(0, 1.5, 0); scene.environmentIntensity = cor2 ? 1.9 : 1.5;
  return (
    <>
      <primitive object={gol.solido} dispose={null} /><primitive object={gol.vidro} dispose={null} />
      <MotorNoCarroAP d={gol.d}><group scale={1.4}><MotorAr e={{ang: 0.6, vidro: 0, capa: 0, ar: 0, quente: 0.95, vento: 0}} /></group></MotorNoCarroAP>
      <pointLight position={[0.9, 1.2, 2.5]} intensity={13} color="#fff0dc" distance={2} /><pointLight position={[-0.2, 0.8, 2.8]} intensity={10} color="#ffffff" distance={2} /><pointLight position={[0, 0.25, 1.15]} intensity={2.2} color="#ff5a1e" distance={0.9} />
      <pointLight position={[3.4, 2, -0.8]} intensity={28} color="#fff4e6" distance={8} /><pointLight position={[-3.2, 0.7, -3.4]} intensity={22} color="#ff9a55" distance={8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} renderOrder={-1}><planeGeometry args={[2.9, 5.6]} /><meshBasicMaterial map={sombra} transparent depthWrite={false} /></mesh>
    </>
  );
};
export const CapaGol2: React.FC<{l1: string; l2: string; selo?: string; vid?: boolean; cor2?: boolean}> = ({l1, l2, selo, vid, cor2}) => {
  useSF(); const {width: w, height: h} = useVideoConfig(), cs = useCarrosAP(), deitada = w > h, chao = h * (deitada ? 0.43 : 0.5);
  const c: C = vid ? {az: 0.72, el: 0.17, d: 5.3, alvo: [-0.72, 0.93, 1.2], fov: 24} : deitada ? {az: 0.72, el: 0.17, d: 6.7, alvo: [-0.5, 0.86, 1.0], fov: 24} : {az: 0.66, el: 0.2, d: 9.1, alvo: [0.1, selo ? 1.45 : 1.24, 0.48], fov: 28};
  const linha = (t: string, tam: number, cor: string) => <div style={{fontSize: tam, lineHeight: 0.98, letterSpacing: -tam * 0.035, color: cor, WebkitTextStroke: `${tam * 0.035}px ${cor}`, textShadow: '0 8px 0 rgba(0,0,0,.55), 0 10px 34px rgba(0,0,0,.75)', whiteSpace: 'nowrap'}}>{t}</div>;
  return (
    <AbsoluteFill style={{background: '#07080B'}}>
      {cs && <ThreeCanvas width={w} height={h} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2}}><Estudio /><Cena2 gol={cs[2]} c={c} w={w} h={h} chao={chao} vid={vid} cor2={cor2} /><EffectComposer multisampling={8}><Bloom intensity={0.45} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /></EffectComposer></ThreeCanvas>}
      <AbsoluteFill style={{background: cor2 ? (deitada ? 'linear-gradient(100deg, rgba(3,14,20,.62), rgba(3,14,20,.25) 38%, transparent 55%)' : 'linear-gradient(rgba(3,14,20,.6), transparent 46%)') : deitada ? 'linear-gradient(90deg, rgba(5,8,12,.72), rgba(5,8,12,.35) 38%, transparent 58%)' : 'linear-gradient(rgba(5,8,12,.7), transparent 48%)'}} />
      <div style={{position: 'absolute', left: deitada ? 70 : 60, top: deitada ? 100 : 110, fontFamily: SF, fontWeight: 700}}>
        {linha(l1, deitada ? 168 : Math.min(176, 1480 / l1.length), '#fff')}
        {linha(l2, deitada ? 262 : Math.min(266, 1560 / l2.length), LAR)}
        {vid && <svg width={1100} height={620} viewBox="0 0 1100 620" style={{position: 'absolute', left: 0, top: 440, overflow: 'visible', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.7))'}}><path d="M130 60 C130 290 300 345 560 300" fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" /><path d="M500 215 L600 292 L520 392" fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" /></svg>}
        {selo && <div style={{display: 'inline-block', marginTop: 34, padding: '10px 28px 12px', borderRadius: 14, background: '#fff', color: '#0b0d12', fontSize: deitada ? 66 : 64, letterSpacing: -1.5, boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>{selo}</div>}
      </div>
    </AbsoluteFill>
  );
};
