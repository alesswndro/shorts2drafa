import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/navolta/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0} from '../tochegando/TC';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const NAV_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_NAV = 'AVISO:\n"NA VOLTA A GENTE COMPRA"\n= NUNCA VOLTA';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const MAE_END = sec(W[46].end + 0.1);
const RR = 9; // raio da rotatória

const S = {
  op: [0, cut(9)], giro: [cut(9), cut(17)], jef: [cut(17), cut(30)], nunca: [cut(30), cut(38)], pede: [cut(38), cut(42)],
  mae: [cut(42), MAE_END], loop: [MAE_END, t(47) - 2], explico: [t(47) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 8, 'QUEM FALA "NA VOLTA A GENTE COMPRA"...', {2: Y, 3: Y, 4: Y, 5: Y, 6: Y}], [9, 10, undefined, {0: R, 1: R}],
  [11, 16, undefined, {5: Y}], [17, 20, undefined, {3: Y}], [21, 25, undefined, {4: R}], [26, 29],
  [30, 37, undefined, {3: Y}], [38, 41, undefined, {3: Y}], [42, 46], [47, 48],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euN: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  maeN: {o: {skin: '#B97A50', top: {kind: 'listrada', c: '#2BA59A', c2: '#F4F1E8'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#6B3A2A'}}, h: {style: 'coque', c: '#3A2418'}},
  jefN: {o: {skin: '#E2B48A', top: {kind: 'camiseta', c: '#3DBF6B', logo: '9', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B2733', shoes: '#F2F2F2'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
  paiN: {o: {skin: '#E2B48A', top: {kind: 'regata', c: '#F4F4F4'}, bottom: {kind: 'bermuda', c: '#E5A23D', shoes: '#1A1A1A'}}, h: {style: 'raspado', c: '#3A2A1A'}},
};
export const SENTA = {legL: [-1.45, 0, 0.2] as V3, legR: [-1.45, 0, -0.2] as V3};
export const DIRIGE = {...SENTA, armL: [-1.2, 0, -0.15] as V3, armR: [-1.2, 0, 0.15] as V3};

// ---------- props ----------
export const Barba: React.FC<{c: string; long?: number}> = ({c, long = 1}) => <group>
  <B p={[0, 2.05, 0.36]} s={[0.78, 0.55, 0.16]} c={c} round={0.08} />
  <B p={[0, 2.0 - 0.3 * long, 0.38]} s={[0.55, 0.3 + 0.3 * long, 0.14]} c={c} round={0.08} />
</group>;
const Vidro: React.FC<{p: V3; s: V3; r?: V3}> = ({p, s, r = [0, 0, 0]}) => <mesh position={p} rotation={r}>
  <boxGeometry args={s} /><meshStandardMaterial color="#BFE6FF" transparent opacity={0.18} roughness={0.05} depthWrite={false} />
</mesh>;
/** carro em painéis (dá pra filmar por dentro); frente = +z */
export const Carro: React.FC<{c: string; spin?: number; children?: React.ReactNode; teto?: React.ReactNode}> = ({c, spin = 0, children, teto}) => <group>
  <B p={[0, 0.45, 0]} s={[3.4, 0.12, 6.4]} c="#2B2733" round={0.03} />
  {[-1, 1].map((sd) => <B key={sd} p={[sd * 1.7, 1.05, -0.1]} s={[0.12, 1.2, 4.4]} c={c} round={0.05} />)}
  <B p={[0, 1.0, 2.65]} s={[3.4, 1.1, 1.3]} c={c} round={0.2} />
  <B p={[0, 1.0, -2.8]} s={[3.4, 1.1, 0.95]} c={c} round={0.2} />
  {[-1.1, 1.1].map((x) => <B key={x} p={[x, 1.05, 3.31]} s={[0.6, 0.3, 0.05]} c="#FFF6D6" emissive="#FFF0B0" ei={0.6} round={0.04} shadow={false} />)}
  {[-1.2, 1.2].map((x) => <B key={x} p={[x, 1.15, -3.28]} s={[0.5, 0.25, 0.05]} c="#E5484D" emissive="#E5484D" ei={0.5} round={0.04} shadow={false} />)}
  <B p={[0, 1.55, 1.95]} s={[3.2, 0.35, 0.5]} c="#2B2733" round={0.05} />
  <mesh position={[0.7, 1.95, 1.55]} rotation={[0.5, 0, 0]}><torusGeometry args={[0.3, 0.05, 8, 20]} /><meshStandardMaterial color="#1A1A22" roughness={0.5} /></mesh>
  {[0.7, -0.7].map((x) => <group key={x}><B p={[x, 0.85, 0.35]} s={[1.2, 0.5, 1.0]} c="#4A4D55" round={0.1} /><B p={[x, 1.45, -0.15]} s={[1.2, 1.1, 0.25]} c="#4A4D55" round={0.1} /></group>)}
  <B p={[0, 0.85, -1.45]} s={[3.0, 0.5, 1.0]} c="#4A4D55" round={0.1} />
  <B p={[0, 1.6, -1.95]} s={[3.0, 1.4, 0.25]} c="#4A4D55" round={0.1} />
  {[[1.62, 2.0], [-1.62, 2.0], [1.62, -2.3], [-1.62, -2.3]].map(([x, z], i) => <B key={i} p={[x, 2.45, z]} s={[0.12, 1.75, 0.12]} c={c} round={0.04} />)}
  <B p={[0, 3.35, -0.15]} s={[3.4, 0.12, 4.5]} c={c} round={0.05} />
  <Vidro p={[0, 2.45, 2.05]} s={[3.2, 1.7, 0.04]} r={[-0.25, 0, 0]} />
  {[-1, 1].map((sd) => <Vidro key={sd} p={[sd * 1.7, 2.5, -0.15]} s={[0.04, 1.6, 4.2]} />)}
  <Vidro p={[0, 2.45, -2.33]} s={[3.2, 1.7, 0.04]} />
  {[[1.75, 2.1], [-1.75, 2.1], [1.75, -2.1], [-1.75, -2.1]].map(([x, z], i) => <group key={i} position={[x, 0.5, z]} rotation={[spin, 0, Math.PI / 2]}>
    <mesh><cylinderGeometry args={[0.5, 0.5, 0.35, 20]} /><meshStandardMaterial color="#1E1E24" roughness={0.7} /></mesh>
    <B p={[0, 0, 0]} s={[0.55, 0.37, 0.12]} c="#C9CED6" round={0.03} metal={0.5} />
  </group>)}
  {children}
  {teto && <group position={[0, 3.42, -0.15]}>{teto}</group>}
</group>;
export const Prancha: React.FC = () => <group>
  <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.7, 3.6, 0.12]}><sphereGeometry args={[1, 20, 10]} /><meshStandardMaterial color="#FFD23F" roughness={0.4} /></mesh>
  <mesh position={[0.9, 0.15, 0.9]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.55, 0.22, 10, 20]} /><meshStandardMaterial color="#FF6FA3" roughness={0.4} /></mesh>
</group>;
const Arvore: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => <group position={p} scale={s}>
  <B p={[0, 1.2, 0]} s={[0.35, 2.4, 0.35]} c="#6B3F22" round={0.06} />
  <mesh position={[0, 3.2, 0]} castShadow><sphereGeometry args={[1.4, 14, 10]} /><meshStandardMaterial color="#3E9B55" roughness={0.85} /></mesh>
</group>;
const Casinha: React.FC<{p: V3; r: number; c: string; roof: string}> = ({p, r, c, roof}) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, 2, 0]} s={[5, 4, 4]} c={c} round={0.08} />
  <mesh position={[0, 4.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.9, 1.9, 4]} /><meshStandardMaterial color={roof} roughness={0.8} /></mesh>
  <B p={[0, 1.2, 2.02]} s={[1.1, 2.2, 0.05]} c="#8A5A34" round={0.02} />
</group>;
/** rotatória com sorveteria do lado */
export const Rotatoria: React.FC<{f: number; night: number}> = ({f, night}) => <group>
  <fog attach="fog" args={[night > 0.5 ? '#1E2448' : '#D6EEFF', 40, 110]} />
  <B p={[0, -0.06, 0]} s={[140, 0.1, 140]} c="#7DBB5C" round={0.02} rough={1} shadow={false} />
  <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[RR - 2.3, RR + 2.3, 72]} /><meshStandardMaterial color="#4A4D55" roughness={0.9} /></mesh>
  {Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2; return <B key={i} p={[Math.sin(a) * RR, 0.03, Math.cos(a) * RR]} r={[0, a, 0]} s={[0.12, 0.02, 0.9]} c="#FFFFFF" round={0.01} shadow={false} />; })}
  <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[RR - 2.3, RR - 2.3, 0.3, 64]} /><meshStandardMaterial color="#8CCB6E" roughness={0.9} /></mesh>
  <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[RR - 2.2, RR - 2.2, 0.28, 64, 1, true]} /><meshStandardMaterial color="#FFFFFF" roughness={0.6} side={THREE.DoubleSide} /></mesh>
  <Arvore p={[0, 0.3, 0]} s={1.4} />
  <group position={[2.5, 0.3, 2.5]}>
    <B p={[0, 1.4, 0]} s={[0.14, 2.8, 0.14]} c="#9AA1AB" round={0.04} metal={0.5} />
    <Placa p={[0, 3.0, 0.1]} w={2.4} h={0.9} text="↺ RETORNO" bg="#2E6A8E" fg="#FFFFFF" frame="#FFFFFF" r={[0, 0.8, 0]} />
  </group>
  <B p={[0, 0.0, RR + 2.3 + 20]} s={[4.6, 0.05, 40]} c="#4A4D55" round={0.01} shadow={false} />
  <B p={[RR + 2.3 + 20, 0.0, 0]} s={[40, 0.05, 4.6]} c="#4A4D55" round={0.01} shadow={false} />
  <B p={[-(RR + 2.3 + 20), 0.0, 0]} s={[40, 0.05, 4.6]} c="#4A4D55" round={0.01} shadow={false} />
  {/* sorveteria */}
  <group position={[-6.5, 0, 15.5]} rotation={[0, 0.5, 0]}>
    <B p={[0, 1.8, 0]} s={[5, 3.6, 3.4]} c="#FFC2D6" round={0.1} />
    <B p={[0, 1.6, 1.72]} s={[3.2, 1.6, 0.06]} c="#BFE6FF" emissive="#BFE6FF" ei={0.3} round={0.02} />
    {Array.from({length: 6}, (_, i) => <B key={i} p={[-2.1 + i * 0.84, 3.3, 2.1]} s={[0.84, 0.12, 0.9]} r={[0.35, 0, 0]} c={i % 2 ? '#FFFFFF' : '#FF6FA3'} round={0.03} />)}
    <Placa p={[0, 4.3, 1.4]} w={4.2} h={0.9} text="SORVETERIA" bg="#FFFFFF" fg="#E52A78" frame="#E52A78" />
    <group position={[1.6, 5.0, 0.6]}>
      <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.6, 1.8, 18]} /><meshStandardMaterial color="#D9A25A" roughness={0.8} /></mesh>
      <mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.7, 18, 14]} /><meshStandardMaterial color="#FF9EC4" roughness={0.5} /></mesh>
      <mesh position={[0, 1.7, 0]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color="#E5484D" roughness={0.3} /></mesh>
    </group>
  </group>
  {[[-22, 14, 0.6, '#A8D8EA', '#3E6FA8'], [20, 16, -0.6, '#FFE29A', '#B5462E'], [-20, -18, 2.4, '#B8E0B0', '#2F7D5B'], [22, -18, -2.4, '#D7C0F0', '#6A4C93']].map(([x, z, r, c, rf], i) =>
    <Casinha key={i} p={[x as number, 0, z as number]} r={r as number} c={c as string} roof={rf as string} />)}
  {[[-14, 9], [14, 8], [-12, -12], [13, -13], [5, 22], [-16, 24]].map(([x, z], i) => <Arvore key={i} p={[x, 0, z]} s={0.9 + (i % 3) * 0.15} />)}
  {Array.from({length: 4}, (_, i) => <mesh key={i} position={[-30 + i * 22, 22 + (i % 2) * 3, -40]} scale={[3, 1, 1.5]}><sphereGeometry args={[2, 12, 8]} /><meshStandardMaterial color="#FFFFFF" roughness={1} emissive="#FFFFFF" emissiveIntensity={night > 0.5 ? 0 : 0.2} /></mesh>)}
</group>;
/** estrada reta passando (cenas dentro do carro) */
const Estrada: React.FC<{f: number}> = ({f}) => {
  const L = 84, v = 0.9;
  const z = (i: number, gap: number) => ((((i * gap - f * v) % L) + L) % L) - L / 2;
  return <group>
    <fog attach="fog" args={['#D6EEFF', 30, 70]} />
    <B p={[0, -0.06, 0]} s={[120, 0.1, 120]} c="#7DBB5C" round={0.02} rough={1} shadow={false} />
    <B p={[0, 0.0, 0]} s={[8, 0.05, 120]} c="#4A4D55" round={0.01} shadow={false} />
    {Array.from({length: 14}, (_, i) => <B key={i} p={[-2.0, 0.04, z(i, 6)]} s={[0.15, 0.02, 2.2]} c="#FFFFFF" round={0.01} shadow={false} />)}
    {Array.from({length: 7}, (_, i) => <Arvore key={i} p={[i % 2 ? 7 : -7.5, 0, z(i, 12)]} s={1 + (i % 3) * 0.2} />)}
    {Array.from({length: 4}, (_, i) => <group key={i} position={[i % 2 ? -5.8 : 5.8, 0, z(i, 21) + 5]}>
      <B p={[0, 2.5, 0]} s={[0.2, 5, 0.2]} c="#3A3D45" round={0.05} metal={0.4} />
    </group>)}
    {[-40, -10, 20].map((x, i) => <mesh key={i} position={[x, 16, -45]} scale={[3, 1, 1.5]}><sphereGeometry args={[2, 12, 8]} /><meshStandardMaterial color="#FFFFFF" roughness={1} emissive="#FFFFFF" emissiveIntensity={0.2} /></mesh>)}
  </group>;
};
/** posição na rotatória: ângulo → [x, z, rotY] */
export const naRot = (a: number): [number, number, number] => [Math.sin(a) * RR, Math.cos(a) * RR, a + Math.PI / 2];
const Volta: React.FC<{n: number; show: boolean}> = ({n, show}) => !show ? null : <div style={{position: 'absolute', right: 40, top: 120, transform: 'rotate(3deg)', background: '#1A1A22', border: '8px solid #FFD23F', borderRadius: 18, padding: '6px 26px', fontFamily: F2, fontSize: 64, color: '#FFD23F', whiteSpace: 'nowrap'}}>VOLTA Nº {n.toLocaleString('pt-BR')}</div>;

export const NaVolta: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c');
  const euTalk = talking('n', 38, 41) || talking('n', 47, 48);

  // nosso carro: parado na sorveteria → entra na rotatória e roda
  const aNosso = f < OP_POP + 10 ? 0 : (f - OP_POP - 10) * 0.075;
  const aLoop = (f - MAE_END) * 0.26;
  const aJef = 0.25 + (f - t(27) - 12) * 0.04;
  const night = sc === 'loop' ? (Math.floor((f - MAE_END) / 14) % 2) : 0;
  let voltaN = 0;
  if (sc === 'op' && f >= OP_POP + 10) voltaN = Math.floor(aNosso / (Math.PI * 2)) + 1;
  if (sc === 'giro') voltaN = Math.floor(aNosso / (Math.PI * 2)) + 1;
  if (sc === 'loop') voltaN = Math.round(interpolate(f, [MAE_END, S.loop[1]], [1, 8432], {easing: (x) => x * x * x}));

  let scene: React.ReactNode = null;
  if (base) {
    const nosso = (pose: 'dirige' | 'feliz' | 'loop', barba = false) => <Carro c="#2B9FE6" spin={-f * 0.4}>
      <P base={base} ch={C.maeN} p={[0.7, 0.55, 0.35]} expr={pose === 'loop' ? 'feliz' : 'confiante'} talk={maeTalk} blink={blinkAt(f, 2)} pose={DIRIGE} />
      <P base={base} ch={C.euN} p={[-0.6, 0.55, -1.45]} expr={pose === 'loop' ? 'choque' : 'feliz'} blink={blinkAt(f, 5)} pose={SENTA}>{barba && <Barba c="#1E1A22" />}</P>
    </Carro>;
    const jefCarro = <Carro c="#FF8A3D" spin={-f * 0.4} teto={<Prancha />}>
      <P base={base} ch={C.paiN} p={[0.7, 0.55, 0.35]} expr="feliz" blink={blinkAt(f, 3)} pose={DIRIGE}><Barba c="#3A2A1A" long={1.6} /></P>
      <P base={base} ch={C.jefN} p={[-0.7, 0.55, -1.45]} r={-0.5} expr="sorrisao" blink={blinkAt(f, 6)} pose={{...SENTA, armR: [-2.7 + Math.sin(f / 2.5) * 0.3, 0, 0.6]}}><Barba c="#3A2A1A" long={1.2} /></P>
    </Carro>;
    if (sc === 'op' && f < OP_CUT) {
      scene = <>
        <Luz />
        <group scale={K}><Cidade placa={PLACA_NAV} /></group>
        <Cam f={f} keys={[cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]} />
      </>;
    } else if (sc === 'op' || sc === 'giro' || sc === 'jef' || sc === 'loop') {
      let nossoPos: [number, number, number];
      if (sc === 'loop') nossoPos = naRot(aLoop);
      else if (f < OP_POP) nossoPos = [0, 13.5, Math.PI];
      else if (f < OP_POP + 10) { const k = (f - OP_POP) / 10; nossoPos = [0, 13.5 - k * 4.5, Math.PI - k * Math.PI / 2]; }
      else nossoPos = naRot(aNosso);
      const jp = naRot(sc === 'loop' ? aLoop + Math.PI : aJef);
      const keys: CK[] = sc === 'op'
        ? (f < OP_POP + 8 ? [ck(OP_CUT, [0, 2.0, 13.3], 66, 8, 7.0, 36), ck(OP_POP + 8, [0, 2.0, 13.0], 60, 8, 7.4, 36)]
          : [ck(OP_POP + 8, [0, 1.0, 4], 20, 30, 18, 40), ck(S.op[1], [0, 1.0, 2], 16, 34, 20, 40)])
        : sc === 'giro' ? [ck(S.giro[0], [0, 1.0, 2], 16, 34, 20, 40), ck(S.giro[1], [0, 1.0, 0], 8, 42, 22, 40)]
        : sc === 'jef' ? (f < t(26) - 2 ? [ck(S.jef[0], [0, 1.0, 0], -20, 30, 22, 40), ck(t(26) - 2, [0, 1.0, 0], -30, 30, 20, 40)]
          : [ck(t(26) - 2, [Math.sin(0.25) * RR, 2.2, Math.cos(0.25) * RR], 30, 14, 9.0, 38), ck(S.jef[1], [Math.sin(0.45) * RR, 2.2, Math.cos(0.45) * RR], 40, 14, 8.4, 38)])
        : [ck(S.loop[0], [0, 1.0, 0], 0, 50, 24, 40), ck(S.loop[1], [0, 1.0, 0], 30, 50, 26, 40)];
      scene = <>
        <Luz night={night > 0.5} sun={sc === 'jef' ? [-14, 9, 10] : [12, 18, 10]} warm={sc === 'jef' ? '#FFC98A' : '#FFF1D6'} />
        <Rotatoria f={f} night={night} />
        {sc !== 'jef' && <group position={[nossoPos[0], 0, nossoPos[1]]} rotation={[0, nossoPos[2], 0]}>{nosso(sc === 'loop' ? 'loop' : 'dirige')}</group>}
        {(sc === 'jef' || sc === 'loop' || sc === 'giro') && <group position={[jp[0], 0, jp[1]]} rotation={[0, jp[2], 0]}>{jefCarro}</group>}
        <Cam f={f} keys={keys} />
      </>;
    } else {
      // dentro do carro, estrada passando
      const keys: CK[] = sc === 'nunca' ? [ck(S.nunca[0], [-0.6, 2.4, -1.45], -10, 8, 2.6, 50), ck(S.nunca[1], [-0.6, 2.42, -1.45], -6, 8, 2.3, 50)]
        : sc === 'pede' ? [ck(S.pede[0], [-0.3, 2.4, -1.0], -12, 8, 2.8, 50), ck(S.pede[1], [-0.3, 2.42, -1.0], -8, 8, 2.5, 50)]
        : sc === 'mae' ? [ck(S.mae[0], [0.7, 2.55, 0.35], -10, 4, 2.6, 50), ck(S.mae[1], [0.7, 2.57, 0.35], -16, 4, 2.3, 50)]
        : [ck(S.explico[0], [-0.6, 2.35, -1.45], -8, 8, 2.5, 50), ck(NAV_DURATION, [-0.6, 2.37, -1.45], -4, 8, 2.2, 50)];
      const ex = sc === 'explico';
      scene = <>
        <Luz sun={ex ? [-14, 8, 10] : [12, 18, 10]} warm={ex ? '#FFB880' : '#FFF1D6'} />
        <Estrada f={f} />
        <pointLight position={[0, 3.0, -0.6]} intensity={2} distance={5} color="#FFF1D6" />
        <Carro c="#2B9FE6" spin={-f * 0.4}>
          <P base={base} ch={C.maeN} p={[0.7, 0.55, 0.35]} r={sc === 'mae' ? -0.35 : 0} expr={sc === 'mae' ? 'desconfiado' : ex ? 'feliz' : 'normal'} talk={maeTalk} blink={blinkAt(f, 2)} pose={sc === 'mae' ? {...SENTA, armL: [-1.2, 0, -0.15], armR: [-0.2, 0, 0.15]} : DIRIGE} />
          <P base={base} ch={C.euN} p={[sc === 'pede' ? -0.3 : -0.6, 0.55, sc === 'pede' ? -1.0 : -1.45]} expr={sc === 'nunca' ? 'confiante' : sc === 'pede' ? 'feliz' : ex ? 'sono' : 'triste'}
            oculos={sc === 'nunca'} talk={euTalk} blink={!ex && blinkAt(f, 7)}
            pose={sc === 'nunca' ? {...SENTA, armL: [-1.2, 0, -0.9], armR: [-1.2, 0, 0.9]} : sc === 'pede' ? {...SENTA, armR: [-1.3, 0, -0.2]} : SENTA}>
            {ex && <Barba c="#1E1A22" long={1.4} />}
          </P>
        </Carro>
        <Cam f={f} keys={keys} />
      </>;
    }
  }

  const bg = night > 0.5 ? 'linear-gradient(180deg, #0E1230 0%, #24306A 60%, #3A4A8A 100%)'
    : sc === 'jef' || sc === 'explico' ? 'linear-gradient(180deg, #FF9A5A 0%, #FFC98A 50%, #FFE6C0 80%)'
    : 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)';
  return (
    <AbsoluteFill style={{background: bg, fontFamily: F2}}>
      <Audio src={staticFile('navolta/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'NA VOLTA A\nGENTE COMPRA'} />
      <Stamp at={OP_POP + 2} until={OP_POP + 34} x={540} y={300} text="NUNCA VOLTA!" color="#E5484D" size={120} r={-6} />
      <Volta n={voltaN} show={voltaN > 0} />
      {f >= t(25) && f < t(26) - 2 && <Big2 at={t(25)} top={320} size={200} color="#fff" shadow={P2.cyan}>2019</Big2>}
      {f >= t(33) && f < S.nunca[1] && <Big2 at={t(33)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      <Stamp at={MAE_END + 4} until={S.loop[1]} x={540} y={300} text="NUNCA VOLTA!" color="#E5484D" size={120} r={-6} />
      {[OP_POP, MAE_END].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
