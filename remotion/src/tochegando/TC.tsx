import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/tochegando/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Placa, Luz, Moto, Quarto} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CH, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const TC_DURATION = sec(align.duration + 0.85);

// teletransportes (poof)
const POOF_RUA = t(6);
const POOF_JEF = t(18);
const POOF_NEIDE = t(33) - 2;
const POOF_MOTO = t(51) - 2;
const POOF_EU = sec(W[81].end + 0.12);

const S = {
  rua: [0, cut(13)], churras: [cut(13), cut(28)], neideCasa: [cut(28), t(33) - 4], culto: [t(33) - 4, cut(43)],
  motoRua: [cut(43), t(51) - 4], pizza: [t(51) - 4, cut(60)], banheiro: [cut(60), cut(66)], festa: [cut(66), cut(75)],
  banheiro2: [cut(75), POOF_EU], fim: [POOF_EU, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'fim';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 6, 'QUEM FALA "TÔ CHEGANDO"... CHEGA.', {2: Y, 3: Y}], [7, 12, undefined, {0: R, 1: R}],
  [13, 17, undefined, {1: Y}], [18, 22, undefined, {4: Y}], [23, 27, undefined, {2: Y}],
  [28, 32, undefined, {1: Y, 2: Y}], [33, 37, undefined, {4: Y}], [38, 42, undefined, {1: Y, 4: Y}],
  [43, 45, undefined, {1: Y}], [46, 50, undefined, {4: Y}], [51, 55, undefined, {3: Y, 4: Y}], [56, 59, undefined, {2: R}],
  [60, 64, undefined, {3: Y}], [65, 65, undefined, {0: R}],
  [66, 68], [69, 74, undefined, {2: Y}],
  [75, 77, undefined, {0: Y, 1: Y}], [78, 81, undefined, {3: Y}], [82, 83], [84, 85, 'NESSA CIDADE—'],
];
const maeChunk = new Set(CHUNKS.map((c, k) => (W[c[0]].spk === 'c' ? k : -1)).filter((k) => k >= 0));
const Captions = makeCaptions2(W, CHUNKS, () => 1470, (k) => (maeChunk.has(k) ? P2.cyan : P2.magenta));

// ---------- elenco extra ----------
const C: Record<string, CharDef> = {
  ...CH,
  tio: {o: {skin: '#C68B5E', top: {kind: 'regata', c: '#F4F4F4'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#1A1A1A'}}, h: {style: 'raspado', c: '#2A1E1A'}},
  jefT: {o: {skin: '#E2B48A', top: {kind: 'regata', c: '#E2B48A'}, bottom: {kind: 'saia', c: '#F4F4F4', shoes: '#E2B48A'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
  neide: {o: {skin: '#E8B48C', top: {kind: 'vestido', c: '#F6C6D8', c2: '#FFFFFF'}, bottom: {kind: 'saia', c: '#F6C6D8', shoes: '#F6C6D8'}}, h: {style: 'curto', c: '#9A9AA6'}},
  vo: {o: {skin: '#C68B5E', top: {kind: 'vestido', c: '#8E6CC9', c2: '#FFFFFF'}, bottom: {kind: 'saia', c: '#8E6CC9', shoes: '#3A2A1A'}}, h: {style: 'coque', c: '#E8E8EE'}},
  kid: {o: {skin: '#8A5634', top: {kind: 'camiseta', c: '#FFD23F', logo: '10', c3: '#2B2733'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#F2F2F2'}}, h: {style: 'cacheado', c: '#1E1512'}},
  fiel1: {o: {skin: '#F2C9A0', top: {kind: 'social', c: '#BFD9F2', tie: '#2B2733'}, bottom: {kind: 'calca', c: '#2B2733', shoes: '#1A1A1A'}}, h: {style: 'topete', c: '#5A3A22'}},
  fiel2: {o: {skin: '#6B4226', top: {kind: 'vestido', c: '#E5A23D', c2: '#FFFFFF'}, bottom: {kind: 'saia', c: '#E5A23D', shoes: '#3A2A1A'}}, h: {style: 'coque', c: '#1A1414'}},
  fiel3: {o: {skin: '#E2B48A', top: {kind: 'social', c: '#FFFFFF', tie: '#C0392B'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#1A1A1A'}}, h: {style: 'curto', c: '#1A1414'}},
};

// ---------- objetos ----------
/** fumaça de teletransporte: nuvem de blocos que estoura e some */
const Poof: React.FC<{at: number; p: V3; s?: number}> = ({at, p, s = 1}) => {
  const f = useCurrentFrame();
  const k = (f - at) / 16;
  if (k < 0 || k > 1) return null;
  const grow = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3);
  const fade = 1 - Math.max(0, (k - 0.45) / 0.55);
  return <group position={p} scale={s}>
    {Array.from({length: 14}, (_, i) => {
      const a = i * 2.39, r = 0.55 + (i % 3) * 0.25, y = 0.4 + (i % 5) * 0.55;
      const sz = (0.55 + (i % 4) * 0.18) * grow * fade;
      return <B key={i} p={[Math.cos(a) * r * grow, y + k * 0.6, Math.sin(a) * r * grow]} s={[sz, sz, sz]} c={i % 3 ? '#FFFFFF' : '#E3E8F0'} round={sz * 0.45} shadow={false} emissive="#FFFFFF" ei={0.25} />;
    })}
  </group>;
};
/** celular na orelha (lado direito do boneco = -x) */
const Fone: React.FC = () => <B p={[-0.42, 2.42, 0.08]} s={[0.08, 0.42, 0.22]} c="#1A1A22" round={0.03} />;
const POSE_FONE = {armR: [-2.5, 0, 0.75] as [number, number, number]};
/** espuma de shampoo */
const Espuma: React.FC = () => <group>
  {[[0, 2.98, 0], [0.22, 2.9, 0.12], [-0.24, 2.92, 0.05], [0.08, 3.08, -0.1], [-0.1, 2.88, 0.24], [0.3, 2.8, -0.15], [-0.3, 2.78, -0.12]].map((q, i) =>
    <mesh key={i} position={q as V3} castShadow><sphereGeometry args={[0.15 + (i % 3) * 0.04, 16, 12]} /><meshStandardMaterial color="#FFFFFF" roughness={0.35} /></mesh>)}
</group>;
/** bobes na cabeça */
const Bobes: React.FC = () => <group>
  {[[-0.2, 2.86, 0.12], [0.2, 2.86, 0.12], [0, 2.9, -0.05], [-0.22, 2.82, -0.2], [0.22, 2.82, -0.2]].map((q, i) =>
    <mesh key={i} position={q as V3} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.08, 0.08, 0.2, 14]} /><meshStandardMaterial color={['#FF6FA3', '#2EC4E6', '#FFD23F'][i % 3]} roughness={0.5} /></mesh>)}
</group>;
const Chapeu: React.FC = () => <mesh position={[0.05, 3.08, 0]} rotation={[0, 0, -0.15]} castShadow><coneGeometry args={[0.2, 0.55, 18]} /><meshStandardMaterial color="#FF3D8B" roughness={0.5} /></mesh>;
const Vaso: React.FC<{p: V3; r?: number}> = ({p, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 0.35, 0]} s={[0.55, 0.7, 0.7]} c="#F4F6F8" round={0.12} rough={0.25} />
    <B p={[0, 0.82, 0.08]} s={[0.95, 0.26, 1.05]} c="#FFFFFF" round={0.12} rough={0.2} />
    <B p={[0, 0.97, 0.08]} s={[0.92, 0.06, 1.0]} c="#E8ECF0" round={0.03} rough={0.3} />
    <B p={[0, 1.35, -0.48]} s={[0.95, 0.9, 0.36]} c="#FFFFFF" round={0.1} rough={0.2} />
    <B p={[0.3, 1.83, -0.48]} s={[0.18, 0.06, 0.12]} c="#C9CED6" round={0.02} metal={0.6} />
  </group>
);
/** churrasqueira de tijolo com fumaça */
const Churrasqueira: React.FC<{p: V3; f: number}> = ({p, f}) => (
  <group position={p}>
    <B p={[0, 0.5, 0]} s={[1.6, 1.0, 0.9]} c="#B5543B" round={0.05} rough={0.95} />
    {Array.from({length: 4}, (_, i) => <B key={i} p={[0, 0.2 + i * 0.25, 0.46]} s={[1.6, 0.02, 0.02]} c="#E8D9C8" round={0.005} shadow={false} />)}
    <B p={[0, 1.03, 0]} s={[1.5, 0.06, 0.8]} c="#2A2A30" round={0.02} metal={0.5} />
    {Array.from({length: 7}, (_, i) => <B key={i} p={[-0.6 + i * 0.2, 1.07, 0]} s={[0.04, 0.03, 0.8]} c="#8A8F98" round={0.01} metal={0.7} />)}
    {[-0.4, 0, 0.4].map((x, i) => <B key={i} p={[x, 1.12, 0.05]} s={[0.32, 0.1, 0.18]} c="#7A3A22" round={0.05} />)}
    {Array.from({length: 4}, (_, i) => {
      const k = ((f / 40 + i / 4) % 1);
      return <B key={i} p={[Math.sin(i * 2 + f / 20) * 0.2, 1.3 + k * 1.6, 0]} s={[0.3 + k * 0.4, 0.3 + k * 0.4, 0.3 + k * 0.4]} c="#D8D8DE" round={0.15} shadow={false} opacity={0.5 * (1 - k)} />;
    })}
  </group>
);
/** caixa de pizza aberta com massa crua, tomate inteiro e queijo em bloco */
const PizzaCrua: React.FC = () => (
  <group position={[0, 2.1, 1.15]}>
    <B p={[0, 0, 0]} s={[1.3, 0.12, 1.3]} c="#F3E2C0" round={0.03} />
    <B p={[0, 0.62, -0.66]} s={[1.3, 1.25, 0.06]} r={[0.25, 0, 0]} c="#F3E2C0" round={0.03} />
    <Placa p={[0, 0.65, -0.6]} r={[0.25, 0, 0]} w={0.9} h={0.35} text="PIZZA" bg="#E5484D" fg="#FFFFFF" frame="#E9C48F" />
    <mesh position={[0, 0.1, 0.05]} castShadow><cylinderGeometry args={[0.5, 0.52, 0.08, 32]} /><meshStandardMaterial color="#F6EAD2" roughness={0.9} /></mesh>
    <mesh position={[-0.12, 0.3, 0.15]} castShadow><sphereGeometry args={[0.17, 20, 16]} /><meshStandardMaterial color="#E0302A" roughness={0.3} /></mesh>
    <B p={[-0.12, 0.47, 0.15]} s={[0.08, 0.05, 0.04]} c="#3DA84A" round={0.02} />
    <B p={[0.22, 0.24, -0.08]} s={[0.32, 0.22, 0.22]} c="#F5C84C" round={0.03} rough={0.7} />
  </group>
);
/** ambiente interno genérico (chão + 3 paredes) */
const Sala: React.FC<{wall: string; floor: string; back?: number; side?: number; tiles?: boolean}> = ({wall, floor, back = -6, side = -7, tiles}) => (
  <group>
    <B p={[0, -0.05, 0]} s={[16, 0.1, 18]} c={floor} round={0.02} rough={0.85} />
    <B p={[0, 3.5, back]} s={[16, 7, 0.2]} c={wall} round={0.02} rough={0.9} />
    <B p={[side, 3.5, 0]} s={[0.2, 7, 18]} c={wall} round={0.02} rough={0.9} />
    <B p={[-side, 3.5, 0]} s={[0.2, 7, 18]} c={wall} round={0.02} rough={0.9} />
    {tiles && Array.from({length: 13}, (_, i) => <B key={i} p={[-6 + i, 3.5, back + 0.11]} s={[0.03, 7, 0.02]} c="#FFFFFF" round={0.005} shadow={false} />)}
    {tiles && Array.from({length: 7}, (_, i) => <B key={i} p={[0, 0.5 + i, back + 0.11]} s={[16, 0.03, 0.02]} c="#FFFFFF" round={0.005} shadow={false} />)}
  </group>
);
/** igreja: câmera fica no altar olhando os bancos; fundo = porta de entrada */
const Igreja: React.FC = () => (
  <group>
    <B p={[0, -0.05, 2]} s={[16, 0.1, 22]} c="#B98A5E" round={0.02} rough={0.85} />
    <B p={[0, 0.0, 2]} s={[2.2, 0.02, 20]} c="#B33A3A" round={0.01} rough={1} shadow={false} />
    <B p={[0, 4, 9]} s={[16, 8, 0.3]} c="#F3E7D0" round={0.02} rough={0.9} />
    {[-7, 7].map((x) => <B key={x} p={[x, 4, 2]} s={[0.3, 8, 22]} c="#EFE0C4" round={0.02} rough={0.9} />)}
    <B p={[0, 1.9, 8.8]} s={[2.8, 3.8, 0.2]} c="#6B3F22" round={0.05} />
    <B p={[0, 1.9, 8.7]} s={[0.05, 3.6, 0.1]} c="#3A2212" round={0.01} />
    {[-4, 4].map((x, i) => <group key={x}>
      <B p={[x, 4.3, 8.82]} s={[1.6, 3.4, 0.12]} c="#FFFFFF" round={0.05} />
      {[0, 1, 2, 3].map((j) => <B key={j} p={[x + (j % 2 ? 0.37 : -0.37), 3.5 + Math.floor(j / 2) * 1.6, 8.72]} s={[0.7, 1.5, 0.05]} c={['#2E8BE6', '#E5A23D', '#B5446E', '#3DBF6B'][(j + i) % 4]} emissive={['#2E8BE6', '#E5A23D', '#B5446E', '#3DBF6B'][(j + i) % 4]} ei={0.35} round={0.02} />)}
    </group>)}
    {[0.5, 2.6, 4.7, 6.8].map((z) => [-3.4, 3.4].map((x) => (
      <group key={`${x}${z}`} position={[x, 0, z]}>
        <B p={[0, 0.9, 0]} s={[5, 0.15, 0.95]} c="#7A4A2A" round={0.05} />
        <B p={[0, 1.45, 0.48]} s={[5, 1.1, 0.14]} c="#7A4A2A" round={0.05} />
        {[-2.3, 2.3].map((lx) => <B key={lx} p={[lx, 0.45, 0]} s={[0.15, 0.9, 0.9]} c="#5E3820" round={0.03} />)}
      </group>
    )))}
  </group>
);
/** festa da vó */
const Festa: React.FC<{f: number}> = ({f}) => (
  <group>
    <Sala wall="#FFE3B8" floor="#D9B48A" />
    <Placa p={[0, 5.2, -5.85]} w={5.4} h={1.1} text="PARABÉNS VÓ!" bg="#FF3D8B" fg="#FFFFFF" frame="#FFFFFF" />
    {[[-5, 4.6], [-3.8, 5.4], [3.8, 5.3], [5.1, 4.5], [-6, 3.5], [6, 3.6]].map(([x, y], i) => (
      <group key={i} position={[x, y + Math.sin(f / 14 + i) * 0.05, -5.6]}>
        <mesh castShadow><sphereGeometry args={[0.42, 20, 16]} /><meshStandardMaterial color={['#FF3D8B', '#2EC4E6', '#FFD23F', '#3DBF6B', '#8E6CC9', '#FF8A3D'][i]} roughness={0.25} /></mesh>
        <B p={[0, -0.9, 0]} s={[0.02, 1.0, 0.02]} c="#FFFFFF" round={0.005} shadow={false} />
      </group>
    ))}
    {/* mesa + bolo */}
    <group position={[0, 0, -2.6]}>
      <B p={[0, 1.25, 0]} s={[3.4, 0.12, 1.6]} c="#FFFFFF" round={0.03} />
      <B p={[0, 1.0, 0.8]} s={[3.4, 0.5, 0.04]} c="#FF9EC4" round={0.01} />
      {[[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[0.12, 1.2, 0.12]} c="#8A5A34" round={0.03} />)}
      <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.38, 32]} /><meshStandardMaterial color="#FF9EC4" roughness={0.6} /></mesh>
      <mesh position={[0, 1.82, 0]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.28, 32]} /><meshStandardMaterial color="#FFFFFF" roughness={0.6} /></mesh>
      {[-0.15, 0, 0.15].map((x) => <group key={x}>
        <B p={[x, 2.06, 0]} s={[0.04, 0.2, 0.04]} c="#2EC4E6" round={0.01} />
        <B p={[x, 2.2, 0]} s={[0.05, 0.08, 0.05]} c="#FFB020" emissive="#FF9A00" ei={1.2} round={0.02} shadow={false} />
      </group>)}
      {[-1.1, 1.1].map((x) => <B key={x} p={[x, 1.38, 0.2]} s={[0.5, 0.1, 0.5]} c="#FFD23F" round={0.04} />)}
    </group>
  </group>
);

// ---------- composição ----------
export const ToChegando: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const gone = f >= POOF_RUA + 3;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={'AVISO:\n"TÔ CHEGANDO"\n= CHEGOU'} />
          {!gone && <Hum p={[-1.4, 0.24, -4.1]} r={0.25}><P base={base} ch={C.v3} p={[0, 0, 0]} pose={POSE_FONE} expr="feliz" talk={f >= t(4) - 6 && f < POOF_RUA && Math.floor(f / 3) % 2 === 0} blink={blinkAt(f, 3)}><Fone /></P></Hum>}
          <Hum p={[-1.4, 0.24, -4.1]}><Poof at={POOF_RUA} p={[0, 0, 0]} /></Hum>
        </group>
        <Cam f={f} keys={f < t(4) - 4 ? [cc(0, [-2, 1.5, -4], 22, 34, 26, 50), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 9), cc(t(4) - 4, [-3.2, 3.3, -3.5], 8, 6, 7.5)]
          : [cc(t(4) - 4, [-1.4, 1.84, -4.1], 18, 4, 2.6, 32), cc(POOF_RUA, [-1.4, 1.84, -4.1], 12, 3, 2.1, 32), cc(S.rua[1], [-1.4, 1.6, -4.1], 6, 4, 3.6, 34)]} />
      </>;
    } else if (sc === 'churras') {
      const here = f >= POOF_JEF + 3;
      const tioE = f >= POOF_JEF + 4 ? 'choque' : 'feliz';
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={'AVISO:\n"TÔ CHEGANDO"\n= CHEGOU'} />
          <Hum p={[1.5, 0.24, -4.05]}><Churrasqueira p={[0, 0, 0]} f={f} /></Hum>
          <Hum p={[2.55, 0.24, -3.75]} r={-0.6}><P base={base} ch={C.tio} p={[0, 0, 0]} expr={tioE} face={tioE === 'choque' ? {lookX: -0.6} : {}} blink={blinkAt(f, 2)} pose={{armR: [-1.2, 0, 0.3]}} /></Hum>
          <Hum p={[3.3, 0.24, -5.1]} r={-0.4}><P base={base} ch={C.v1} p={[0, 0, 0]} expr={here ? 'susto' : 'feliz'} blink={blinkAt(f, 5)} pose={{armL: [-1.3, 0, 0.2]}} /></Hum>
          {here && <Hum p={[0.45, 0.24, -3.7]} r={0.45}><P base={base} ch={C.jefT} p={[0, 0, 0]} expr="nervoso" face={{sweat: 1, lookX: 0.5}} blink={blinkAt(f, 4)} pose={{armL: [-0.9, 0, -0.2], armR: [-0.9, 0, 0.2]}}><Espuma /></P></Hum>}
          <Hum p={[0.45, 0.24, -3.7]}><Poof at={POOF_JEF} p={[0, 0, 0]} /></Hum>
        </group>
        <Cam f={f} keys={f < POOF_JEF + 6 ? [cc(S.churras[0], [1.8, 1.4, -4.0], 20, 10, 6.2, 36), cc(POOF_JEF + 6, [1.4, 1.35, -4.0], 12, 8, 5.6, 36)]
          : f < t(22) - 2 ? [cc(POOF_JEF + 6, [2.55, 1.88, -3.75], -24, 3, 2.2, 32), cc(t(22) - 2, [2.55, 1.9, -3.75], -18, 2, 1.85, 32)]
          : f < t(25) - 2 ? [cc(t(22) - 2, [0.45, 1.3, -3.7], 22, 6, 4.2, 34), cc(t(25) - 2, [0.45, 1.4, -3.7], 18, 5, 3.8, 34)]
          : [cc(t(25) - 2, [0.45, 1.95, -3.7], 20, 4, 2.3, 32), cc(S.churras[1], [0.45, 1.97, -3.7], 16, 3, 1.95, 32)]} />
      </>;
    } else if (sc === 'neideCasa') {
      scene = <>
        <Luz inside sun={[6, 14, 10]} />
        <Quarto sleeper poster="NOVELA" wall="#F6D6E2" blanket="#B5446E" />
        <P base={base} ch={C.neide} lie p={[-3.2, 1.5, -1.73]} expr="sono" blink talk={talking('n', 28, 32)}><Bobes /></P>
        <Cam warm f={f} keys={[ck(S.neideCasa[0], [-3.2, 1.6, -3.9], 35, 55, 3.4), ck(S.neideCasa[1], [-3.2, 1.6, -3.9], 30, 60, 2.6)]} />
      </>;
    } else if (sc === 'culto') {
      const awake = f >= t(35) - 2;
      const here = f >= POOF_NEIDE + 3;
      const fiel = (ch: CharDef, x: number, z: number, e: 'susto' | 'choque' | 'desconfiado', seed: number) => (
        <P base={base} ch={ch} p={[x, -0.08, z]} r={Math.PI} expr={awake ? e : 'normal'} blink={!awake && blinkAt(f, seed)} pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-0.6, 0, 0], armR: [-0.6, 0, 0]}} />
      );
      scene = <>
        <Luz inside sun={[4, 14, -8]} warm="#FFE9C8" />
        <Igreja />
        {fiel(C.fiel1, -3.0, 2.65, 'choque', 1)}{fiel(C.fiel2, -4.6, 2.65, 'desconfiado', 2)}{fiel(C.fiel3, 3.2, 2.65, 'susto', 3)}
        {fiel(C.v1, 4.6, 4.75, 'choque', 4)}{fiel(C.vo, -3.6, 4.75, 'desconfiado', 5)}{fiel(C.cli, 2.8, 0.55, 'susto', 6)}
        {here && <group position={[-1.9, 1.26, 0.5]} rotation={[0, Math.PI / 2, 0]}>
          <P base={base} ch={C.neide} lie p={[0, 0, 0]} expr={awake ? 'choque' : 'sono'} blink={!awake} face={awake ? {sweat: 1} : {}}><Bobes /></P>
        </group>}
        <Poof at={POOF_NEIDE} p={[-3.3, 0.6, 0.5]} s={1.2} />
        <Cam warm f={f} keys={f < t(37) - 2 ? [ck(S.culto[0], [-4.0, 1.35, 0.5], 180 + 20, 40, 2.6, 34), ck(t(37) - 2, [-4.1, 1.35, 0.5], 180 + 14, 38, 2.1, 34)]
          : [ck(t(37) - 2, [-0.8, 2.0, 2.6], 180 - 4, 10, 6.8, 38), ck(S.culto[1], [-0.8, 2.0, 2.6], 180 + 4, 9, 6.0, 38)]} />
      </>;
    } else if (sc === 'motoRua') {
      const gone = f >= t(51) - 2;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={'AVISO:\n"TÔ CHEGANDO"\n= CHEGOU'} />
          <Hum p={[9.6, 0.05, 1.5]}>
            <Moto p={[0, 0, 0]} c="#E5484D" />
            {!gone && <P base={base} ch={C.moto} p={[-0.3, 0.55, 0]} r={Math.PI / 2} talk={talking('n', 43, 50)} expr="feliz"
              pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-1.2, 0, 0], ...POSE_FONE}}><Fone /></P>}
          </Hum>
        </group>
        <Cam f={f} keys={[cc(S.motoRua[0], [9.6, 1.6, 1.5], -40, 6, 4.2, 36), cc(S.motoRua[1], [9.6, 1.65, 1.5], -34, 5, 3.4, 36)]} />
      </>;
    } else if (sc === 'pizza') {
      const here = f >= POOF_MOTO + 3;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={'AVISO:\n"TÔ CHEGANDO"\n= CHEGOU'} />
          <Hum p={[-10.08, 0.3, -5.4]}>
            <P base={base} ch={C.cli} p={[0, 0, 0]} expr={f >= t(56) - 4 ? 'desconfiado' : here ? 'susto' : 'normal'} blink={blinkAt(f, 7)} pose={{armL: [0, 0, 0.3], armR: [0, 0, -0.3]}} />
          </Hum>
          {here && <Hum p={[-10.08, 0.24, -4.2]} r={Math.PI}>
            <P base={base} ch={C.moto} p={[0, 0, 0]} expr="sorrisao" blink={blinkAt(f, 8)} pose={{armL: [-1.4, 0, -0.25], armR: [-1.4, 0, 0.25]}}><PizzaCrua /></P>
          </Hum>}
          <Hum p={[-10.08, 0.24, -4.2]}><Poof at={POOF_MOTO} p={[0, 0, 0]} /></Hum>
        </group>
        <Cam f={f} keys={f < t(54) - 2 ? [cc(S.pizza[0], [-10.08, 1.25, -4.8], 68, 12, 6.0, 38), cc(t(54) - 2, [-10.08, 1.3, -4.8], 74, 10, 5.4, 38)]
          : f < t(58) - 2 ? [cc(t(54) - 2, [-10.08, 1.7, -4.97], 25, 52, 2.0, 32), cc(t(58) - 2, [-10.08, 1.68, -4.97], 18, 56, 1.7, 32)]
          : [cc(t(58) - 2, [-10.08, 1.95, -5.4], 58, 3, 2.1, 32), cc(S.pizza[1], [-10.08, 1.97, -5.4], 52, 2, 1.8, 32)]} />
      </>;
    } else if (sc === 'banheiro' || sc === 'banheiro2') {
      const reveal = sc === 'banheiro' && f >= t(65) - 2;
      const e = sc === 'banheiro' ? 'confiante' : 'normal';
      scene = <>
        <Luz inside sun={[4, 12, 10]} />
        <Sala wall="#BFE3F0" floor="#E8E8EC" back={-3} side={-4} tiles />
        <group position={[2.2, 2.4, -2.85]}><B p={[0, 0, 0]} s={[0.1, 0.1, 0.3]} c="#C9CED6" round={0.02} metal={0.6} /><mesh position={[0, -0.12, 0.15]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.2, 0.3, 20]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh></group>
        <Vaso p={[0, 0, -2.3]} />
        <P base={base} ch={C.eu} p={[0, -0.06, -2.05]} expr={e} oculos={sc === 'banheiro'} talk={sc === 'banheiro2' ? talking('n', 75, 81) : talking('n', 60, 65)} blink={blinkAt(f, 9)}
          pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-0.5, 0, 0], ...POSE_FONE, head: [0, 0.1, 0.05]}}><Fone /></P>
        <Cam f={f} keys={sc === 'banheiro2' ? [ck(S.banheiro2[0], [0, 2.3, -2.05], 8, 4, 2.0, 32), ck(S.banheiro2[1], [0, 2.32, -2.05], 4, 3, 1.75, 32)]
          : reveal ? [ck(t(65) - 2, [0, 2.2, -2.05], 0, 6, 2.0, 32), ck(t(65) + 6, [0, 1.5, -2.05], 0, 10, 4.6, 36), ck(S.banheiro[1], [0, 1.5, -2.05], 0, 10, 4.8, 36)]
          : [ck(S.banheiro[0], [0, 2.3, -2.05], -6, 3, 2.1, 32), ck(t(65) - 2, [0, 2.32, -2.05], 0, 3, 1.8, 32)]} />
      </>;
    } else {
      // festa: mãe no telefone; depois o filho chega com o vaso
      const arrived = sc === 'fim' && f >= POOF_EU + 3;
      const r = (a: number) => sc === 'fim' && f >= POOF_EU + a;
      const keys: CK[] = sc === 'festa'
        ? [ck(S.festa[0], [2.2, 2.42, -1.5], -40, 3, 2.4, 32), ck(t(71) - 2, [2.2, 2.44, -1.5], -34, 3, 2.0, 32), ck(t(71) - 1, [0.4, 2.0, -3.2], 0, 8, 5.8, 38), ck(S.festa[1], [0.2, 2.0, -3.2], 0, 8, 5.2, 38)]
        : f < POOF_EU + 12 ? [ck(POOF_EU, [0, 1.9, -1.8], 0, 10, 7.0, 38), ck(POOF_EU + 12, [0, 1.9, -1.8], 0, 10, 6.4, 38)]
        : f < POOF_EU + 22 ? [ck(POOF_EU + 12, [-1.3, 2.45, -3.9], 15, 3, 1.9, 32), ck(POOF_EU + 22, [-1.3, 2.47, -3.9], 12, 3, 1.7, 32)]
        : f < POOF_EU + 31 ? [ck(POOF_EU + 22, [-2.4, 1.7, -1.8], 35, 4, 1.7, 32), ck(POOF_EU + 31, [-2.4, 1.72, -1.8], 30, 4, 1.5, 32)]
        : f < t(82) - 1 ? [ck(POOF_EU + 31, [2.2, 2.42, -1.5], -40, 3, 2.0, 32), ck(t(82) - 1, [2.2, 2.44, -1.5], -36, 3, 1.8, 32)]
        : [ck(t(82) - 1, [0, 2.28, -0.55], 6, 4, 2.2, 32), ck(TC_DURATION, [0, 2.3, -0.55], 2, 3, 1.75, 32)];
      scene = <>
        <Luz inside sun={[5, 14, 10]} warm="#FFE6C0" />
        <Festa f={f} />
        <P base={base} ch={C.vo} p={[-1.3, 0, -3.9]} expr={r(3) ? 'choque' : 'sorrisao'} blink={!r(3) && blinkAt(f, 1)} pose={{armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2]}}><Chapeu /></P>
        <P base={base} ch={C.mae} p={[2.2, 0, -1.5]} r={-0.7} expr={r(3) ? (r(40) ? 'bravo' : 'choque') : 'bravo'} talk={talking('c')} blink={blinkAt(f, 2)} pose={r(3) ? {armL: [0, 0, 0.5], armR: [0, 0, -0.5]} : POSE_FONE}>{!r(3) && <Fone />}</P>
        <group position={[-2.4, 0, -1.8]} rotation={[0, 0.6, 0]} scale={0.72}>
          <P base={base} ch={C.kid} p={[0, 0, 0]} expr={r(3) ? 'sorrisao' : 'feliz'} blink={blinkAt(f, 3)} pose={r(3) ? {armR: [-1.6, 0, 0.3]} : {}}><Chapeu /></P>
        </group>
        <P base={base} ch={C.tio} p={[1.2, 0, -4.4]} r={-0.2} expr={r(3) ? 'susto' : 'feliz'} blink={blinkAt(f, 4)} pose={{armR: [-1.2, 0, 0]}} />
        {arrived && <group position={[0, 0, -0.8]}>
          <Vaso p={[0, 0, -0.25]} />
          <P base={base} ch={C.eu} p={[0, -0.06, 0]} expr="nervoso" face={{sweat: 1, lookX: f < t(82) ? -0.5 : 0}} talk={talking('n', 82, 85)} blink={blinkAt(f, 9)}
            pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-0.5, 0, 0], armR: f < t(82) ? [-0.5, 0, 0] : [-1.2, 0, -0.4]}} />
        </group>}
        <Poof at={POOF_EU} p={[0, 0.3, -0.9]} s={1.3} />
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('tochegando/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}

      <Bolha at={t(4) - 4} until={POOF_RUA} x={420} y={430} tail="r" r={4} text={'TÔ CHEGANDO!'} />
      <Bolha at={t(30)} until={S.neideCasa[1]} x={110} y={380} text={'TÔ CHEGAN...\nZZZ'} />
      <Bolha at={t(45)} until={S.motoRua[1]} x={380} y={380} tail="r" r={4} text={'TÔ CHEGANDO!'} />
      {[POOF_RUA, POOF_JEF, POOF_NEIDE, POOF_MOTO, POOF_EU].map((a) => <Stamp key={a} at={a + 2} until={a + 24} x={540} y={300} text="CHEGOU!" color="#2E9E5B" size={130} />)}
      {f >= t(65) && f < S.banheiro[1] && <Big2 at={t(65)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      {[POOF_RUA, POOF_JEF, POOF_NEIDE, POOF_MOTO, POOF_EU].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
