// Bloco 8 do vídeo longo: a rua adotou o AP. t = tempo de voz-07-09.mp3; depois de RONCO a voz para PULO segundos pro som do AP turbo.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from '../ap/carros';
import {DECK, MotorAP, PADRAO, XS} from '../ap/motor';
import {fade} from './Reportagem';
import {TurboCorte, XC, XT} from './turbo';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', AZUL = '#7FB2FF';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

const INI = 35.9, CORTE = 46.85, VOLTA = 51.0, RONCO = 58.68, PULO = 5, LENDA = RONCO + PULO, FIM = LENDA + 2.5; // tempos de tela; a voz volta em LENDA
export const BLOCO8_DUR = FIM - INI;

// giro (voltas/s em câmera lenta) por integral
const integra = (ps: [number, number][]) => (t: number) => {let v = 0; for (let i = 1; i < ps.length && t > ps[i - 1][0]; i++) {const [a, x] = ps[i - 1], [b, y] = ps[i], f = Math.min(t, b), z = x + ((y - x) * (f - a)) / (b - a); v += ((x + z) / 2) * (f - a);} return v;};
const voltas = integra([[INI, 0.5], [51, 0.7], [53.4, 1.6], [55, 0.8], [57.8, 3], [RONCO, 3.6], [70, 3.6]]), gTurbo = integra([[CORTE, 0.15], [48.2, 0.5], [VOLTA, 2.6]]), fluxo = integra([[CORTE, 0.16], [VOLTA, 0.4]]);
const forca = (t: number) => interpolate(t, [51.2, 53.4, 54.2, 57.8, RONCO], [0, 0.55, 0.25, 1, 1], lim);
const kt = [INI, 38.6, 41.4, 45.3, CORTE, VOLTA, 53.6, 56.5, RONCO];
const AZ = K(kt, [-0.95, -0.7, -0.35, -2.2, -2.62, -2.7, -2.5, -2.35, -2.2]), EL = K(kt, [0.3, 0.26, 0.24, 0.22, 0.2, 0.2, 0.22, 0.22, 0.2]), DI = K(kt, [1.7, 1.75, 1.85, 2.2, 1.85, 1.85, 2.1, 2.3, 2.3]);
const AX = K(kt, [0, 0, 0.0, 0.0, 0, 0.34, 0.36, 0.44, 0.46]); // no lado dos coletores a tela inverte: +X joga o motor pra direita
const orb = (alvo: THREE.Vector3, az: number, el: number, d: number) => alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
const cam = (t: number): {alvo: THREE.Vector3; pos: THREE.Vector3; fov: number} => {
  if (t >= RONCO) {const u = t - RONCO, tr = 0.006 * Math.min(1, u * 3), alvo = V(tr * Math.sin(t * 97), 0.52 + tr * Math.sin(t * 131), 0.55); return {alvo, pos: orb(alvo, 0.62 - 0.1 * u, 0.17, 7.9 - 0.42 * u), fov: 24};}
  if (t >= CORTE && t < VOLTA) {const u = t - CORTE, alvo = V(0, 0, 0); return {alvo, pos: orb(alvo, -0.24 + 0.09 * u, 0.12, 7.9 - 0.2 * u), fov: 28};}
  const alvo = V(AX(t), 0.14, 0); return {alvo, pos: orb(alvo, AZ(t), EL(t), DI(t)), fov: 28};
};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const naTela = (p: THREE.Vector3, t: number) => {const k = new THREE.PerspectiveCamera(28, 16 / 9, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * 1920, (-v.y * 0.5 + 0.5) * 1080];};

const Cena: React.FC<{t: number; gol: Carro}> = ({t, gol}) => {
  const {scene, camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); const nevoa = (a: number, b: number) => {if (scene.fog) {(scene.fog as THREE.Fog).near = a; (scene.fog as THREE.Fog).far = b;}};
  if (t >= RONCO) {
    abre(gol, 1, 0.9); scene.environmentRotation.set(0, 0.9, 0); scene.environmentIntensity = 0.75; nevoa(18, 34); const p = 0.8 + 0.2 * Math.sin(t * 60);
    return (
      <>
        <primitive object={gol.vidro} dispose={null} /><MotorNoCarroAP d={gol.d}><MotorAP e={PADRAO(Math.PI * 2 * voltas(t), {turbo: 1, inj: 1, quente: 0.95})} /></MotorNoCarroAP>
        <pointLight position={[0.6, 1.35, 1.95]} intensity={11} color="#ffe6c8" distance={2.6} /><pointLight position={[0.3, 0.8, 2.5]} intensity={8} color="#dfeaff" distance={2.6} /><pointLight position={[-0.35, 0.35, 1.2]} intensity={5 * p} color="#ff5a1e" distance={1.8} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
      </>
    );
  }
  if (t >= CORTE && t < VOLTA) {
    scene.environmentRotation.set(0, 0.5 + 0.05 * t, 0); scene.environmentIntensity = 0.6; nevoa(14, 30);
    return (
      <>
        <TurboCorte giro={Math.PI * 2 * gTurbo(t)} gas={io(t, CORTE + 0.2, CORTE + 0.8)} ar={io(t, 49.0, 49.6)} quente={io(t, CORTE, 48.6)} flui={fluxo(t)} />
        <spotLight position={[2, 5, 6]} intensity={95} angle={0.6} penumbra={1} color="#fff3e6" distance={14} /><pointLight position={[-4, 1.5, 4]} intensity={20} color="#ffd9c0" distance={12} /><pointLight position={[4, 2, 3.5]} intensity={18} color="#cfe0ff" distance={12} /><pointLight position={[0, 2.5, -3]} intensity={20} color="#a8ccff" distance={12} />
      </>
    );
  }
  const c = cam(t).pos.clone().setY(0).normalize(), luz = interpolate(t, [INI, 37.6, 38.9], [0.28, 0.4, 1], lim);
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.75 * luz; nevoa(6, 14);
  return (
    <>
      <MotorAP e={PADRAO(Math.PI * 2 * voltas(t), {inj: t < CORTE ? 0 : 1, turbo: interpolate(t, [45.75, 46.5], [0, 1], lim), blocoVidro: interpolate(t, [42.0, 42.7, 44.7, 45.3], [0, 1, 1, 0], lim), quente: forca(t)})} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15 * luz} angle={0.55} penumbra={1} color="#fff3e6" distance={5} /><pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.8 * luz} color="#dfeaff" distance={4} />
      <pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4 * Math.max(0.5, luz)} color="#a8ccff" distance={4} /><pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3 * luz} color="#cfe0ff" distance={4} />
    </>
  );
};
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number; cor?: string};
const ROTULOS: Rot[] = [
  {em: 38.9, ate: 41.3, p: V(XS[3] + 0.01, 0.03, 0.079), texto: 'BLOCO DE FERRO', dx: 330, dy: -120},
  {em: 47.3, ate: 50.8, p: V(XT, -1.22, -0.2), texto: 'ESCAPE', dx: -170, dy: -20, cor: LAR}, {em: 47.9, ate: 50.8, p: V(XT - 0.25, 0.25, 0.25), texto: 'TURBINA', dx: -260, dy: -230, cor: LAR},
  {em: 49.1, ate: 50.8, p: V(XC + 0.9, 0.1, 0.1), texto: 'AR', dx: 190, dy: 130}, {em: 49.7, ate: 50.8, p: V(XC, 1.22, -0.9), texto: 'PRO MOTOR', dx: 190, dy: 30},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const a = interpolate(t, [r.em, r.em + 0.4], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.2], [1, 0], lim); if (a <= 0) return null;
  const [x, y] = naTela(r.p, t), k = Math.min(1, a * 1.4), x2 = x + r.dx, y2 = y + r.dy, dir = r.dx > 0, cor = r.cor ?? AZUL;
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={1920} height={1080}><path d={`M${x} ${y} L${x + r.dx * k} ${y + r.dy * k}`} stroke={cor} strokeWidth={2.5} fill="none" /><circle cx={x} cy={y} r={6} fill={cor} /></svg>
      <div style={{position: 'absolute', top: y2 - 24, [dir ? 'left' : 'right']: dir ? x2 + 18 : 1920 - x2 + 18, whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: SF, fontWeight: 500, fontSize: 36, letterSpacing: 4, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};
/** o que a fábrica pedia contra o que o bloco aguenta: sem número, é ilustração */
const Aguenta: React.FC<{t: number}> = ({t}) => {
  const o = io(t, 41.8, 42.2) * io(t, 45.3, 45.7, 1, 0); if (o <= 0) return null;
  const barra = (y: number, w: number, cor: string, txt: string, em: number) => <div style={{position: 'absolute', left: 0, top: y, opacity: io(t, em, em + 0.3)}}><div style={{fontWeight: 500, fontSize: 34, color: '#fff', marginBottom: 14, whiteSpace: 'nowrap'}}>{txt}</div><div style={{width: w, height: 30, background: cor}} /></div>;
  return <div style={{position: 'absolute', left: 130, top: 780, opacity: o, fontFamily: SF}}>{barra(0, 300 * io(t, 44.0, 44.6), '#fff', 'o que a fábrica pedia', 43.9)}{barra(110, 1900 * io(t, 42.7, 45.0) ** 1.6, LAR, 'o que ele aguentava', 42.4)}</div>;
};
const Mais: React.FC<{t: number}> = ({t}) => {
  const o = io(t, 53.4, 53.7, 1, 0); if (t < VOLTA || o <= 0) return null;
  return <div style={{position: 'absolute', left: 130, top: 300, opacity: o, fontFamily: SF, fontWeight: 700, fontSize: 98, lineHeight: 1.32, letterSpacing: -4, color: '#fff'}}>{([['Mais ar', 51.2, AZUL], ['Mais combustível', 51.86, '#FFB45A'], ['Mais força', 52.94, LAR]] as const).map(([x, em, cor]) => <div key={x} style={{color: cor, opacity: io(t, em - 0.05, em + 0.2)}}>{x}</div>)}</div>;
};
const Cavalos: React.FC<{t: number}> = ({t}) => {
  const o = io(t, 53.8, 54.1) * io(t, RONCO - 0.25, RONCO, 1, 0); if (o <= 0) return null;
  const k = interpolate(t, [56.0, 57.9], [0, 1], {...lim, easing: Easing.in(Easing.quad)}), n = Math.round(42 + 958 * k), p = io(t, 57.8, 58.1);
  return (
    <div style={{position: 'absolute', left: 130, top: 330, opacity: o, fontFamily: SF, whiteSpace: 'nowrap'}}>
      <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 6, color: '#c3cad5'}}>{t < 55.95 ? 'NASCEU COM' : 'PREPARADO'}</div>
      <div style={{fontWeight: 700, fontSize: 230, lineHeight: 1.12, letterSpacing: -9, color: p > 0 ? LAR : '#fff', fontVariantNumeric: 'tabular-nums'}}>{p > 0 ? '+1.000' : n.toLocaleString('pt-BR')}<span style={{fontWeight: 500, fontSize: 84, letterSpacing: 0, color: '#c3cad5', marginLeft: 26}}>cv</span></div>
      <div style={{fontWeight: 500, fontSize: 22, color: CINZA, marginTop: 14, opacity: p}}>segundo preparadores</div>
    </div>
  );
};
const Lenda: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), s = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(s, dur), fontFamily: SF}}>
      <Img src={staticFile('longogol/fotos/gol-gl-1992-ok.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 60%', filter: 'brightness(.62)', transform: `scale(${1.04 + 0.015 * s})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 45%, rgba(0,0,0,.85))'}} />
      <div style={{position: 'absolute', left: 130, bottom: 110, opacity: io(s, 0.25, 0.6), fontWeight: 700, fontSize: 170, letterSpacing: -6, color: '#fff'}}>A batedeira</div>
      <div style={{position: 'absolute', right: 80, bottom: 44, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>Foto: RL GNZLZ (CC BY-SA 2.0), Wikimedia Commons</div>
    </AbsoluteFill>
  );
};

export const Bloco8: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = INI + useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), cs = useCarrosAP(), VOZ = staticFile('longogol/voz/voz-07-09.mp3');
  const pisca = (x: number, d = 0.22) => 1 - Math.min(1, Math.abs(t - x) / d);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {cs && t < LENDA && <>
        <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}} onCreated={({gl}) => {gl.localClippingEnabled = true;}}>
          <Estudio /><Cena t={t} gol={cs[2]} />
          <EffectComposer multisampling={8}><Bloom intensity={0.4} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
        </ThreeCanvas>
        {ROTULOS.map((r) => <Rotulo key={r.em} r={r} t={t} />)}<Aguenta t={t} /><Mais t={t} /><Cavalos t={t} />
        <AbsoluteFill style={{background: '#000', opacity: Math.max(io(t, INI, INI + 0.4, 1, 0), pisca(CORTE), pisca(VOLTA), pisca(RONCO, 0.12))}} />
      </>}
      <Sequence from={s(LENDA - INI)}><Lenda dur={FIM - LENDA} /></Sequence>
      <Sequence durationInFrames={s(RONCO - INI)}><Audio src={VOZ} startFrom={s(INI)} /></Sequence>
      <Sequence from={s(LENDA - INI)}><Audio src={VOZ} startFrom={s(RONCO)} volume={(f) => interpolate(f / fps, [1.68, 1.8], [1, 0], lim)} /></Sequence>
      <Sequence from={s(RONCO - 0.1 - INI)} durationInFrames={s(PULO + 0.2)}><Audio src={staticFile('ap/sons/ap-aceleradas-4.wav')} startFrom={s(1.5)} volume={(f) => interpolate(f / fps, [0, 0.4, PULO - 1.8, PULO - 0.7, PULO + 0.1], [0, 0.3, 0.3, 0.1, 0], lim)} /></Sequence>
    </AbsoluteFill>
  );
};
