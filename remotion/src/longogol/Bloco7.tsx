// Bloco 7 do vídeo longo: líder em 1987, GTI no Salão, carburador contra injeção. Tempos de voz-07-09.mp3 (o bloco começa em 0).
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {MotorAP, PADRAO} from '../ap/motor';
import {LinhaDoTempo} from './Motion';
import {Janela, Trecho} from './Reportagem';
import {Carburador, Injecao, PONTO} from './mistura';
import {MotorAr} from './motorAr';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', AZUL = '#7FB2FF', GTI = 'longogol/arquivo/6-gti.mp4';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

const SALAO = 8.05, CARB = 17.8, INJ = 23.35, DOIS = 31.95, FIM = 36.45; // a voz acaba em 35,74; a cena segura mais um pouco antes do tópico
export const BLOCO7_DUR = FIM;
// a injeção trabalha devagar pra dar pra ver, e dispara em "várias vezes por segundo"
const ciclo = (t: number) => {const r = (x: number) => interpolate(x, [30.2, 30.9], [0.9, 2.6], lim); let v = 0.1; for (let x = INJ; x < t; x += 1 / 60) v += r(x) / 60; return v;};

const kc = [CARB, 19.4, 21.5, INJ], ki = [INJ, 24.6, 25.9, 26.3, 27.3, 28.0, 29.0, 30.4, DOIS];
const C1 = {az: K(kc, [0.42, 0.2, -0.05, -0.12]), el: K(kc, [0.24, 0.12, 0.08, 0.06]), d: K(kc, [6.6, 5.9, 4.9, 5.2]), x: K(kc, [0.1, 0, 0.3, 0.55]), y: K(kc, [0.1, 0.1, 0, 0])};
const C2 = {az: K(ki, [-0.32, -0.3, -0.26, -0.18, -0.12, -0.02, 0.02, 0.08, 0.12]), el: K(ki, [0.16, 0.14, 0.12, 0.1, 0.1, 0.1, 0.1, 0.12, 0.12]), d: K(ki, [7, 5.3, 5.1, 5.3, 5.5, 4.9, 4.6, 6.8, 7]), x: K(ki, [0, -0.95, -0.9, -0.4, -0.1, 1.2, 1.35, 0.1, 0.1]), y: K(ki, [-0.15, 0.2, 0.2, -0.05, 0, 0.42, 0.42, -0.2, -0.2])};
const cam = (t: number) => {
  if (t >= DOIS) {const u = t - DOIS, alvo = V(0, 0.09, 0), a = 0.04 * u - 0.08, d = 2.95 - 0.06 * u; return {alvo, pos: V(Math.sin(a) * d, 0.72, Math.cos(a) * d)};}
  const c = t < INJ ? C1 : C2, alvo = V(c.x(t), c.y(t), 0), az = c.az(t), el = c.el(t), d = c.d(t); return {alvo, pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d))};
};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = 28; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const naTela = (p: THREE.Vector3, t: number) => {const k = new THREE.PerspectiveCamera(28, 16 / 9, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * 1920, (-v.y * 0.5 + 0.5) * 1080];};

const Cena: React.FC<{t: number}> = ({t}) => {
  const {scene, camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); const dois = t >= DOIS;
  scene.environmentRotation.set(0, 0.4 + 0.04 * t, 0); scene.environmentIntensity = dois ? 0.75 : 0.6; if (scene.fog) {(scene.fog as THREE.Fog).near = 14; (scene.fog as THREE.Fog).far = 30;}
  if (dois) return (
    <>
      <group position={[-0.62, 0.02, 0]} rotation={[0, 1.0, 0]}><MotorAr e={{ang: 3 * t, vidro: 0, capa: 0, ar: 0, quente: 0.3, vento: 0}} /></group>
      {/* AP visto pelo lado dos bicos */}
      <group position={[0.66, -0.06, 0]} rotation={[0, Math.PI - 0.62, 0]} scale={io(t, DOIS + 1.3, DOIS + 1.9, 0.9, 1)} visible={t > DOIS + 1.25}><MotorAP e={PADRAO(5 * t, {inj: 1})} /></group>
      <spotLight position={[0.5, 2.4, 2.4]} intensity={26} angle={0.75} penumbra={1} color="#fff3e6" distance={6} /><pointLight position={[-1.6, 0.6, 1.2]} intensity={4} color="#cfe0ff" distance={4} /><pointLight position={[0.7, 0.7, 1.3]} intensity={4.5 * io(t, DOIS + 1.3, DOIS + 1.9)} color="#ffe9d6" distance={4} /><pointLight position={[0, 0.9, -1.3]} intensity={4} color="#a8ccff" distance={4} />
    </>
  );
  return (
    <>
      {t < INJ ? <Carburador t={t} ar={io(t, CARB + 0.5, CARB + 1.3)} gas={io(t, 19.5, 20.1)} /> : <Injecao t={t} ciclo={ciclo(t)} ar={io(t, 23.7, 24.6)} sinal1={io(t, 25.6, 26)} sinal2={io(t, 27.0, 27.4)} gas={io(t, 27.7, 28)} />}
      <spotLight position={[2, 5, 6]} intensity={95} angle={0.6} penumbra={1} color="#fff3e6" distance={14} /><pointLight position={[-4, 1.5, 4]} intensity={22} color="#cfe0ff" distance={12} /><pointLight position={[3, 2.5, -3]} intensity={22} color="#a8ccff" distance={12} /><pointLight position={[0, -2.5, 3]} intensity={8} color="#dfeaff" distance={9} />
    </>
  );
};
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const dx = (p: THREE.Vector3) => p.clone().add(V(0.35, 0.1, 0));
const ROTULOS: Rot[] = [
  {em: 18.7, ate: 21.2, p: V(0.4, 0.95, -0.1), texto: 'AR', dx: 330, dy: -60}, {em: 19.5, ate: 21.2, p: V(-1.0, 0.1, 0), texto: 'COMBUSTÍVEL', dx: -30, dy: 210}, {em: 20.2, ate: 21.2, p: V(0.35, -0.55, 0), texto: 'MISTURA', dx: 380, dy: 60},
  {em: 24.7, ate: 26.0, p: dx(PONTO.sensor).add(V(-0.1, -0.35, 0)), texto: 'SENSOR DE AR', dx: -150, dy: 330}, {em: 26.4, ate: 27.4, p: dx(PONTO.central).add(V(-0.2, -0.2, 0)), texto: 'CENTRAL', dx: -120, dy: 110}, {em: 28.0, ate: 29.9, p: dx(PONTO.bico).add(V(0.17, -0.2, 0)), texto: 'BICO', dx: -400, dy: -50},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const a = interpolate(t, [r.em, r.em + 0.4], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.3], [1, 0], lim); if (a <= 0) return null;
  const [x, y] = naTela(r.p, t), k = Math.min(1, a * 1.4), x2 = x + r.dx, y2 = y + r.dy, dir = r.dx > 0;
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={1920} height={1080}><path d={`M${x} ${y} L${x + r.dx * k} ${y + r.dy * k}`} stroke={AZUL} strokeWidth={2.5} fill="none" /><circle cx={x} cy={y} r={6} fill={AZUL} /></svg>
      <div style={{position: 'absolute', top: y2 - 24, [dir ? 'left' : 'right']: dir ? x2 + 18 : 1920 - x2 + 18, whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: SF, fontWeight: 500, fontSize: 36, letterSpacing: 4, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};
const Grande: React.FC<{t: number; a: number; b: number; texto: string; sub?: string; cor?: string}> = ({t, a, b, texto, sub, cor = '#fff'}) => {
  const o = io(t, a, a + 0.3) * io(t, b - 0.3, b, 1, 0); return o <= 0 ? null : <div style={{position: 'absolute', left: 130, bottom: 110, opacity: o, fontFamily: SF}}><div style={{fontWeight: 700, fontSize: 100, letterSpacing: -3, color: cor}}>{texto}</div>{sub && <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 5, color: CINZA, marginTop: 4}}>{sub}</div>}</div>;
};
const Ano: React.FC<{t: number; em: number; x: number; ano: string; nota: string; cor: string}> = ({t, em, x, ano, nota, cor}) => <div style={{position: 'absolute', left: x - 350, width: 700, bottom: 90, textAlign: 'center', fontFamily: SF, opacity: io(t, em, em + 0.4)}}><div style={{fontWeight: 700, fontSize: 92, letterSpacing: -3, color: '#fff'}}>{ano}</div><div style={{fontWeight: 500, fontSize: 38, color: cor}}>{nota}</div></div>;

export const Bloco7: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), clip = (a: number, b: number, de: number) => <Sequence from={s(a)} durationInFrames={s(b) - s(a)}><Trecho src={staticFile(GTI)} de={de} dur={99} volume={0} corte={1.05} /></Sequence>;
  const corte = t < CARB ? 0 : Math.max(io(t, CARB, CARB + 0.4, 1, 0), t < INJ + 0.3 ? 1 - Math.min(1, Math.abs(t - INJ) / 0.25) : 0, 1 - Math.min(1, Math.abs(t - DOIS) / 0.25), io(t, FIM - 0.4, FIM - 0.03));
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {t >= CARB && <>
        <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Estudio /><Cena t={t} />
          <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
        </ThreeCanvas>
        {ROTULOS.map((r) => <Rotulo key={r.em} r={r} t={t} />)}
        <Grande t={t} a={18.4} b={21.4} texto="Carburador" /><Grande t={t} a={22.15} b={INJ} texto="No olho" cor={LAR} />
        <Grande t={t} a={23.6} b={25.7} texto="Injeção eletrônica" /><Grande t={t} a={30.4} b={DOIS} texto="Várias vezes por segundo" />
        <Ano t={t} em={DOIS + 0.2} x={520} ano="1980" nota="motor do Fusca" cor={CINZA} /><Ano t={t} em={DOIS + 1.5} x={1410} ano="1988" nota="injeção eletrônica" cor={LAR} />
        <AbsoluteFill style={{background: '#000', opacity: corte}} />
      </>}
      <Sequence durationInFrames={s(SALAO)}><LinhaDoTempo dur={SALAO} abre={4.5} cursor={[[0, 1985], [0.5, 1985], [1.9, 1987], [4.4, 1987]]} faixas={[{de: 1980, ate: 1986.95, texto: 'MOTOR A AR', cor: '#5b6472', y: 690}, {de: 1984, ate: 1987.9, texto: 'MOTOR A ÁGUA', cor: LAR, y: 744}]}
        marcos={[{ano: 1980, em: 0, titulo: 'Lançamento', texto: 'motor do Fusca'}, {ano: 1984, em: 0, titulo: 'Gol GT', texto: '1.8 a água'}, {ano: 1985, em: 0, titulo: 'Gol 1.6', texto: 'a água', baixo: true}, {ano: 1987, em: 1.8, titulo: 'Mais vendido', texto: 'do Brasil', cor: LAR}]} /></Sequence>
      <Sequence from={s(SALAO)} durationInFrames={s(CARB) - s(SALAO)}><Janela dur={CARB - SALAO} prop={4 / 3} fonte="Salão do Automóvel, 1988 · Vander Luiz">{clip(0, 2.65, 56.3)}{clip(2.65, 5.6, 43.9)}{clip(5.6, 8.75, 69.5)}{clip(8.75, 9.8, 53.6)}</Janela></Sequence>
      <Audio src={staticFile('longogol/voz/voz-07-09.mp3')} volume={(f) => interpolate(f / fps, [35.8, 35.92], [1, 0], lim)} />
    </AbsoluteFill>
  );
};
