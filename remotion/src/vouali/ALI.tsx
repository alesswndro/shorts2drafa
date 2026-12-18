import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/vouali/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0, Poof} from '../tochegando/TC';
import {Sala} from '../fome/FOME';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const ALI_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_ALI = 'AVISO:\n"VOU ALI"\n= VAI PRO ALI';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const POOF = sec(W[41].end) - 1;
const CHEGA = POOF + 16;

const S = {
  rua: [0, cut(9)], ali1: [cut(9), cut(18)], pai: [cut(18), cut(27)], chave: [cut(27), cut(33)], maeq: [cut(33), cut(37)],
  porta: [cut(37), POOF + 16], ali2: [POOF + 16, t(51) - 2], explico: [t(51) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 8, 'QUEM FALA "VOU ALI E JÁ VOLTO"...', {2: Y, 3: Y, 4: Y, 5: Y, 6: Y}], [9, 11, undefined, {2: R}], [12, 14], [15, 17, undefined, {1: R, 2: R}],
  [18, 21, undefined, {3: Y}], [22, 26, undefined, {2: Y, 4: R}], [27, 32, undefined, {3: Y}], [33, 36],
  [37, 41, undefined, {1: Y}], [42, 43], [44, 47, undefined, {3: Y}], [48, 50, undefined, {2: R}], [51, 52],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euA: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  maeA: {o: {skin: '#B97A50', top: {kind: 'listrada', c: '#2BA59A', c2: '#F4F1E8'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#6B3A2A'}}, h: {style: 'coque', c: '#3A2418'}},
  pai: {o: {skin: '#E2B48A', top: {kind: 'regata', c: '#E8E2D0'}, bottom: {kind: 'bermuda', c: '#6B7480', shoes: '#1A1A1A'}}, h: {style: 'raspado', c: '#9A9AA6'}},
};
const HOLD = {armR: [-1.75, 0, 0.1] as V3};
export const SENTA = {legL: [-1.45, 0, 0.2] as V3, legR: [-1.45, 0, -0.2] as V3};

// ---------- props ----------
const Bar: React.FC = () => <group>
  <B p={[0, 0.6, 0]} s={[3.4, 1.2, 0.9]} c="#E5A23D" round={0.05} />
  <B p={[0, 1.25, 0.05]} s={[3.6, 0.1, 1.1]} c="#8A5A34" round={0.03} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 2.3, -0.3]} s={[0.12, 2.2, 0.12]} c="#8A5A34" round={0.03} />)}
  <Placa p={[0, 3.6, -0.3]} w={3.6} h={0.9} text="BAR DO ZÉ" bg="#FFD23F" fg="#C0392B" frame="#8A5A34" />
  {[-0.9, -0.6, 1.0].map((x, i) => <B key={x} p={[x, 1.55, 0.1]} s={[0.14, 0.5, 0.14]} c={i === 2 ? '#3DBF6B' : '#8A4A1E'} round={0.05} />)}
</group>;
const Chinelo: React.FC<{f: number}> = ({f}) => {
  const k = interpolate(f, [OP_POP, OP_POP + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (f < OP_POP) return null;
  const y = 1.6 * (1 - k * k) + 0.04;
  return <group position={[0.3, y, 0.3]} rotation={[k < 1 ? f * 0.5 : 0, k < 1 ? f * 0.35 : 0.6, 0]}>
    <B p={[0, 0, 0]} s={[0.32, 0.06, 0.8]} c="#2B9FE6" round={0.03} />
    <B p={[0, 0.07, 0.15]} s={[0.3, 0.05, 0.05]} c="#FFFFFF" round={0.02} />
  </group>;
};
const Cadeira: React.FC<{p: V3; r?: number; c?: string}> = ({p, r = 0, c = '#2B9FE6'}) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0.85, 0]} s={[0.95, 0.1, 0.9]} c={c} round={0.04} />
  <B p={[0, 1.45, -0.45]} s={[0.95, 1.1, 0.08]} c={c} round={0.04} />
  {[[-0.4, -0.38], [0.4, -0.38], [-0.4, 0.38], [0.4, 0.38]].map(([x, z], i) => <B key={i} p={[x, 0.42, z]} s={[0.06, 0.84, 0.06]} c="#B8BEC8" round={0.02} metal={0.4} />)}
</group>;
const Senha: React.FC<{n: string}> = ({n}) => <group position={[4.2, 5.0, -5.85]}>
  <B p={[0, 0, 0]} s={[2.6, 1.4, 0.2]} c="#1A1A22" round={0.06} />
  <Placa p={[0, 0, 0.14]} w={2.3} h={1.1} text={`SENHA\n${n}`} bg="#2A0A0A" fg="#FF3B30" frame="#1A1A22" />
</group>;
const Dominos: React.FC = () => <group>
  {Array.from({length: 9}, (_, i) => <group key={i} position={[-0.6 + (i % 5) * 0.28, 0.02, -0.15 + Math.floor(i / 5) * 0.32]} rotation={[0, (i % 3) * 0.6, 0]}>
    <B p={[0, 0, 0]} s={[0.12, 0.04, 0.24]} c="#F4F1E8" round={0.015} />
    <B p={[0, 0.022, 0.06]} s={[0.035, 0.005, 0.035]} c="#1A1A22" round={0.01} shadow={false} />
    <B p={[0, 0.022, -0.06]} s={[0.035, 0.005, 0.035]} c="#1A1A22" round={0.01} shadow={false} />
  </group>)}
</group>;
const Teia: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => <group position={p} scale={s}>
  {[0, 1, 2, 3].map((i) => <B key={i} p={[0, 0, 0]} r={[0, 0, i * 0.785]} s={[0.9, 0.012, 0.012]} c="#F4F4F4" round={0.004} shadow={false} />)}
  {[0.15, 0.3, 0.45].map((r) => <mesh key={r}><torusGeometry args={[r, 0.006, 4, 8]} /><meshStandardMaterial color="#F4F4F4" /></mesh>)}
</group>;
export const Ticket: React.FC = () => <group position={[-0.45, 2.3, 1.15]}><B p={[0, 0, 0]} s={[0.3, 0.42, 0.02]} c="#FFFFFF" round={0.01} /><B p={[0, 0.08, 0.012]} s={[0.22, 0.05, 0.005]} c="#E5484D" round={0.005} shadow={false} /></group>;
const Chave: React.FC<{f: number}> = ({f}) => <group position={[-0.45, 2.25, 1.15]} rotation={[0, 0, Math.sin(f / 3) * 0.5]}>
  <mesh><torusGeometry args={[0.09, 0.018, 6, 16]} /><meshStandardMaterial color="#C9CED6" metalness={0.7} roughness={0.3} /></mesh>
  {[-0.3, 0.3].map((a) => <B key={a} p={[Math.sin(a) * 0.16, -0.16, 0]} r={[0, 0, a]} s={[0.05, 0.2, 0.015]} c="#E5C15A" round={0.01} metal={0.7} />)}
</group>;

/** o Ali: sala de espera cinza, névoa, cadeiras, senha, todo mundo esperando */
export const OAli: React.FC<{f: number}> = ({f}) => <group>
  <fog attach="fog" args={['#B8BCC6', 9, 26]} />
  <B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#9AA0AA" round={0.02} rough={0.9} />
  {Array.from({length: 8}, (_, i) => <B key={i} p={[-14 + i * 4, 0.005, 0]} s={[0.04, 0.01, 30]} c="#8A909A" round={0.005} shadow={false} />)}
  <B p={[0, 7, -6]} s={[30, 14, 0.2]} c="#C9CDD4" round={0.02} rough={0.95} />
  {[-9, 9].map((x) => <B key={x} p={[x, 7, 6]} s={[0.2, 14, 24]} c="#BFC3CB" round={0.02} rough={0.95} />)}
  <Placa p={[-1.6, 5.1, -5.85]} w={5.6} h={1.4} text={'BEM-VINDO AO ALI\nPOPULAÇÃO: TODO MUNDO'} bg="#FFFFFF" fg="#3A3D45" frame="#6B7480" />
  <Senha n="Nº 000001" />
  <Teia p={[-6.5, 6.2, -5.85]} s={1.4} /><Teia p={[6.8, 6.4, -5.85]} s={1.0} />
  <B p={[7.2, 1.2, -5.4]} s={[1.0, 2.4, 0.8]} c="#5A606E" round={0.05} />
  <B p={[7.2, 1.5, -4.98]} s={[0.7, 1.2, 0.05]} c="#9FD3F2" emissive="#7FC4F0" ei={0.2} round={0.02} />
  {[-3.6, 1.6].map((z) => Array.from({length: 9}, (_, i) => <Cadeira key={`${z}${i}`} p={[-5.6 + i * 1.15, 0, z]} />))}
  {/* névoa baixa no chão */}
  {Array.from({length: 7}, (_, i) => <mesh key={i} position={[-6 + i * 2.1 + Math.sin(f / 40 + i) * 0.4, 0.15, -1 + (i % 3) * 1.4]} scale={[2.2, 0.35, 1.3]}>
    <sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#E8EAEE" transparent opacity={0.45} roughness={1} depthWrite={false} />
  </mesh>)}
  {/* mesa de dominó */}
  <group position={[-2.2, 0, 4.0]}>
    <B p={[0, 1.15, 0]} s={[1.6, 0.08, 1.2]} c="#3A7D4F" round={0.03} />
    <B p={[0, 0.57, 0]} s={[0.14, 1.14, 0.14]} c="#5A606E" round={0.03} />
    <group position={[0, 1.2, 0]}><Dominos /></group>
    {[-1.2, 1.2].map((x) => <B key={x} p={[x, 0.42, 0]} s={[0.6, 0.84, 0.6]} c="#E5A23D" round={0.06} />)}
  </group>
</group>;
/** figurantes sentados esperando */
export const FILA: [string, number, number, string][] = [['v1', -5.6, -3.6, 'sono'], ['neide', -3.3, -3.6, 'triste'], ['fiel1', -1.0, -3.6, 'sono'], ['v2', 1.3, -3.6, 'normal'], ['vo', 3.6, -3.6, 'sono'],
  ['fiel2', -4.45, 1.6, 'triste'], ['v3', 0.15, 1.6, 'sono'], ['fiel3', 2.45, 1.6, 'triste']];

const SofaA: React.FC = () => <group position={[-1.5, 0, -2.45]}>
  <B p={[0, 0.55, 0]} s={[3.2, 0.7, 1.2]} c="#B5446E" round={0.14} />
  <B p={[0, 1.4, -0.48]} s={[3.2, 1.3, 0.35]} c="#A33A62" round={0.14} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 0.95, 0]} s={[0.35, 0.9, 1.2]} c="#A33A62" round={0.14} />)}
</group>;
const Casa: React.FC<{aberta: boolean}> = ({aberta}) => <group>
  <Sala wall="#E9D8C0" floor="#C9A27A" />
  <SofaA />
  <Placa p={[-1.5, 4.4, -5.35]} w={2.4} h={1.4} text={'LAR\nDOCE LAR'} bg="#FFFFFF" fg="#B5446E" frame="#8A5A34" />
  <B p={[3.6, 1.7, -5.42]} s={[1.7, 3.4, 0.1]} c="#FFFFFF" round={0.03} />
  {aberta ? <B p={[4.3, 1.65, -4.7]} r={[0, -1.3, 0]} s={[1.45, 3.25, 0.08]} c="#A0673E" round={0.03} />
    : <B p={[3.6, 1.65, -5.36]} s={[1.45, 3.25, 0.08]} c="#A0673E" round={0.03} />}
  {aberta && <B p={[3.6, 1.65, -5.5]} s={[1.45, 3.25, 0.02]} c="#FFF6D6" emissive="#FFF6D6" ei={0.9} round={0.01} />}
  <B p={[1.6, 2.6, -5.38]} s={[0.6, 0.35, 0.06]} c="#8A5A34" round={0.02} />
  <B p={[-5.5, 1.0, -3.0]} s={[1.0, 2.0, 0.6]} c="#8A5A34" round={0.05} />
</group>;

export const VouAli: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c', 33, 36);
  const paiTalk = talking('c', 42, 50);
  const euTalk = talking('n', 37, 41) || talking('n', 51, 52);

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const foi = f >= OP_POP + 2;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_ALI} />
          <Hum p={[-0.9, 0.24, -5.0]}><Bar /></Hum>
          {!foi && <Hum p={[-1.95, 0.24, -4.1]} r={0.45}><P base={base} ch={C.tio} p={[0, 0, 0]} expr="confiante" blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0} pose={{armR: [-2.6, 0, 0.3]}} /></Hum>}
          <Hum p={[-1.95, 0.24, -4.1]}><Chinelo f={f} /><Poof at={OP_POP} p={[0, 1.6, 0.3]} s={0.45} /></Hum>
          <Hum p={[-0.3, 0.24, -4.3]} r={-0.6}><P base={base} ch={C.v1} p={[0, 0, 0]} expr={foi ? 'choque' : 'feliz'} face={foi ? {lookX: -0.6} : {}} blink={blinkAt(f, 6)} pose={HOLD}>
            <B p={[-0.45, 2.25, 1.15]} s={[0.16, 0.5, 0.16]} c="#8A4A1E" round={0.05} /></P></Hum>
        </group>
        <Cam f={f} keys={f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
          : [cc(OP_CUT, [-1.55, 1.8, -4.2], 14, 5, 5.2, 34), cc(S.rua[1], [-1.6, 1.7, -4.2], 10, 6, 4.8, 34)]} />
      </>;
    } else if (sc === 'chave' || sc === 'maeq' || sc === 'porta') {
      const sumiu = f >= POOF + 2;
      const euP: V3 = sc === 'chave' ? [1.4, 0, -1.4] : [3.6, 0, -4.5];
      const keys: CK[] = sc === 'chave' ? [ck(S.chave[0], [1.4, 2.4, -1.4], -10, 3, 2.6, 32), ck(S.chave[1], [1.4, 2.42, -1.4], -4, 3, 2.1, 32)]
        : sc === 'maeq' ? [ck(S.maeq[0], [-1.5, 2.0, -1.95], 22, 3, 2.4, 32), ck(S.maeq[1], [-1.5, 2.02, -1.95], 16, 3, 2.0, 32)]
        : f < POOF + 2 ? [ck(S.porta[0], [3.6, 2.3, -4.5], -12, 4, 3.6, 34), ck(POOF + 2, [3.6, 2.35, -4.5], -8, 4, 2.8, 34)]
        : [ck(POOF + 2, [3.6, 1.6, -4.5], -8, 6, 4.4, 34), ck(S.porta[1], [3.6, 1.6, -4.5], -6, 6, 4.8, 34)];
      const kf = interpolate(f, [POOF, POOF + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
        <Casa aberta={sc === 'porta'} />
        <P base={base} ch={C.maeA} p={[-1.5, 0.1, -1.95]} r={sc === 'chave' || sc === 'porta' ? 0.5 : 0.35} expr={sc === 'maeq' ? 'desconfiado' : 'normal'} talk={maeTalk} blink={blinkAt(f, 2)}
          pose={{...SENTA, armL: [-0.4, 0, -0.5], armR: sc === 'maeq' ? [-1.5, 0, 0.3] : [-0.4, 0, 0.5]}} />
        {!sumiu && <P base={base} ch={C.euA} p={euP} r={sc === 'chave' ? -0.2 : 0} expr={sc === 'chave' ? 'confiante' : 'feliz'} oculos={sc === 'chave'} talk={euTalk} blink={blinkAt(f, 9)}
          pose={sc === 'porta' ? {armR: [-2.7 + Math.sin(f / 2.5) * 0.2, 0, 0.4], armL: HOLD.armR.map((v, i) => (i === 2 ? -v : v)) as V3} : HOLD}>
          {sc !== 'porta' && <Chave f={f} />}
          {sc === 'porta' && <group position={[0.9, 0, 0]}><Chave f={f} /></group>}
        </P>}
        {sumiu && <group position={[3.6 + 0.45, 2.25 * (1 - kf * kf) + 0.03, -4.5 + 1.15]} rotation={[kf * 1.5, 0, kf * 4]}><Chave f={0} /></group>}
        <Poof at={POOF} p={[3.6, 1.2, -4.3]} s={1.0} />
        <Cam warm f={f} keys={keys} />
      </>;
    } else {
      // o Ali
      const tioIn = sc === 'ali1' ? f >= S.ali1[0] + 6 : true;
      const euIn = (sc === 'ali2' || sc === 'explico') && f >= CHEGA + 2;
      const keys: CK[] = sc === 'ali1'
        ? [ck(S.ali1[0], [-0.5, 1.6, 0.5], 0, 24, 11.5, 40), ck(S.ali1[1], [-0.5, 1.7, 0.5], 0, 20, 10.4, 40)]
        : sc === 'pai' ? [ck(S.pai[0], [-3.2, 2.2, 4.0], 48, 8, 2.8, 32), ck(S.pai[1], [-3.2, 2.22, 4.0], 40, 8, 2.4, 32)]
        : sc === 'ali2' ? (f < t(44) ? [ck(S.ali2[0], [0.6, 2.2, 4.6], -22, 5, 3.4, 34), ck(t(44), [0.6, 2.25, 4.6], -16, 5, 3.0, 34)]
          : [ck(t(44), [-3.2, 2.2, 4.0], 46, 8, 2.6, 32), ck(S.ali2[1], [-3.2, 2.22, 4.0], 38, 8, 2.2, 32)])
        : [ck(S.explico[0], [0.6, 2.45, 4.6], -14, 4, 2.4, 32), ck(ALI_DURATION, [0.6, 2.47, 4.6], -10, 3, 2.0, 32)];
      scene = <>
        <Luz inside sun={[3, 12, 8]} warm="#E8EEF6" />
        <OAli f={f} />
        {FILA.map(([ch, x, z, ex], i) => <P key={i} base={base} ch={C[ch]} p={[x, 0.1, z + 0.3]} expr={ex as never} blink={blinkAt(f, i + 1)} pose={{...SENTA, armL: [-0.3, 0, -0.3], armR: [-0.3, 0, 0.3]}} />)}
        <P base={base} ch={C.pai} p={[-3.4, 0.0, 4.0]} r={Math.PI / 2 - 0.3} expr={sc === 'explico' ? 'normal' : 'confiante'} talk={paiTalk} blink={blinkAt(f, 5)} pose={{...SENTA, armR: [-1.3, 0, 0.1], armL: [-1.1, 0, -0.1]}} />
        {tioIn && <P base={base} ch={C.tio} p={[-1.0, 0.0, 4.0]} r={-Math.PI / 2 + 0.3} expr={sc === 'ali1' ? 'choque' : 'feliz'} blink={blinkAt(f, 3)} pose={{...SENTA, armR: [-1.3, 0, 0.1], armL: [-1.1, 0, -0.1]}} />}
        <Poof at={S.ali1[0] + 4} p={[-1.0, 1.2, 4.0]} s={0.8} />
        {euIn && <P base={base} ch={C.euA} p={[0.6, 0, 4.6]} r={-0.6} expr={sc === 'explico' ? 'nervoso' : 'choque'} face={{sweat: 1}} talk={euTalk} blink={blinkAt(f, 7)} pose={HOLD}><Ticket /></P>}
        <Poof at={CHEGA} p={[0.6, 1.2, 4.6]} s={0.9} />
        <Cam f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('vouali/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'VOU ALI E\nJÁ VOLTO'} />
      <Stamp at={OP_POP + 2} until={OP_POP + 32} x={540} y={300} text="FOI PRO ALI!" color="#E5484D" size={120} r={-6} />
      {f >= t(16) && f < S.ali1[1] && <Big2 at={t(16)} top={300} size={140} color={P2.yellow} shadow={P2.magenta}>NÃO VOLTA.</Big2>}
      {f >= t(26) && f < S.pai[1] && <Big2 at={t(26)} top={300} size={200} color="#fff" shadow={P2.cyan}>2004</Big2>}
      {f >= t(30) && f < S.chave[1] && <Big2 at={t(30)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      <Stamp at={POOF + 2} until={S.porta[1]} x={540} y={300} text="FOI PRO ALI!" color="#E5484D" size={120} r={-6} />
      {f >= t(50) && f < S.ali2[1] && <Big2 at={t(50)} top={300} size={200} color="#fff" shadow={P2.cyan}>2030</Big2>}
      <Stamp at={S.explico[0]} x={540} y={320} text="SENHA Nº 8.432.117" color="#3A3D45" size={78} r={-4} />
      {[OP_POP, POOF].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
