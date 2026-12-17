import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/fome/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0, Poof, Bobes, Churrasqueira, Chapeu} from '../tochegando/TC';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const FOME_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_FOME = 'AVISO:\n"NÃO TÔ COM FOME"\n= COME TUDO';

// abertura padrão: placa → figurante fala (balão) → POOF em 2 s
const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const POOF_J = t(23) - 2;
const POOF_N = t(38) - 2;
const POOF = sec(W[65].end + 0.35);

const S = {
  rua: [0, cut(16)], firma: [cut(16), cut(32)], churras: [cut(32), cut(44)], sofa: [cut(44), cut(51)],
  mae: [cut(51), cut(60)], fala: [cut(60), POOF], fim: [POOF, POOF + 12], reac: [POOF + 12, t(66) - 2], explico: [t(66) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 7, 'QUEM FALA "NÃO TÔ COM FOME"...', {2: Y, 3: Y, 4: Y, 5: Y}], [8, 13, undefined, {0: R}], [14, 15, undefined, {0: R, 1: R}],
  [16, 22, undefined, {1: Y}], [23, 27, undefined, {0: R, 2: Y}], [28, 31, undefined, {2: Y, 3: Y}],
  [32, 37, undefined, {1: Y, 2: Y}], [38, 40, undefined, {0: R, 2: Y}], [41, 43, undefined, {2: Y}],
  [44, 49, undefined, {3: Y}], [50, 50, undefined, {0: R}],
  [51, 52], [53, 59, undefined, {1: Y, 3: Y}],
  [60, 61], [62, 65, undefined, {0: Y, 1: Y, 2: Y, 3: Y}], [66, 67],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euF: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
};
const MOLETOM = '#3E5A8C';
const HOLD = {armR: [-1.75, 0, 0.1] as V3};

// ---------- props ----------
const Batata: React.FC<{cheia: boolean}> = ({cheia}) => <group position={[0.45, 1.9, 1.12]}>
  <B p={[0, 0, 0]} s={[0.38, 0.42, 0.22]} c="#E5484D" round={0.04} />
  <B p={[0, 0.02, 0.115]} s={[0.2, 0.2, 0.01]} c="#FFD23F" round={0.05} shadow={false} />
  {cheia && Array.from({length: 7}, (_, i) => <B key={i} p={[-0.13 + i * 0.045, 0.28 + (i % 3) * 0.05, (i % 2) * 0.05 - 0.02]} r={[0, 0, (i - 3) * 0.08]} s={[0.04, 0.3, 0.04]} c="#F5C84C" round={0.01} />)}
</group>;
/** bochechas cheias + o que tá saindo da boca */
export const Boca: React.FC<{skin: string; children?: React.ReactNode; k?: number}> = ({skin, children, k = 1}) => <group>
  {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 2.36, 0.36]} scale={k}><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>)}
  <group position={[0, 2.3, 0.45]}>{children}</group>
</group>;
const BatataBoca: React.FC = () => <>{[-0.08, 0, 0.08].map((x, i) => <B key={x} p={[x, 0.02 * i, 0.12]} r={[1.35, 0, (i - 1) * 0.3]} s={[0.04, 0.28, 0.04]} c="#F5C84C" round={0.01} />)}</>;
export const Bolo: React.FC<{f: number}> = ({f}) => <group>
  <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 0.36, 28]} /><meshStandardMaterial color="#6B3A22" roughness={0.6} /></mesh>
  <mesh position={[0, 0.38, 0]} castShadow><cylinderGeometry args={[0.46, 0.46, 0.06, 28]} /><meshStandardMaterial color="#FFFFFF" roughness={0.5} /></mesh>
  {Array.from({length: 8}, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * 0.36, 0.44, Math.sin(i * 0.785) * 0.36]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#E5484D" roughness={0.3} /></mesh>)}
  <B p={[0, 0.6, 0]} s={[0.07, 0.34, 0.07]} c="#2EC4E6" round={0.02} />
  <mesh position={[0, 0.82 + Math.sin(f / 3) * 0.01, 0]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#FFB02E" emissive="#FF8A00" emissiveIntensity={2.5} /></mesh>
</group>;
const Faca: React.FC = () => <group position={[-0.45, 2.3, 1.15]}><B p={[0, 0, 0]} s={[0.08, 0.3, 0.08]} c="#2B2733" round={0.02} /><B p={[0, 0.35, 0]} s={[0.12, 0.45, 0.02]} c="#D9DDE3" round={0.01} metal={0.7} /></group>;
const Cracha: React.FC = () => <group position={[0.25, 1.55, 0.52]}><B p={[0, 0, 0]} s={[0.26, 0.34, 0.02]} c="#FFFFFF" round={0.02} /><B p={[0, 0.08, 0.012]} s={[0.18, 0.08, 0.005]} c="#2E6A8E" round={0.005} shadow={false} /></group>;
export const Picanha: React.FC = () => <group>
  <B p={[0, 0, 0]} s={[1.3, 0.05, 0.05]} c="#C9CED6" round={0.01} metal={0.7} />
  <B p={[0.15, 0, 0]} s={[0.42, 0.3, 0.32]} c="#8B3A2A" round={0.08} />
  <B p={[0.15, 0.17, 0]} s={[0.42, 0.06, 0.32]} c="#F3E2C0" round={0.03} />
</group>;
export const Gorro: React.FC = () => <group position={[0.05, 2.95, 0]} rotation={[0, 0, -0.2]} scale={0.72}>
  <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.47, 0.47, 0.14, 24]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
  <mesh position={[0, 0.42, 0]} castShadow><coneGeometry args={[0.4, 0.7, 24]} /><meshStandardMaterial color="#D62828" roughness={0.6} /></mesh>
  <mesh position={[0, 0.8, 0]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#FFFFFF" roughness={0.9} /></mesh>
</group>;
export const Peru: React.FC<{s?: number}> = ({s = 1}) => <group scale={s}>
  <mesh position={[0, 0.25, 0]} scale={[1.15, 0.75, 0.85]} castShadow><sphereGeometry args={[0.38, 22, 16]} /><meshStandardMaterial color="#B5652A" roughness={0.35} /></mesh>
  {[-0.25, 0.25].map((x) => <group key={x}><B p={[x, 0.42, 0.3]} r={[-0.6, 0, 0]} s={[0.14, 0.3, 0.14]} c="#A0521E" round={0.07} /><B p={[x, 0.6, 0.42]} s={[0.07, 0.1, 0.07]} c="#FFFFFF" round={0.03} /></group>)}
</group>;
export const Panetone: React.FC = () => <group>
  <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.28, 0.28, 0.4, 22]} /><meshStandardMaterial color="#E8B04A" roughness={0.7} /></mesh>
  <mesh position={[0, 0.4, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#8A4A1E" roughness={0.6} /></mesh>
</group>;
export const Tigela: React.FC<{c: string}> = ({c}) => <group>
  <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.34, 0.24, 0.2, 22]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
  <mesh position={[0, 0.2, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.3, 18, 10]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>
</group>;
export const Rabanada: React.FC = () => <group>
  <B p={[0, 0.02, 0]} s={[0.7, 0.04, 0.5]} c="#FFFFFF" round={0.02} />
  {[[-0.15, 0], [0.15, 0.05], [0, -0.1]].map(([x, z], i) => <B key={i} p={[x, 0.09 + i * 0.05, z]} r={[0, i * 0.5, 0]} s={[0.3, 0.07, 0.22]} c="#D99A3A" round={0.04} />)}
</group>;
export const Garfo: React.FC = () => <group position={[-0.45, 2.3, 1.15]}><B p={[0, 0, 0]} s={[0.05, 0.4, 0.03]} c="#C9CED6" round={0.01} metal={0.7} /><B p={[0, 0.25, 0]} s={[0.14, 0.12, 0.03]} c="#C9CED6" round={0.01} metal={0.7} /></group>;
export const Barriga: React.FC<{k: number}> = ({k}) => <mesh position={[0, 1.5, 0.35 + 0.18 * (k - 1)]} scale={[k * 1.05, k * 0.9, k * 0.75]}><sphereGeometry args={[0.6, 26, 20]} /><meshStandardMaterial color={MOLETOM} roughness={0.8} /></mesh>;

/** ambiente interno genérico */
export const Sala: React.FC<{wall: string; floor: string; back?: number}> = ({wall, floor, back = -5.5}) => <group>
  <B p={[0, -0.05, 0]} s={[16, 0.1, 18]} c={floor} round={0.02} rough={0.85} />
  <B p={[0, 3.5, back]} s={[16, 7, 0.2]} c={wall} round={0.02} rough={0.9} />
  {[-7, 7].map((x) => <B key={x} p={[x, 3.5, 0]} s={[0.2, 7, 18]} c={wall} round={0.02} rough={0.9} />)}
</group>;
const Escritorio: React.FC<{f: number; bolo: boolean}> = ({f, bolo}) => <group>
  <Sala wall="#D7E3EC" floor="#9AA3AD" />
  <B p={[-3.2, 3.4, -5.38]} s={[2.6, 1.8, 0.05]} c="#BFE6FF" emissive="#BFE6FF" ei={0.3} round={0.02} />
  <B p={[-3.2, 3.4, -5.4]} s={[2.8, 2.0, 0.04]} c="#FFFFFF" round={0.02} />
  <Placa p={[2.4, 4.4, -5.35]} w={3.6} h={0.9} text="PARABÉNS CHEFE!" bg="#2E6A8E" fg="#FFFFFF" frame="#FFFFFF" />
  {[[1.0, '#FFD23F'], [3.8, '#FF6FA3']].map(([x, c], i) => <mesh key={i} position={[x as number, 4.3 + Math.sin(f / 14 + i) * 0.05, -5.2]}><sphereGeometry args={[0.35, 18, 14]} /><meshStandardMaterial color={c as string} roughness={0.3} /></mesh>)}
  <group position={[0, 0, -2.4]}>
    <B p={[0, 1.2, 0]} s={[3.2, 0.1, 1.4]} c="#F4F4F4" round={0.03} />
    {[[-1.45, -0.6], [1.45, -0.6], [-1.45, 0.6], [1.45, 0.6]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[0.1, 1.2, 0.1]} c="#6B7480" round={0.03} metal={0.4} />)}
    {bolo && <group position={[0, 1.25, 0]}><Bolo f={f} /></group>}
    {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 1.33, 0.2]}><cylinderGeometry args={[0.08, 0.06, 0.18, 12]} /><meshStandardMaterial color="#FFFFFF" roughness={0.5} /></mesh>)}
  </group>
</group>;
const Sofa: React.FC = () => <group position={[0, 0, -2.45]}>
  <B p={[0, 0.55, 0]} s={[3.2, 0.7, 1.2]} c="#B5446E" round={0.14} />
  <B p={[0, 1.4, -0.48]} s={[3.2, 1.3, 0.35]} c="#A33A62" round={0.14} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 0.95, 0]} s={[0.35, 0.9, 1.2]} c="#A33A62" round={0.14} />)}
</group>;
const Pratos: React.FC<{p: V3; n: number}> = ({p, n}) => <group position={p}>
  {Array.from({length: n}, (_, i) => <B key={i} p={[Math.sin(i * 1.7) * 0.03, 0.04 + i * 0.07, Math.cos(i * 1.3) * 0.03]} s={[0.6, 0.05, 0.6]} c={i % 2 ? '#FFFFFF' : '#F0F0F4'} round={0.025} />)}
  <B p={[0.05, 0.1 + n * 0.07, 0]} r={[0, 0, 0.3]} s={[0.04, 0.4, 0.03]} c="#C9CED6" round={0.01} metal={0.7} />
</group>;
export const SalaSofa: React.FC = () => <group>
  <Sala wall="#E9D8C0" floor="#C9A27A" />
  <Placa p={[0, 4.4, -5.35]} w={2.4} h={1.4} text={'LAR\nDOCE LAR'} bg="#FFFFFF" fg="#B5446E" frame="#8A5A34" />
  <Sofa />
  <Pratos p={[-1.1, 1.25, -2.3]} n={6} /><Pratos p={[1.1, 1.25, -2.3]} n={8} />
  <Pratos p={[-2.3, 0, -1.6]} n={11} /><Pratos p={[2.2, 0, -1.3]} n={9} /><Pratos p={[1.4, 0, -0.6]} n={5} />
  <B p={[-3.5, 1.0, -4.9]} s={[1.0, 2.0, 0.6]} c="#8A5A34" round={0.05} />
</group>;
const Arvore: React.FC<{f: number}> = ({f}) => <group position={[-4.6, 0, -4.4]}>
  <B p={[0, 0.3, 0]} s={[0.3, 0.6, 0.3]} c="#6B3F22" round={0.05} />
  {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.1 + i * 0.85, 0]} castShadow><coneGeometry args={[1.2 - i * 0.32, 1.3, 20]} /><meshStandardMaterial color="#2E8B57" roughness={0.8} /></mesh>)}
  {Array.from({length: 10}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.2) * (0.9 - (i % 3) * 0.25), 0.9 + (i % 3) * 0.85, Math.sin(i * 2.2) * (0.9 - (i % 3) * 0.25)]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color={['#E5484D', '#FFD23F', '#2EC4E6'][i % 3]} emissive={['#E5484D', '#FFD23F', '#2EC4E6'][i % 3]} emissiveIntensity={0.6 + 0.6 * Math.sin(f / 5 + i)} /></mesh>)}
  <mesh position={[0, 3.55, 0]}><octahedronGeometry args={[0.22]} /><meshStandardMaterial color="#FFD23F" emissive="#FFB000" emissiveIntensity={1.5} /></mesh>
</group>;
export const Ceia: React.FC<{f: number; cheia: boolean}> = ({f, cheia}) => <group>
  <Sala wall="#F3E3D0" floor="#B98A5E" />
  <Placa p={[0.8, 5.1, -5.35]} w={4.4} h={1.0} text="FELIZ NATAL!" bg="#D62828" fg="#FFFFFF" frame="#2E8B57" />
  <Arvore f={f} />
  <group position={[0, 0, -2.6]}>
    <B p={[0, 1.25, 0]} s={[3.6, 0.12, 1.7]} c="#FFFFFF" round={0.03} />
    <B p={[0, 1.0, 0.85]} s={[3.6, 0.5, 0.04]} c="#D62828" round={0.01} />
    {[[-1.6, -0.65], [1.6, -0.65], [-1.6, 0.65], [1.6, 0.65]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[0.12, 1.2, 0.12]} c="#8A5A34" round={0.03} />)}
    {[-1.2, -0.4, 0.4, 1.2].map((x) => <mesh key={x} position={[x, 1.33, 0.55]}><cylinderGeometry args={[0.24, 0.24, 0.03, 20]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>)}
    {cheia && <>
      <group position={[0, 1.31, -0.1]}><Peru /></group>
      <group position={[-1.15, 1.31, -0.2]}><Tigela c="#E2C48A" /></group>
      <group position={[1.15, 1.31, -0.25]}><Rabanada /></group>
      <group position={[0.65, 1.31, -0.45]}><Panetone /></group>
      <group position={[-0.6, 1.31, -0.45]}><Tigela c="#F4F1E8" /></group>
    </>}
  </group>
</group>;

export const Fome: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c');
  const euTalk = talking('n', 60, 67);

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const comeu = f >= OP_POP + 2;
      const fly = interpolate(f, [OP_POP, OP_POP + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_FOME} />
          <Hum p={[-1.95, 0.24, -4.1]} r={0.45}><P base={base} ch={C.v3} p={[0, 0, 0]} expr={comeu ? 'feliz' : 'confiante'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0} pose={comeu ? {} : {armL: [-0.35, 0, -0.55], armR: [-0.35, 0, 0.55]}}>
            {comeu && <Boca skin="#E2B48A"><BatataBoca /></Boca>}
          </P></Hum>
          <Hum p={[-0.85, 0.24, -4.0]} r={-0.45}><P base={base} ch={C.v1} p={[0, 0, 0]} expr={comeu ? 'choque' : 'feliz'} face={comeu ? {lookX: -0.6} : {}} blink={blinkAt(f, 6)} pose={{armL: [-1.4, 0, -0.1]}}><Batata cheia={!comeu} /></P></Hum>
          {fly > 0 && fly < 1 && Array.from({length: 6}, (_, i) => {
            const k = Math.min(1, Math.max(0, fly * 1.4 - i * 0.07));
            return <B key={i} p={[-0.55 - 1.2 * k, 1.85 + 0.25 * Math.sin(k * Math.PI) + i * 0.01, -3.6 - 0.15 * k]} r={[0, 0, k * 6 + i]} s={[0.03, 0.2, 0.03]} c="#F5C84C" round={0.01} />;
          })}
          <Hum p={[-1.95, 0.24, -4.1]}><Poof at={OP_POP} p={[0, 1.6, 0.3]} s={0.4} /></Hum>
        </group>
        <Cam f={f} keys={f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
          : [cc(OP_CUT, [-1.35, 2.05, -4.05], 8, 4, 3.8, 34), cc(OP_POP, [-1.4, 2.1, -4.05], 6, 4, 3.5, 34), cc(S.rua[1], [-1.5, 2.2, -4.05], 4, 4, 3.1, 34)]} />
      </>;
    } else if (sc === 'firma') {
      const comeu = f >= POOF_J + 2;
      const keys: CK[] = f < POOF_J + 4 ? [ck(S.firma[0], [0, 2.0, -2.3], 0, 8, 5.2, 36), ck(POOF_J + 4, [0, 2.0, -2.3], 0, 8, 4.8, 36)]
        : f < t(28) - 2 ? [ck(POOF_J + 4, [-1.55, 2.5, -2.1], 24, 3, 2.3, 32), ck(t(28) - 2, [-1.55, 2.52, -2.1], 20, 3, 2.0, 32)]
        : f < t(30) - 2 ? [ck(t(28) - 2, [1.55, 2.48, -2.2], -28, 3, 2.1, 32), ck(t(30) - 2, [1.55, 2.5, -2.2], -24, 3, 1.9, 32)]
        : [ck(t(30) - 2, [-1.55, 2.55, -2.1], 18, 4, 1.9, 32), ck(S.firma[1], [-1.55, 2.6, -2.1], 14, 4, 1.6, 32)];
      scene = <>
        <Luz inside sun={[4, 12, 8]} warm="#F2F6FF" />
        <Escritorio f={f} bolo={!comeu} />
        <P base={base} ch={C.fiel1} p={[-1.55, 0, -2.1]} r={0.55} expr={comeu ? 'nervoso' : 'normal'} face={comeu ? {sweat: 1} : {}} blink={blinkAt(f, 4)}><Cracha />
          {comeu && <Boca skin="#F2C9A0" k={1.15}><group position={[0, -0.2, 0.25]} scale={0.6}><Bolo f={f} /></group></Boca>}</P>
        <P base={base} ch={C.fiel3} p={[1.55, 0, -2.2]} r={-0.55} expr={comeu ? 'choque' : 'sorrisao'} blink={!comeu && blinkAt(f, 2)} pose={HOLD}><Faca /></P>
        <P base={base} ch={C.v2} p={[0.3, 0, -4.2]} r={0.1} expr={comeu ? 'susto' : 'feliz'} blink={blinkAt(f, 6)}><Chapeu /></P>
        <Poof at={POOF_J} p={[-1.4, 1.4, -1.8]} s={0.6} />
        <Poof at={POOF_J} p={[0, 1.0, -2.4]} s={0.5} />
        <Cam f={f} keys={keys} />
      </>;
    } else if (sc === 'churras') {
      const levou = f >= POOF_N + 2;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_FOME} />
          <Hum p={[1.5, 0.24, -4.05]}><Churrasqueira p={[0, 0, 0]} f={f} /></Hum>
          <Hum p={[2.55, 0.24, -3.75]} r={-0.6}><P base={base} ch={C.tio} p={[0, 0, 0]} expr={levou ? 'choque' : 'feliz'} face={levou ? {lookX: -0.6} : {}} blink={blinkAt(f, 2)} pose={HOLD}>
            {!levou ? <group position={[-0.45, 2.3, 1.5]} rotation={[0, Math.PI / 2, 0]}><Picanha /></group> : <B p={[-0.45, 2.3, 1.5]} s={[0.05, 0.05, 1.3]} c="#C9CED6" round={0.01} metal={0.7} />}
          </P></Hum>
          <Hum p={[0.45, 0.24, -3.7]} r={0.45}><P base={base} ch={C.neide} p={[0, 0, 0]} expr={levou ? 'feliz' : 'confiante'} blink={blinkAt(f, 4)}
            talk={talking('n', 32, 37) && false} pose={levou ? {} : {armL: [-0.3, 0, -0.4], armR: [-1.2, 0, 0.3]}}><Bobes />
            {levou && <Boca skin="#E8B48C"><group position={[0.1, 0, 0.1]}><Picanha /></group></Boca>}</P></Hum>
          <Hum p={[3.3, 0.24, -5.1]} r={-0.4}><P base={base} ch={C.v1} p={[0, 0, 0]} expr={levou ? 'susto' : 'feliz'} blink={blinkAt(f, 5)} /></Hum>
          <Hum p={[0.45, 0.24, -3.7]}><Poof at={POOF_N} p={[0, 1.4, 0.3]} s={0.5} /></Hum>
        </group>
        <Cam f={f} keys={f < POOF_N + 4 ? [cc(S.churras[0], [1.5, 1.45, -4.0], 18, 9, 5.6, 36), cc(POOF_N + 4, [1.3, 1.45, -4.0], 12, 8, 5.0, 36)]
          : f < t(41) - 2 ? [cc(POOF_N + 4, [0.45, 1.92, -3.7], 20, 3, 2.3, 32), cc(t(41) - 2, [0.45, 1.94, -3.7], 16, 3, 2.0, 32)]
          : [cc(t(41) - 2, [2.55, 1.9, -3.75], -26, 3, 2.1, 32), cc(S.churras[1], [2.55, 1.92, -3.75], -22, 3, 1.85, 32)]} />
      </>;
    } else if (sc === 'mae' || sc === 'reac') {
      const vazio = sc === 'reac';
      const keys: CK[] = sc === 'mae'
        ? (f < t(53) - 2 ? [ck(S.mae[0], [2.2, 2.45, -1.5], -38, 3, 2.4, 32), ck(t(53) - 2, [2.2, 2.47, -1.5], -34, 3, 2.1, 32)]
          : [ck(t(53) - 2, [0.2, 2.5, -3.0], 0, 10, 6.0, 38), ck(S.mae[1], [0.2, 2.5, -3.0], 0, 10, 5.4, 38)])
        : f < POOF + 20 ? [ck(S.reac[0], [-1.3, 2.45, -3.9], 10, 4, 2.0, 32), ck(POOF + 20, [-1.3, 2.47, -3.9], 8, 4, 1.8, 32)]
        : [ck(POOF + 20, [2.2, 2.45, -1.5], -38, 3, 2.0, 32), ck(S.reac[1], [2.2, 2.47, -1.5], -34, 3, 1.8, 32)];
      scene = <>
        <Luz inside sun={[5, 14, 10]} warm="#FFE6C0" />
        <Ceia f={f} cheia={!vazio} />
        <P base={base} ch={C.vo} p={[-1.3, 0, -3.9]} expr={vazio ? 'choque' : 'sorrisao'} blink={!vazio && blinkAt(f, 1)} pose={HOLD}><Garfo /></P>
        <P base={base} ch={C.tio} p={[1.2, 0, -4.4]} r={-0.2} expr={vazio ? 'susto' : 'feliz'} blink={blinkAt(f, 4)} pose={vazio ? {armR: [-0.3, 0, 0.1]} : HOLD}>{!vazio && <Garfo />}</P>
        <group position={[-2.6, 0, -2.0]} rotation={[0, 0.6, 0]} scale={0.72}>
          <P base={base} ch={C.kid} p={[0, 0, 0]} expr={vazio ? 'sorrisao' : 'feliz'} blink={blinkAt(f, 3)} pose={vazio ? {armR: [-1.6, 0, 0.3]} : {}}><Gorro /></P>
        </group>
        <P base={base} ch={C.mae} p={[2.2, 0, -1.5]} r={-0.7} expr={vazio ? 'bravo' : 'sorrisao'} talk={maeTalk} blink={blinkAt(f, 2)} pose={vazio ? {armL: [0, 0, 0.5], armR: [0, 0, -0.5]} : {armR: [-2.5, 0, 0.3]}}><Gorro /></P>
        <Cam warm f={f} keys={keys} />
      </>;
    } else {
      // sala do sofá: revelação, fala, POOF, explicação
      const pos = f >= POOF + 2;
      const reveal = sc === 'sofa' && f >= t(47) - 2;
      const keys: CK[] = sc === 'sofa'
        ? (reveal ? [ck(t(47) - 2, [0, 2.35, -1.95], 0, 6, 2.2, 32), ck(t(47) + 6, [0, 1.6, -2.0], 22, 12, 5.0, 40), ck(S.sofa[1], [0, 1.6, -2.0], 26, 12, 5.4, 40)]
          : [ck(S.sofa[0], [0, 2.45, -1.95], -6, 3, 2.1, 32), ck(t(47) - 2, [0, 2.47, -1.95], 0, 3, 1.8, 32)])
        : sc === 'fala' ? [ck(S.fala[0], [0, 2.4, -1.95], 8, 4, 2.4, 32), ck(POOF, [0, 2.45, -1.95], 4, 3, 1.9, 32)]
        : sc === 'fim' ? [ck(POOF, [0, 1.9, -1.9], 0, 8, 5.6, 38), ck(S.fim[1], [0, 1.9, -1.9], 0, 8, 5.0, 38)]
        : [ck(S.explico[0], [0, 2.45, -1.7], 6, 4, 2.6, 32), ck(FOME_DURATION, [0, 2.47, -1.7], 2, 3, 2.1, 32)];
      const bk = pos ? interpolate(f, [POOF, POOF + 8], [1.0, 1.75], {extrapolateRight: 'clamp'}) : 1.0;
      const ex = sc === 'sofa' ? 'confiante' : sc === 'fala' ? 'dor' : 'nervoso';
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
        <SalaSofa />
        <P base={base} ch={C.euF} p={[0, 0.1, -1.95]} expr={ex} oculos={sc === 'sofa'} face={sc !== 'sofa' ? {sweat: 1} : {}} talk={euTalk} blink={blinkAt(f, 9)}
          pose={{legL: [-1.45, 0, 0.2], legR: [-1.45, 0, -0.2], armL: sc === 'sofa' ? [-0.6, 0, -0.9] : [-0.3, 0, -0.7], armR: sc === 'sofa' ? [-0.6, 0, 0.9] : [-0.3, 0, 0.7]}}>
          <Barriga k={bk} />
          {pos && <Boca skin="#C68B5E" k={1.3}><B p={[0.05, -0.02, 0.1]} r={[1.4, 0, 0.3]} s={[0.12, 0.32, 0.12]} c="#A0521E" round={0.06} /></Boca>}
          {pos && <group position={[0, 1.6, 1.0]} scale={0.8}><Peru /></group>}
          {pos && <group position={[0.1, 2.95, 0]} scale={0.8}><Panetone /></group>}
        </P>
        {pos && <group position={[0.7, 1.25, -1.6]}><Tigela c="#E2C48A" /></group>}
        {pos && <group position={[-0.8, 1.25, -1.6]}><Rabanada /></group>}
        <Poof at={POOF} p={[0, 0.8, -1.7]} s={1.2} />
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('fome/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'NÃO TÔ\nCOM FOME'} />
      <Bolha at={S.firma[0] + 4} until={POOF_J} x={80} y={380} tail="l" r={-4} text={'TÔ SEM FOME,\nOBRIGADO'} />
      <Bolha at={S.churras[0] + 4} until={POOF_N} x={60} y={380} tail="l" r={-4} text={'SÓ VIM\nDAR UM OI'} />
      {[OP_POP, POOF_J, POOF_N].map((a) => <Stamp key={a} at={a + 2} until={a + 30} x={540} y={300} text="COMEU!" color="#E5484D" size={140} r={-6} />)}
      <Stamp at={POOF + 2} until={S.fim[1] + 28} x={540} y={300} text="COMEU TUDO!" color="#E5484D" size={120} r={-6} />
      {f >= t(50) && f < S.sofa[1] && <Big2 at={t(50)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      {[OP_POP, POOF_J, POOF_N, POOF].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
