import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/casaco/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa, Gelo} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Stamp, blinkAt} from '../cinco/Cinco';
import {C as C0} from '../tochegando/TC';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const CAS_DURATION = sec(align.duration + 0.8);
export const PLACA_CAS = 'AVISO:\nMÃE MANDOU LEVAR\nCASACO? LEVA.';

const S = {
  rua: [0, cut(13)], porta: [cut(13), cut(23)], sai: [cut(23), cut(26)], neve: [cut(26), cut(33)], volta: [cut(33), cut(49)],
  calor: [cut(49), cut(54)], tv: [cut(54), cut(70)], explico: [cut(70), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';
const NEVA = t(29), GELO = t(30);

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A', BL = '#7FD3FF';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 5, undefined, {2: Y}], [6, 10, undefined, {1: Y, 4: BL}], [11, 12, undefined, {1: BL}],
  [13, 17, undefined, {1: Y, 4: BL}],
  [18, 20], [21, 22, undefined, {0: R, 1: R}],
  [23, 25], [26, 28], [29, 29, undefined, {0: BL}], [30, 32, undefined, {2: Y}],
  [33, 37, undefined, {4: Y}],
  [38, 43, undefined, {2: Y}], [44, 48, undefined, {4: R}],
  [49, 50, undefined, {0: R, 1: R}], [51, 53, undefined, {2: Y}],
  [54, 56], [57, 60, undefined, {1: Y, 3: Y}],
  [61, 63], [64, 65, undefined, {0: BL, 1: BL}], [66, 69, undefined, {3: Y}],
  [70, 71], [72, 73, 'NESSA CIDADE—'],
];
const CAP_W = W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w));
const Captions = makeCaptions2(CAP_W, CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euR: {o: {skin: '#C68B5E', top: {kind: 'regata', c: '#FFD23F'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  euC: {o: {skin: '#C68B5E', top: {kind: 'jaqueta', c: '#7A3B2E', c2: '#F2E6D0'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
};

// ---------- props ----------
export const Casaco: React.FC = () => <group position={[-0.45, 2.0, 1.1]}>
  <B p={[0, 0, 0]} s={[0.7, 0.9, 0.25]} c="#7A3B2E" round={0.1} />
  <B p={[0, 0.38, 0.05]} s={[0.5, 0.18, 0.26]} c="#F2E6D0" round={0.06} />
</group>;
export const Ovo: React.FC = () => <group position={[0, 2.86, 0]}>
  <mesh scale={[1, 0.12, 1]}><sphereGeometry args={[0.32, 20, 10]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
  <mesh position={[0.03, 0.05, 0.02]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.12, 16, 10]} /><meshStandardMaterial color="#FFB000" roughness={0.3} /></mesh>
</group>;
/** nuvem pessoal + neve/chuva caindo só em volta de um ponto (unidades da cidade) */
export const NuvemPessoal: React.FC<{p: V3; f: number; from: number; kind: 'neve' | 'chuva'; dark?: boolean}> = ({p, f, from, kind, dark}) => {
  const k = Math.min(1, Math.max(0, (f - from) / 8));
  if (k <= 0) return null;
  const n = kind === 'neve' ? 70 : 90;
  const H = 2.4;
  return <group position={p}>
    <group scale={k}>
      {[[0, 0, 0, 0.55], [-0.45, -0.08, 0.1, 0.4], [0.45, -0.05, -0.05, 0.42], [0.15, 0.2, -0.1, 0.4]].map(([x, y, z, r], i) =>
        <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 14, 10]} /><meshStandardMaterial color={dark ? '#6E7480' : '#F4F6FA'} roughness={1} /></mesh>)}
    </group>
    {k >= 1 && Array.from({length: n}, (_, i) => {
      const sp = kind === 'neve' ? 0.035 + (i % 5) * 0.006 : 0.12;
      const ph = ((i * 0.6180339) % 1);
      const y = -(((f - from) * sp + ph * H) % H);
      const a = i * 2.39996, rr = 0.15 + ((i * 0.37) % 1) * 0.6;
      const x = Math.cos(a) * rr + (kind === 'neve' ? Math.sin((f + i * 7) / 9) * 0.06 : 0), z = Math.sin(a) * rr;
      return kind === 'neve'
        ? <mesh key={i} position={[x, y - 0.2, z]}><sphereGeometry args={[0.035, 6, 5]} /><meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} /></mesh>
        : <B key={i} p={[x, y - 0.2, z]} s={[0.015, 0.18, 0.015]} c="#7FB8FF" round={0.005} shadow={false} opacity={0.8} />;
    })}
  </group>;
};
export const Sol: React.FC<{p: V3; k: number; f: number}> = ({p, k, f}) => k <= 0 ? null : <group position={p} scale={k * (1 + Math.sin(f / 4) * 0.04)}>
  <mesh><sphereGeometry args={[0.5, 24, 16]} /><meshStandardMaterial color="#FFD23F" emissive="#FFB000" emissiveIntensity={2.2} /></mesh>
  {Array.from({length: 10}, (_, i) => <B key={i} p={[Math.cos(i * 0.628) * 0.8, Math.sin(i * 0.628) * 0.8, 0]} r={[0, 0, i * 0.628]} s={[0.3, 0.08, 0.05]} c="#FFB000" emissive="#FF8A00" ei={1.5} round={0.02} shadow={false} />)}
  <pointLight intensity={14} distance={6} color="#FF9A3D" />
</group>;
const Estudio: React.FC<{f: number; chuva: boolean}> = ({f, chuva}) => <group>
  <B p={[0, -0.05, 0]} s={[14, 0.1, 10]} c="#2A3550" round={0.02} />
  <B p={[0, 3.5, -3]} s={[14, 7, 0.2]} c="#1E4E8C" round={0.02} />
  {/* mapa */}
  <group position={[1.0, 2.6, -2.85]}>
    <B p={[0, 0, 0]} s={[4.6, 2.9, 0.06]} c="#5AB0E8" round={0.04} />
    <B p={[-0.4, -0.1, 0.05]} s={[2.8, 2.2, 0.04]} c="#7DBB5C" round={0.4} />
    <B p={[0.9, 0.5, 0.05]} s={[1.0, 0.8, 0.04]} c="#8CCB6E" round={0.3} />
    {[[-1.3, 0.6, '30°'], [0.1, 0.8, '31°'], [-0.9, -0.7, '29°']].map(([x, y, tx], i) => <Placa key={i} p={[x as number, y as number, 0.09]} w={0.6} h={0.36} text={`☀ ${tx}`} bg="#FFD23F" fg="#2B2733" frame="#2B2733" />)}
    <group position={[0.35, -0.35, 0.1]}>
      <Placa p={[0, -0.35, 0]} w={0.9} h={0.3} text="FILHO" bg="#FFFFFF" fg="#E5484D" frame="#E5484D" />
      <group position={[0, 0.22 + Math.sin(f / 6) * 0.03, 0.05]} scale={chuva ? 1.25 : 1}>
        {[[0, 0, 0.26], [-0.22, -0.05, 0.2], [0.22, -0.04, 0.2]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]}><sphereGeometry args={[r, 12, 8]} /><meshStandardMaterial color="#5E6470" /></mesh>)}
        {chuva && [-0.2, 0, 0.2].map((x) => <B key={x} p={[x, -0.32 - ((f / 3) % 1) * 0.15, 0]} s={[0.04, 0.18, 0.03]} c="#7FB8FF" round={0.01} shadow={false} />)}
      </group>
    </group>
  </group>
  <B p={[-3.6, 0.6, -1.2]} s={[1.8, 1.2, 1.0]} c="#E9E2CF" round={0.05} />
</group>;

// ---------- overlays ----------
const pop = (f: number, at: number) => Math.min(1, interpolate(f - at, [0, 5, 9], [0.2, 1.12, 1], {extrapolateRight: 'clamp'}));
const Termo: React.FC<{v: number; at: number}> = ({v, at}) => {
  const f = useCurrentFrame();
  const frio = v < 10;
  return <div style={{position: 'absolute', right: 60, top: 140, transform: `scale(${pop(f, at)}) rotate(4deg)`, transformOrigin: 'top right', background: frio ? '#DFF4FF' : '#FFF1D6', border: `10px solid ${P2.ink}`, borderRadius: 34, padding: '8px 34px', fontFamily: F2, textAlign: 'center', boxShadow: `10px 12px 0 ${frio ? '#2E6A8E' : '#E5484D'}`}}>
    <div style={{fontSize: 40, color: P2.ink}}>{frio ? '🥶' : '🔥'} AGORA</div>
    <div style={{fontSize: 130, lineHeight: 1, color: frio ? '#2E6A8E' : '#E5484D'}}>{Math.round(v)}°</div>
  </div>;
};
const TV: React.FC<{at: number; chuva: number}> = ({at, chuva}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: 50, top: 120, background: '#E5484D', color: '#fff', fontFamily: F2, fontSize: 48, padding: '8px 24px', borderRadius: 14, border: `6px solid ${P2.ink}`}}>● AO VIVO</div>
    <div style={{position: 'absolute', right: 50, top: 120, color: '#fff', fontFamily: F2, fontSize: 40, WebkitTextStroke: `6px ${P2.ink}`, paintOrder: 'stroke fill'}}>TV NESSA CIDADE</div>
    <div style={{position: 'absolute', left: 40, right: 40, top: 1180, transform: `translateX(${(1 - pop(f, at)) * -1100}px)`, background: '#fff', border: `8px solid ${P2.ink}`, borderRadius: 20, fontFamily: F2, overflow: 'hidden'}}>
      <div style={{background: '#1E4E8C', color: '#fff', fontSize: 44, padding: '6px 24px'}}>PREVISÃO DO TEMPO • COM: MÃE</div>
      <div style={{fontSize: 56, color: P2.ink, padding: '8px 24px'}}>{f >= chuva ? '🌧 AMANHÃ: CHUVA FORTE SÓ NO FILHO' : '☀ RESTO DA CIDADE: 31°, SOL'}</div>
    </div>
  </AbsoluteFill>;
};
const Tinta: React.FC<{c: string; a: number}> = ({c, a}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 30%, ${c}${Math.round(a * 255).toString(16).padStart(2, '0')} 85%)`}} />;

// ---------- composição ----------
export const Casaco_: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c');
  const euTalk = talking('n', 18, 22) || talking('n', 70, 73);
  const DOOR: V3 = [-1.08, 0.3, -5.45], FRENTE: V3 = [0.05, 0.24, -4.65], RUA: V3 = [1.6, 0.24, -4.1];

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'tv') {
      const chuva = f >= t(64);
      scene = <>
        <Luz inside sun={[3, 10, 8]} warm="#E6EEFF" />
        <Estudio f={f} chuva={chuva} />
        <P base={base} ch={C.mae} p={[-1.5, 0, -1.6]} r={0.3} expr={f >= t(66) ? 'confiante' : 'sorrisao'} talk={maeTalk} blink={blinkAt(f, 2)} pose={{armL: [-0.2, 0, -1.25]}} />
        <Cam f={f} keys={f < t(61) ? [ck(S.tv[0], [-0.5, 2.5, -1.8], 6, 4, 5.4, 40), ck(t(61), [-0.6, 2.5, -1.8], 4, 4, 5.0, 40)]
          : [ck(t(61), [-1.1, 2.4, -1.6], 12, 3, 3.0, 34), ck(S.tv[1], [-1.15, 2.45, -1.6], 8, 3, 2.7, 32)]} />
      </>;
    } else {
      const wearing = f >= S.volta[0];
      const euCh = wearing ? C.euC : C.euR;
      const sai = interpolate(f, [S.sai[0] + 4, S.sai[1]], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      let euP: V3 = FRENTE, euR = 0.15;
      if (sc === 'sai') { euP = [FRENTE[0] + (RUA[0] - FRENTE[0]) * sai, 0.24, FRENTE[2] + (RUA[2] - FRENTE[2]) * sai]; euR = sai > 0.05 ? Math.PI / 2 - 0.3 : 0.15; }
      if (sc === 'neve' || sc === 'calor' || sc === 'explico') { euP = RUA; euR = 0.2; }
      const gelo = sc === 'neve' ? interpolate(f, [GELO, GELO + 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
      const solK = sc === 'calor' ? interpolate(f, [S.calor[0] + 2, S.calor[0] + 12], [0, 1], {extrapolateRight: 'clamp'}) : 0;
      const maeOn = sc === 'porta' || sc === 'volta' || sc === 'sai';
      const euExpr = sc === 'porta' ? (f >= t(18) ? 'bravo' : 'normal') : sc === 'neve' ? (f >= NEVA ? 'choque' : 'feliz') : sc === 'calor' ? 'dor' : sc === 'explico' ? 'triste' : sc === 'volta' ? (f >= t(38) ? 'choque' : 'normal') : 'feliz';
      const head = (p: V3, y = 1.75): V3 => [p[0], p[1] + y - 0.24, p[2]];
      let keys: CK[];
      switch (sc) {
        case 'rua': keys = [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 8.6), cc(S.rua[1], [-3.2, 3.3, -3.5], 8, 6, 7.2)]; break;
        case 'porta': keys = f < t(18) ? [cc(S.porta[0], head(DOOR, 1.8), 12, 4, 2.4, 32), cc(t(18), head(DOOR, 1.82), 8, 4, 2.1, 32)]
          : [cc(t(18), head(FRENTE), -10, 3, 2.2, 32), cc(S.porta[1], head(FRENTE), -6, 3, 1.9, 32)]; break;
        case 'sai': keys = [cc(S.sai[0], [0.2, 1.3, -4.4], 8, 6, 5.0, 38), cc(S.sai[1], [0.6, 1.3, -4.3], 6, 6, 4.6, 38)]; break;
        case 'neve': keys = f < NEVA ? [cc(S.neve[0], head(RUA, 1.6), 6, 5, 3.4, 36), cc(NEVA, head(RUA, 1.8), 6, 5, 3.6, 36)]
          : [cc(NEVA, head(RUA, 2.3), 6, 5, 5.0, 38), cc(S.neve[1], head(RUA, 2.3), 2, 5, 4.6, 38)]; break;
        case 'volta': keys = f < t(38) ? [cc(S.volta[0], head(FRENTE), 14, 3, 2.6, 32), cc(t(38), head(FRENTE), 10, 3, 2.3, 32)]
          : [cc(t(38), head(DOOR, 1.8), -8, 4, 2.4, 32), cc(S.volta[1], head(DOOR, 1.82), -4, 4, 2.0, 32)]; break;
        case 'calor': keys = [cc(S.calor[0], head(RUA, 2.3), 8, 6, 5.0, 38), cc(S.calor[1], head(RUA, 2.3), 4, 6, 4.6, 38)]; break;
        default: keys = [cc(S.explico[0], head(RUA, 1.85), 0, 4, 3.4, 34), cc(CAS_DURATION, head(RUA, 1.85), 0, 4, 2.8, 34)];
      }
      scene = <>
        <Luz sun={sc === 'neve' && f >= NEVA ? [10, 16, 12] : [10, 16, 12]} />
        <group scale={K}>
          <Cidade placa={PLACA_CAS} />
          {maeOn && <Hum p={DOOR} r={0.1}><P base={base} ch={C.mae} p={[0, 0, 0]} expr={sc === 'volta' && f >= t(38) ? 'bravo' : sc === 'porta' && f >= t(18) ? 'desconfiado' : 'bravo'} talk={maeTalk} blink={blinkAt(f, 2)}
            pose={sc === 'porta' ? {armR: [-1.75, 0, 0.1]} : {armR: [-1.3, 0, 0.2]}}>{sc === 'porta' && <Casaco />}</P></Hum>}
          {sc !== 'rua' && <Hum p={euP} r={euR}><P base={base} ch={euCh} p={[0, 0, 0]} expr={euExpr} talk={euTalk} blink={blinkAt(f, 9)}
            pose={sc === 'neve' && f >= NEVA ? {armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9]} : sc === 'calor' ? {armL: [-0.2, 0, -0.5], armR: [-0.2, 0, 0.5]} : {}}>{sc === 'calor' && f >= S.calor[0] + 14 && <Ovo />}</P></Hum>}
          {(sc === 'neve' || sc === 'calor') && <>
            <Hum p={[3.6, 0.24, -4.3]} r={-0.4}><P base={base} ch={C.viz} p={[0, 0, 0]} oculos expr={sc === 'neve' && f >= NEVA ? 'susto' : 'feliz'} blink={false} pose={{armR: [-1.4, 0, 0.3]}} /></Hum>
            <Hum p={[-0.6, 0.24, -4.2]} r={0.5}><P base={base} ch={C.v1} p={[0, 0, 0]} oculos expr={sc === 'neve' && f >= NEVA ? 'choque' : 'sorrisao'} blink={false} /></Hum>
          </>}
          {sc === 'neve' && <NuvemPessoal p={[RUA[0], 2.95, RUA[2]]} f={f} from={t(27)} kind="neve" />}
          {sc === 'neve' && gelo > 0 && <Gelo p={[RUA[0], 0.24, RUA[2]]} s={[1.15, 2.15, 1.0]} k={gelo} />}
          {sc === 'calor' && <Sol p={[RUA[0], 3.3, RUA[2]]} k={solK} f={f} />}
          {sc === 'explico' && <NuvemPessoal p={[RUA[0], 2.95, RUA[2]]} f={f} from={S.explico[0] - 8} kind="chuva" dark />}
        </group>
        <Cam f={f} keys={keys} shake={sc === 'calor' ? 0.004 : 0} />
      </>;
    }
  }

  const termo = sc === 'porta' ? 40 : sc === 'neve' ? (f < NEVA ? 40 : interpolate(f, [NEVA, NEVA + 20], [40, -5], {extrapolateRight: 'clamp'})) : sc === 'calor' ? interpolate(f, [S.calor[0], S.calor[0] + 18], [31, 50], {extrapolateRight: 'clamp'}) : null;
  return (
    <AbsoluteFill style={{background: '#9FD6FA', fontFamily: F2}}>
      <Audio src={staticFile('casaco/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      {sc === 'neve' && f >= NEVA && <Tinta c="#BFE6FF" a={0.45} />}
      {sc === 'calor' && <Tinta c="#FF7A1A" a={0.5} />}
      {termo !== null && <Termo v={termo} at={sc === 'porta' ? S.porta[0] : sc === 'neve' ? S.neve[0] : S.calor[0]} />}
      <Stamp at={GELO + 6} until={S.neve[1]} x={540} y={380} text="SÓ EM MIM" color="#2E6A8E" size={120} />
      <Stamp at={t(51)} until={S.calor[1]} x={540} y={380} text="SÓ EM MIM" color="#E5484D" size={100} r={6} />
      {sc === 'tv' && <TV at={S.tv[0] + 4} chuva={t(64)} />}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
