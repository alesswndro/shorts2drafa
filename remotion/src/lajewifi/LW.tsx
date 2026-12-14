import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/lajewifi/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2, stickerFx} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Placa, Luz, Arbusto, Nuvem} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Cidade, Bolha, Stamp, Flash, blinkAt, Barba} from '../cinco/Cinco';
import {C as C0, Fone, Bobes, POSE_FONE} from '../tochegando/TC';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const LW_DURATION = sec(align.duration + 0.85);

export const DROP = sec(W[61].end + 0.15);
const RUN0 = cut(73);
const END0 = t(81) - 2;
const S = {
  rua: [0, cut(8)], lajeWide: [cut(8), cut(13)], crente: [cut(13), cut(19)], vo: [cut(19), cut(24)], cleiton: [cut(24), cut(34)],
  bermuda: [cut(34), cut(37)], pergunta: [cut(37), cut(44)], jorge: [cut(44), t(51) - 2], senha: [t(51) - 2, cut(54)],
  cabo: [cut(54), DROP], queda: [DROP, cut(62)], neide: [cut(62), cut(70)], jorge2: [cut(70), RUN0], corrida: [RUN0, END0], fim: [END0, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'fim';

export const PLACA_JORGE = 'AVISO:\nINTERNET SÓ NA\nLAJE DO SEU JORGE';
const PLACA_NEIDE = 'AVISO:\nINTERNET SÓ NA\nLAJE DA DONA NEIDE';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 7, undefined, {1: Y}], [8, 12, undefined, {3: Y, 4: Y}],
  [13, 15, undefined, {1: Y}], [16, 18, undefined, {0: Y}], [19, 23, undefined, {0: Y}],
  [24, 28, undefined, {2: Y}], [29, 33, undefined, {4: Y}], [34, 36, undefined, {2: R}],
  [37, 38], [39, 43, undefined, {4: Y}],
  [44, 47, undefined, {0: Y, 1: Y}], [48, 51, 'A SENHA É "SEUJORGELINDO"', {3: Y}], [52, 53],
  [54, 57], [58, 61, undefined, {3: Y}],
  [62, 63, undefined, {0: R, 1: R}], [64, 69, undefined, {2: R}],
  [70, 72],
  [73, 74], [75, 80, undefined, {1: Y}], [81, 85, undefined, {3: Y, 4: Y}],
];
const shadowOf = (k: number) => {
  const i = CHUNKS[k][0];
  if (W[i].spk !== 'c') return P2.magenta;
  return i >= 62 && i <= 69 ? '#FF8A3D' : P2.cyan;
};
const Captions = makeCaptions2(W, CHUNKS, () => 1470, shadowOf);

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  jorge: {o: {skin: '#B97A50', top: {kind: 'regata', c: '#F4F4F4'}, bottom: {kind: 'bermuda', c: '#3A7D44', shoes: '#2B9FE6'}}, h: {style: 'raspado', c: '#55555E'}},
  cleiton: {o: {skin: '#8A5634', top: {kind: 'social', c: '#BFD9F2', tie: '#26324A'}, bottom: {kind: 'bermuda', c: '#FF8A3D', shoes: '#E5484D'}}, h: {style: 'topete', c: '#1A1414'}},
};

// ---------- objetos ----------
const Roteador: React.FC<{p: V3; on: boolean; f: number; c?: string; h?: number}> = ({p, on, f, c = '#F4F4F4', h = 2.0}) => (
  <group position={p}>
    <B p={[0, h / 2, 0]} s={[0.1, h, 0.1]} c="#8A8F98" round={0.03} metal={0.5} />
    <B p={[0, h + 0.1, 0.05]} s={[0.7, 0.18, 0.45]} c={c} round={0.06} />
    {[-0.25, 0, 0.25].map((x, i) => <B key={x} p={[x, h + 0.45, -0.1]} r={[0, 0, (i - 1) * 0.25]} s={[0.05, 0.55, 0.05]} c="#2A2A30" round={0.02} />)}
    {[-0.2, -0.07, 0.06, 0.19].map((x, i) => {
      const lit = on ? (Math.floor(f / 3 + i * 2) % 4 !== 0) : Math.floor(f / 6) % 2 === 0;
      const col = on ? '#3DFF6B' : '#FF3030';
      return <B key={x} p={[x, h + 0.1, 0.285]} s={[0.06, 0.04, 0.02]} c={lit ? col : '#333'} emissive={lit ? col : '#000'} ei={lit ? 2.2 : 0} round={0.01} shadow={false} />;
    })}
  </group>
);
const Cabo: React.FC<{pts: V3[]}> = ({pts}) => {
  const key = pts.map((q) => q.map((v) => v.toFixed(2)).join(',')).join('|');
  const geo = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 64, 0.035, 8, false), [key]);
  return <mesh geometry={geo} castShadow><meshStandardMaterial color="#1E1E24" roughness={0.6} /></mesh>;
};
/** cadeira de praia listrada (frente = +z) */
export const CadeiraPraia: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <B key={x} p={[x, 0.46, 0.05]} s={[0.2, 0.06, 0.85]} c={i % 2 ? '#FFFFFF' : '#2EC4E6'} round={0.02} />)}
    <group position={[0, 0.46, -0.38]} rotation={[-0.38, 0, 0]}>
      {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <B key={x} p={[x, 0.55, 0]} s={[0.2, 1.1, 0.06]} c={i % 2 ? '#FFFFFF' : '#2EC4E6'} round={0.02} />)}
    </group>
    {[[-0.52, 0.45], [0.52, 0.45], [-0.52, -0.35], [0.52, -0.35]].map(([x, z], i) => <B key={i} p={[x, 0.22, z]} s={[0.05, 0.46, 0.05]} c="#C9CED6" metal={0.6} round={0.01} />)}
  </group>
);
export const CadeiraPlastico: React.FC<{p: V3; r?: number}> = ({p, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 0.58, 0]} s={[0.85, 0.08, 0.8]} c="#F4F4F4" round={0.04} rough={0.4} />
    <B p={[0, 1.05, -0.38]} s={[0.85, 0.85, 0.07]} c="#F4F4F4" round={0.06} rough={0.4} />
    {[[-0.36, 0.33], [0.36, 0.33], [-0.36, -0.33], [0.36, -0.33]].map(([x, z], i) => <B key={i} p={[x, 0.28, z]} s={[0.08, 0.58, 0.08]} c="#F4F4F4" round={0.03} />)}
  </group>
);
export const Engradados: React.FC<{p: V3; r: number}> = ({p, r}) => (
  <group position={p} rotation={[0, r, 0]}>
    {[0, 1, 2].map((i) => <B key={i} p={[0, 0.26 + i * 0.5, 0]} s={[0.85, 0.48, 0.62]} c={i % 2 ? '#2E8BE6' : '#D63A3A'} round={0.04} rough={0.6} />)}
    <B p={[0, 1.53, 0]} s={[0.72, 0.04, 0.5]} c="#3A3A44" round={0.02} metal={0.3} />
    <group position={[0, 1.55, 0.23]} rotation={[0.25, 0, 0]}>
      <B p={[0, 0.25, 0.02]} s={[0.72, 0.5, 0.03]} c="#3A3A44" round={0.02} metal={0.3} />
      <B p={[0, 0.25, -0.005]} s={[0.64, 0.42, 0.01]} c="#BFE6FF" emissive="#7FC8FF" ei={0.6} round={0.005} shadow={false} />
    </group>
  </group>
);
export const Tablet: React.FC = () => <B p={[0, 1.95, 1.0]} r={[-0.2, 0, 0]} s={[0.85, 0.6, 0.05]} c="#2A2A30" round={0.04} />;
const Biblia: React.FC = () => <B p={[0.55, 1.25, 0.3]} s={[0.28, 0.38, 0.12]} c="#1A1A22" round={0.02} />;
export const Maquininha: React.FC = () => <group position={[-0.5, 2.0, 1.12]} rotation={[-0.25, 0, 0]}>
  <B p={[0, 0, 0]} s={[0.3, 0.5, 0.1]} c="#2A2A30" round={0.03} />
  <B p={[0, 0.1, 0.055]} s={[0.22, 0.16, 0.01]} c="#7CFFB0" emissive="#3DFF8A" ei={0.5} round={0.005} shadow={false} />
</group>;
const FoneAlto: React.FC = () => <B p={[-0.5, 3.1, 0.3]} s={[0.26, 0.46, 0.05]} c="#1A1A22" round={0.03} />;
const Plug: React.FC = () => <B p={[-0.5, 2.9, 0.6]} s={[0.14, 0.22, 0.14]} c="#2A2A30" round={0.03} />;

/** a laje do Seu Jorge (y=0) e a da Dona Neide ao lado (x>4.3, y=0.4) */
export const Lajes: React.FC<{f: number; on: boolean; neideHand: V3 | null}> = ({f, on, neideHand}) => (
  <group>
    <fog attach="fog" args={['#D6EEFF', 22, 70]} />
    {/* Jorge */}
    <B p={[-1, -0.1, -0.5]} s={[10.6, 0.2, 9.6]} c="#B8B2A6" round={0.03} rough={0.95} />
    {[[-3.5, 1.5, 1.4], [1.8, -3.2, 1.0], [-0.5, 2.6, 0.8]].map(([x, z, s], i) => <B key={i} p={[x, 0.005, z]} s={[s, 0.01, s * 0.7]} c="#A39C90" round={0.005} shadow={false} />)}
    <B p={[-1, -3.2, -0.5]} s={[10.4, 6, 9.4]} c="#C8643E" round={0.02} rough={0.95} />
    {Array.from({length: 11}, (_, i) => <B key={i} p={[-1, -0.5 - i * 0.5, 4.21]} s={[10.4, 0.04, 0.02]} c="#E8D9C8" round={0.005} shadow={false} />)}
    <B p={[-1, 0.5, -5.2]} s={[10.6, 1.0, 0.2]} c="#C8643E" round={0.02} rough={0.95} />
    {Array.from({length: 3}, (_, i) => <B key={i} p={[-1, 0.25 + i * 0.3, -5.09]} s={[10.6, 0.03, 0.02]} c="#E8D9C8" round={0.005} shadow={false} />)}
    <B p={[-6.2, 0.5, -0.5]} s={[0.2, 1.0, 9.6]} c="#C8643E" round={0.02} rough={0.95} />
    <B p={[4.3, 0.75, -0.5]} s={[0.25, 1.5, 9.6]} c="#D9D0C0" round={0.02} rough={0.9} />
    {/* caixa d'água */}
    <group position={[-4.7, 0, -3.8]}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow><cylinderGeometry args={[0.95, 0.8, 1.5, 32]} /><meshStandardMaterial color="#2E7FD6" roughness={0.45} /></mesh>
      <mesh position={[0, 1.55, 0]} castShadow><cylinderGeometry args={[1.0, 1.0, 0.12, 32]} /><meshStandardMaterial color="#2569B5" roughness={0.45} /></mesh>
    </group>
    {/* varal */}
    {[-5.6, -1.4].map((x) => <B key={x} p={[x, 1.3, -4.7]} s={[0.08, 2.6, 0.08]} c="#8A8F98" metal={0.4} round={0.02} />)}
    <B p={[-3.5, 2.55, -4.7]} s={[4.2, 0.02, 0.02]} c="#E8E8E8" round={0.005} shadow={false} />
    {[['#FF6FA3', -4.9, 0.7], ['#FFD23F', -4.1, 0.9], ['#3DBF6B', -3.2, 0.6], ['#FFFFFF', -2.5, 0.8], ['#2EC4E6', -1.9, 0.55]].map(([c, x, h], i) =>
      <B key={i} p={[x as number, 2.55 - (h as number) / 2, -4.7]} r={[0, 0, Math.sin(f / 18 + i) * 0.04]} s={[0.55, h as number, 0.03]} c={c as string} round={0.01} rough={0.95} />)}
    <Placa p={[-1.6, 1.95, -5.05]} w={3.4} h={1.15} text={'WI-FI DO JORGE\nR$ 10 A HORA'} bg="#FFD23F" fg="#17131F" frame="#3A3340" />
    <Roteador p={[3.6, 0, -4.6]} on={on} f={f} />
    {/* Neide */}
    <B p={[8.4, 0.3, -0.5]} s={[8, 0.2, 9.6]} c="#D9CFC6" round={0.03} rough={0.9} />
    <B p={[8.4, -2.9, -0.5]} s={[7.8, 6.2, 9.4]} c="#F6C6D8" round={0.02} rough={0.9} />
    <B p={[8.4, 0.9, -5.2]} s={[8, 1.0, 0.2]} c="#F6C6D8" round={0.02} rough={0.9} />
    <Placa p={[9.3, 2.2, -5.05]} w={3.4} h={1.1} text={'WI-FI DA NEIDE\nPROPRIEDADE PARTICULAR'} bg="#FF6FA3" fg="#FFFFFF" frame="#FFFFFF" />
    <Roteador p={[7.0, 0.4, -4.5]} on f={f} c="#FFC2D6" h={1.7} />
    {[10.6, 11.4].map((x, i) => <Arbusto key={x} p={[x, 0.4, -4.4]} s={0.55} flor={i ? '#FFD23F' : '#FF6FA3'} />)}
    {/* cabo roubado */}
    {neideHand ? <>
      <Cabo pts={[[3.6, 2.12, -4.55], [3.75, 1.5, -4.4], [3.95, 0.3, -4.2], [3.4, 0.04, -3.6], [2.9, 0.04, -3.4]]} />
      <Cabo pts={[[7.0, 2.12, -4.45], [6.2, 2.2, -4.2], [5.4, 2.8, -3.9], neideHand]} />
    </> : <Cabo pts={[[7.0, 2.12, -4.45], [6.1, 1.85, -4.6], [4.6, 1.6, -4.7], [4.3, 1.58, -4.7], [3.95, 1.85, -4.65], [3.6, 2.12, -4.55]]} />}
    <B p={[4.3, 1.52, -4.7]} s={[0.4, 0.06, 0.3]} c="#9A9AA6" round={0.02} />
    {/* vizinhança ao fundo */}
    {[[-14, -14, 1.5, '#F7B7A3'], [-7, -16, 0.5, '#A8D8EA'], [0, -15, 1.2, '#FFE29A'], [7, -17, 2.2, '#D7C0F0'], [14, -14, 0.8, '#B8E0B0'], [21, -16, 1.8, '#FFC2D6'],
      [-20, -6, 2.5, '#FFE29A'], [19, -4, 2, '#A8D8EA'], [-12, 6, 1.5, '#D7C0F0'], [16, 7, 1.2, '#F7B7A3']].map(([x, z, h, c], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <B p={[0, (h as number) / 2 - 3, 0]} s={[6, (h as number) + 6, 6]} c={c as string} round={0.04} rough={0.95} />
        <B p={[0, (h as number) - 2.95, 0]} s={[6.1, 0.1, 6.1]} c="#B8B2A6" round={0.02} />
        {i % 2 === 0 && <mesh position={[1.5, (h as number) - 2.3, -1.5]}><cylinderGeometry args={[0.7, 0.6, 1.2, 20]} /><meshStandardMaterial color="#2E7FD6" roughness={0.5} /></mesh>}
      </group>
    ))}
    {[[-40, -55, 26], [-8, -60, 34], [25, -56, 28], [55, -60, 30]].map(([x, z, w], i) => <B key={i} p={[x, 2, z]} s={[w, 10 + i * 2, 14]} c={i % 2 ? '#8CCB6E' : '#7DBB5C'} round={5} shadow={false} rough={1} />)}
    {[[-20, 17, -35], [6, 20, -42], [26, 15, -32]].map((q, i) => <Nuvem key={i} p={q as V3} s={1.6 + (i % 3) * 0.4} />)}
  </group>
);

// ---------- overlays ----------
const Senha: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const txt = 'SeuJorgeLindo';
  const n = Math.min(txt.length, Math.floor((f - at) / 2.6));
  const s = interpolate(f, [at, at + 7], [0.6, 1], {extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 540, top: 1090, transform: `translateX(-50%) scale(${s}) rotate(-3deg)`, filter: stickerFx(6), fontFamily: F2}}>
    <div style={{background: '#fff', border: `9px solid ${P2.ink}`, borderRadius: 30, padding: '18px 34px', width: 760}}>
      <div style={{fontSize: 52, color: '#8A8F98'}}>SENHA DO WI-FI</div>
      <div style={{fontSize: 96, color: P2.ink, borderBottom: `6px solid ${P2.magenta}`, minHeight: 104, fontFamily: 'Arial Rounded MT Bold, Arial, sans-serif', fontWeight: 800}}>
        {txt.slice(0, n)}<span style={{opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>
      </div>
    </div>
  </div>;
};
const SemSinal: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const jit = (f % 4 < 2 ? 1 : -1) * 6;
  return <>
    <AbsoluteFill style={{background: `rgba(20,10,30,${0.25 + (f % 5 === 0 ? 0.1 : 0)})`}} />
    <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', transform: `translateX(${jit}px)`}}>
      <svg width={300} height={240} viewBox="0 0 100 80" style={{filter: stickerFx(6)}}>
        {[36, 24, 12].map((r, i) => <path key={r} d={`M ${50 - r} ${66 - r * 0.6} A ${r} ${r} 0 0 1 ${50 + r} ${66 - r * 0.6}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={i === 2 ? 1 : 0.5} />)}
        <circle cx={50} cy={68} r={6} fill="#fff" />
        <path d="M 22 10 L 78 70 M 78 10 L 22 70" stroke="#FF3030" strokeWidth={10} strokeLinecap="round" />
      </svg>
    </div>
    <Big2 at={at} top={760} size={170} color="#FF4A4A" shadow={P2.ink} r={-4}>SEM SINAL</Big2>
  </>;
};

// ---------- composição ----------
const hop = (x: number) => Math.max(0, 1 - ((x - 4.3) / 0.75) ** 2) * 1.5;
type Runner = {id: string; x0: number; z: number; x1: number; delay: number};
const RUNNERS: Runner[] = [
  {id: 'fiel1', x0: -3.2, z: -0.5, x1: 6.2, delay: 0}, {id: 'v1', x0: -2.2, z: -3.7, x1: 8.4, delay: 0},
  {id: 'cleiton', x0: 2.6, z: 0.4, x1: 9.0, delay: 2}, {id: 'eu', x0: -1.2, z: -0.6, x1: 7.0, delay: 6}, {id: 'vo', x0: -3.4, z: 1.9, x1: 5.6, delay: 12},
];

export const LajeWifi: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const flap = Math.floor(f / 3) % 2 === 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua' || sc === 'fim') {
      const keys = sc === 'rua'
        ? [cc(0, [-2, 1.5, -4], 22, 34, 26, 50), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 9), cc(S.rua[1], [-3.2, 3.3, -3.5], 8, 6, 6.5)]
        : [cc(END0, [-3.2, 3.3, -3.5], 8, 6, 6.0), cc(t(84), [-3.2, 3.25, -3.5], 12, 10, 9), cc(LW_DURATION, [-2, 1.5, -4], 22, 34, 26, 50)];
      scene = <>
        <Luz />
        <group scale={K}><Cidade placa={sc === 'rua' ? PLACA_JORGE : PLACA_NEIDE} /></group>
        <Cam f={f} keys={keys} />
      </>;
    } else {
      const dropped = f >= DROP;
      const neideUp = f >= cut(62) - 5;
      const yN = interpolate(f, [cut(62) - 5, cut(62) + 2], [-1.8, 0.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const NX = 5.3, NZ = -3.4;
      const neideHand: V3 | null = neideUp ? [NX - 0.6, yN + 2.9, NZ - 0.5] : null;
      const frozen = dropped && f < cut(62) + 4;
      const shock = dropped ? 'choque' : null;
      const lookN = f >= cut(62) ? {lookX: 0.7} : {};
      const euHere = f >= S.pergunta[0];
      const run = sc === 'corrida';
      const runP = (r: Runner) => {
        const tt = Math.max(0, (f - RUN0 - r.delay) / FPS);
        const x = Math.min(r.x1, r.x0 + tt * 3.8);
        return {p: [x, (x > 4.3 ? 0.4 : 0) + hop(x), r.z] as V3, moving: x < r.x1 && tt > 0};
      };
      const person = (id: string, pStill: V3, rStill: number, el: (moving: boolean) => React.ReactNode) => {
        if (!run) return <group key={id} position={pStill} rotation={[0, rStill, 0]}>{el(false)}</group>;
        const rr = RUNNERS.find((q) => q.id === id)!;
        const {p, moving} = runP(rr);
        return <group key={id} position={p} rotation={[0, moving ? Math.PI / 2 : rStill, 0]}>{el(moving)}</group>;
      };
      const wk = (m: boolean, extra = {}) => ({...extra, ...(m ? {walk: 1} : {})});

      let keys: CK[] = [];
      switch (sc) {
        case 'lajeWide': keys = [ck(S.lajeWide[0], [0, 1.0, -1.2], 6, 26, 10.5, 40), ck(S.lajeWide[1], [0.4, 1.2, -1.6], 3, 20, 7.6, 38)]; break;
        case 'crente': keys = [ck(S.crente[0], [-3.2, 1.95, -0.5], 28, 4, 3.0, 32), ck(S.crente[1], [-3.2, 2.0, -0.5], 22, 3, 2.6, 32)]; break;
        case 'vo': keys = [ck(S.vo[0], [-3.4, 1.85, 1.9], 22, 4, 2.4, 32), ck(S.vo[1], [-3.4, 1.88, 1.9], 16, 3, 2.0, 32)]; break;
        case 'cleiton': keys = [ck(S.cleiton[0], [2.6, 2.0, 0.4], -4, 4, 2.9, 32), ck(S.cleiton[1], [2.6, 2.1, 0.4], -10, 3, 2.3, 32)]; break;
        case 'bermuda': keys = [ck(S.bermuda[0], [2.6, 2.1, 0.4], -10, 3, 2.3, 32), ck(S.bermuda[0] + 9, [2.6, 0.95, 0.4], -8, -2, 3.2, 32), ck(S.bermuda[1], [2.6, 0.92, 0.4], -6, -2, 3.0, 32)]; break;
        case 'pergunta': keys = [ck(S.pergunta[0], [-0.8, 2.0, -0.9], 140, 6, 2.9, 34), ck(S.pergunta[1], [-0.9, 2.05, -0.8], 134, 5, 2.5, 34)]; break;
        case 'jorge': keys = [ck(S.jorge[0], [0.8, 1.85, -2.2], 2, 3, 2.2, 32), ck(S.jorge[1], [0.8, 1.87, -2.2], -2, 3, 1.8, 32)]; break;
        case 'senha': keys = [ck(S.senha[0], [-1.2, 2.3, -0.6], 124, 3, 2.1, 32), ck(S.senha[1], [-1.2, 2.32, -0.6], 132, 3, 1.8, 32)]; break;
        case 'cabo': keys = [ck(S.cabo[0], [3.6, 2.2, -4.55], -6, 8, 2.2, 34), ck(S.cabo[0] + 30, [4.4, 1.9, -4.6], -4, 10, 2.8, 34), ck(S.cabo[1], [7.2, 2.3, -4.5], -12, 6, 2.6, 34)]; break;
        case 'queda': keys = [ck(S.queda[0], [0.8, 1.0, -1.2], 4, 26, 10.5, 40), ck(S.queda[1], [1.2, 1.1, -1.4], 2, 24, 9.6, 40)]; break;
        case 'neide': keys = f < t(66) - 2
          ? [ck(S.neide[0], [NX, 2.85, NZ], -68, 4, 2.6, 32), ck(t(66) - 2, [NX, 2.85, NZ], -74, 3, 2.1, 32)]
          : [ck(t(66) - 2, [0.6, 1.5, -1.2], 72, 14, 6.6, 38), ck(S.neide[1], [0.6, 1.5, -1.2], 78, 13, 6.0, 38)]; break;
        case 'jorge2': keys = [ck(S.jorge2[0], [0.8, 1.85, -2.2], -6, 3, 2.0, 32), ck(S.jorge2[1], [0.8, 1.87, -2.2], -2, 3, 1.75, 32)]; break;
        case 'corrida': keys = [ck(RUN0, [2.8, 1.2, -1.2], 0, 24, 11.5, 42), ck(END0, [4.5, 1.3, -1.5], 0, 20, 10.5, 42)]; break;
      }
      const shake = sc === 'neide' && f < t(66) - 2 ? 0.02 : sc === 'queda' ? 0.012 : 0;

      scene = <>
        <Luz sun={[10, 16, 12]} />
        <Lajes f={f} on={!dropped} neideHand={neideHand} />
        {/* Seu Jorge na cadeira de praia */}
        <CadeiraPraia p={[0.8, 0, -2.2]} />
        <P base={base} ch={C.jorge} p={[0.8, -0.63, -2.2]} expr={dropped ? (run ? 'triste' : f >= cut(70) ? 'nervoso' : 'choque') : f >= t(44) - 2 && f < S.senha[0] ? 'desconfiado' : 'confiante'} oculos={!dropped}
          face={f >= cut(62) ? {sweat: 1, ...(sc === 'neide' ? lookN : {})} : {}} talk={talking('c', 44, 53) || talking('c', 70, 72)} blink={blinkAt(f, 2)}
          pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], ...(f >= cut(70) ? {armL: [-1.0, 0, -0.35], armR: [-1.0, 0, 0.35]} : {...POSE_FONE, armL: [-0.4, 0, 0.1]})}}>
          {f < cut(70) && <Maquininha />}<group position={[0, 0, 0]}><Barba len={0.32} c="#D8D8DE" /></group>
        </P>
        {/* crente na live */}
        {person('fiel1', [-3.2, 0, -0.5], 0.5, (m) => <P base={base} ch={C.fiel1} p={[0, 0, 0]} expr={m ? 'susto' : shock ?? 'feliz'} face={frozen ? {} : sc === 'neide' ? lookN : {}}
          talk={!dropped && (sc === 'crente' ? flap : Math.floor(f / 5) % 3 === 0)} blink={!frozen && blinkAt(f, 3)} pose={wk(m, {...POSE_FONE, armL: [-0.9, 0, -0.1]})}><Fone /><Biblia /></P>)}
        {/* vó no tablet */}
        {!run && <CadeiraPlastico p={[-3.4, 0, 1.9]} r={0.35} />}
        {person('vo', [-3.4, -0.52, 1.9], 0.35, (m) => <P base={base} ch={C.vo} p={[0, m ? 0.52 : 0, 0]} expr={m ? 'grito' : shock ?? 'feliz'} face={sc === 'neide' ? lookN : {}}
          talk={!dropped && sc === 'vo' && flap} blink={!frozen && blinkAt(f, 5)}
          pose={wk(m, {armL: [-1.25, 0, -0.25], armR: [-1.25, 0, 0.25], ...(m ? {} : {legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12]})})}><Tablet /></P>)}
        {/* Cleiton na reunião */}
        {!run && <Engradados p={[1.75, 0, 0.75]} r={-1.18} />}
        {person('cleiton', [2.6, 0, 0.4], -0.5, (m) => <P base={base} ch={C.cleiton} p={[0, 0, 0]} expr={m ? 'susto' : shock ?? (sc === 'bermuda' ? 'sorrisao' : 'confiante')} face={sc === 'neide' ? lookN : {}}
          talk={!dropped && (sc === 'cleiton' ? flap : false)} blink={!frozen && blinkAt(f, 6)}
          pose={wk(m, m ? {} : {armL: [-0.9 + (dropped ? 0 : Math.sin(f / 6) * 0.25), 0, -0.2], armR: [-0.9 - (dropped ? 0 : Math.sin(f / 7) * 0.2), 0, 0.2]})} />)}
        {/* procurando sinal */}
        {person('v1', [-2.2, 0, -3.7], 0.2, (m) => <P base={base} ch={C.v1} p={[0, 0, 0]} expr={m ? 'feliz' : shock ?? 'preocupado'} face={sc === 'neide' ? lookN : {}} blink={!frozen && blinkAt(f, 4)}
          pose={wk(m, m ? {armR: [-2.9, 0, 0.2]} : {armR: [-2.9, 0, 0.2], head: [-0.3, 0, 0]})}><FoneAlto /></P>)}
        {/* eu */}
        {euHere && person('eu', [-1.2, 0, -0.6], 2.24, (m) => <P base={base} ch={C.eu} p={[0, 0, 0]} expr={m ? 'sorrisao' : sc === 'senha' ? 'desconfiado' : shock ?? 'normal'}
          face={sc === 'neide' ? lookN : {}} talk={talking('n', 37, 43)} blink={!frozen && blinkAt(f, 9)} pose={wk(m, POSE_FONE)}><Fone /></P>)}
        {/* Dona Neide */}
        {neideUp && <P base={base} ch={C.neide} p={[NX, yN, NZ]} r={-Math.PI / 2} expr="bravo" talk={talking('c', 62, 69)} blink={false}
          pose={{armR: [-2.6, 0, 0.3], armL: [-0.3, 0, -0.5]}}><Bobes /><Plug /></P>}
        <Cam f={f} keys={keys} shake={shake} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('lajewifi/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}

      <Stamp at={S.crente[0] + 3} until={S.crente[1]} x={540} y={1180} text="● AO VIVO" color="#E5484D" size={96} r={-6} />
      <Bolha at={S.vo[0] + 4} until={S.vo[1]} x={110} y={360} text={'ALÔ?\nTÁ ME VENDO?'} />
      <Bolha at={S.cleiton[0] + 6} until={S.cleiton[1]} x={380} y={360} tail="r" r={4} text={'SIM, CHEFE,\nTÔ NO ESCRITÓRIO'} />
      <Stamp at={t(36) - 1} until={S.bermuda[1]} x={540} y={320} text="FORA DA CÂMERA" color="#E5484D" size={100} />
      <Stamp at={t(47)} until={S.jorge[1]} x={540} y={1250} text="R$ 10/HORA" color="#2E9E5B" size={120} />
      <Senha at={S.senha[0] + 2} until={S.senha[1]} />
      <SemSinal at={DROP} until={cut(62) - 2} />
      <Stamp at={sec(W[72].end) - 2} until={RUN0} x={540} y={300} text="FECHADO" color="#E5484D" size={150} />
      <Flash at={DROP} f={f} />
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
