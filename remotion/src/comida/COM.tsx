import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/comida/align.json';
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
export const COM_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_COM = 'AVISO:\n"TEM COMIDA EM CASA"\n= A COMIDA VEM';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const POOF = sec(W[51].end) + 1;

const S = {
  rua: [0, cut(16)], jef: [cut(16), cut(32)], nunca: [cut(32), cut(38)], irmao: [cut(38), cut(48)],
  fala: [cut(48), POOF], fim: [POOF, t(52) - 2], explico: [t(52) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 7, 'QUEM FALA "TEM COMIDA EM CASA"...', {2: Y, 3: Y, 4: Y, 5: Y}], [8, 12, undefined, {4: R}], [13, 15, undefined, {2: R}],
  [16, 22, undefined, {1: Y}], [23, 27, undefined, {1: Y}], [28, 31, undefined, {2: Y, 3: Y}],
  [32, 37, undefined, {3: Y}], [38, 43, undefined, {2: Y}], [44, 47], [48, 51, undefined, {1: R}], [52, 53],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, () => P2.magenta);

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euC: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  irmao: {o: {skin: '#C68B5E', top: {kind: 'camiseta', c: '#E5484D', logo: '7', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B2733', shoes: '#F2F2F2'}}, h: {style: 'cacheado', c: '#1E1A22'}},
  jefC: {o: {skin: '#E2B48A', top: {kind: 'camiseta', c: '#3DBF6B', logo: '9', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B2733', shoes: '#F2F2F2'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
};
const HOLD = {armR: [-1.75, 0, 0.1] as V3};
const SENTA = {legL: [-1.45, 0, 0.2] as V3, legR: [-1.45, 0, -0.2] as V3};
const walk = (f: number, on: boolean) => on ? {legL: [Math.sin(f / 3) * 0.6, 0, 0] as V3, legR: [-Math.sin(f / 3) * 0.6, 0, 0] as V3, armL: [-Math.sin(f / 3) * 0.5, 0, 0] as V3} : {};

// ---------- comida viva ----------
const Olhos: React.FC<{y: number; z: number; look?: number; s?: number}> = ({y, z, look = 0, s = 1}) => <group position={[0, y, z]} scale={s}>
  {[-0.2, 0.2].map((x) => <group key={x} position={[x, 0, 0]}>
    <mesh scale={[1, 1.2, 0.6]}><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>
    <mesh position={[look * 0.05, -0.01, 0.07]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#1A1A22" roughness={0.3} /></mesh>
  </group>)}
</group>;
/** panela com comida e olhinhos; pula quando anda */
export const PanelaViva: React.FC<{c: string; f: number; hop?: number; look?: number; grao?: string}> = ({c, f, hop = 0, look = 0, grao}) => {
  const y = hop * Math.abs(Math.sin(f * 0.32)) * 0.5;
  const sq = 1 - hop * 0.12 * Math.max(0, Math.cos(f * 0.64));
  return <group position={[0, y, 0]} scale={[1 / sq, sq, 1 / sq]}>
    <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.62, 0.56, 0.84, 28]} /><meshStandardMaterial color="#B9BEC6" metalness={0.7} roughness={0.3} /></mesh>
    {[-1, 1].map((sd) => <B key={sd} p={[sd * 0.72, 0.7, 0]} s={[0.22, 0.08, 0.12]} c="#1E1E24" round={0.03} />)}
    <mesh position={[0, 0.86, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.58, 20, 12]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
    {grao && Array.from({length: 10}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.35 * ((i % 3) / 3 + 0.4), 1.0, Math.sin(i * 2.4) * 0.35 * ((i % 3) / 3 + 0.4)]} scale={[1.4, 0.6, 1]}><sphereGeometry args={[0.05, 6, 5]} /><meshStandardMaterial color={grao} roughness={0.6} /></mesh>)}
    <Olhos y={0.48} z={0.58} look={look} />
  </group>;
};
export const Pressao: React.FC<{f: number; on: boolean}> = ({f, on}) => <group rotation={[0, 0, on ? Math.sin(f * 1.7) * 0.05 : 0]}>
  <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.8, 28]} /><meshStandardMaterial color="#C9CED6" metalness={0.75} roughness={0.25} /></mesh>
  <mesh position={[0, 0.84, 0]}><cylinderGeometry args={[0.57, 0.57, 0.1, 28]} /><meshStandardMaterial color="#2B2733" roughness={0.5} /></mesh>
  <B p={[0.75, 0.86, 0]} s={[0.6, 0.1, 0.14]} c="#1E1E24" round={0.04} />
  <B p={[0, 0.98, 0]} s={[0.1, 0.16, 0.1]} c="#1E1E24" round={0.03} />
  <Olhos y={0.45} z={0.53} />
  {on && Array.from({length: 6}, (_, i) => {
    const k = ((f * 0.06 + i / 6) % 1);
    return <mesh key={i} position={[Math.sin(i * 2 + f / 9) * 0.15 * k, 1.1 + k * 1.6, 0]} scale={0.15 + k * 0.4}>
      <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#FFFFFF" transparent opacity={0.75 * (1 - k)} depthWrite={false} />
    </mesh>;
  })}
</group>;
export const Bife: React.FC<{f: number; hop?: number}> = ({f, hop = 0}) => <group position={[0, hop * Math.abs(Math.sin(f * 0.32 + 1)) * 0.4, 0]}>
  <B p={[0, 0.06, 0]} s={[1.1, 0.1, 0.75]} c="#FFFFFF" round={0.04} />
  <B p={[0, 0.2, 0]} s={[0.8, 0.16, 0.5]} c="#6B3A22" round={0.06} />
  <Olhos y={0.42} z={0.2} s={0.7} />
</group>;
export const Lanche: React.FC<{p?: V3}> = ({p = [-0.45, 2.2, 1.15]}) => <group position={p}>
  <mesh position={[0, -0.08, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.24, 16, 10]} /><meshStandardMaterial color="#D99A3A" roughness={0.7} /></mesh>
  <B p={[0, 0.02, 0]} s={[0.44, 0.07, 0.44]} c="#5A2E14" round={0.03} />
  <B p={[0, 0.07, 0]} s={[0.46, 0.03, 0.46]} c="#5BC06B" round={0.01} />
  <mesh position={[0, 0.14, 0]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.24, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#E2A84A" roughness={0.7} /></mesh>
</group>;
const Barba: React.FC<{c: string}> = ({c}) => <group>
  <B p={[0, 2.05, 0.36]} s={[0.78, 0.55, 0.16]} c={c} round={0.08} />
  <B p={[0, 1.75, 0.38]} s={[0.5, 0.4, 0.14]} c={c} round={0.08} />
</group>;

const Burgao: React.FC = () => <group>
  <B p={[0, 0.6, 0]} s={[3.4, 1.2, 0.9]} c="#E5484D" round={0.05} />
  <B p={[0, 1.25, 0.05]} s={[3.6, 0.1, 1.1]} c="#FFD23F" round={0.03} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 2.3, -0.3]} s={[0.12, 2.2, 0.12]} c="#8A5A34" round={0.03} />)}
  <Placa p={[0, 3.6, -0.3]} w={3.6} h={0.9} text="BURGÃO" bg="#FFD23F" fg="#C0392B" frame="#C0392B" />
</group>;
/** praça de alimentação do shopping */
export const Shopping: React.FC = () => <group>
  <Sala wall="#F4D9B8" floor="#E8E2D6" />
  {Array.from({length: 9}, (_, i) => <B key={i} p={[-6 + i * 1.5, 0.005, 0]} s={[0.03, 0.01, 18]} c="#CFC7B8" round={0.005} shadow={false} />)}
  <Placa p={[-2.6, 5.2, -5.35]} w={5.0} h={0.9} text="PRAÇA DE ALIMENTAÇÃO" bg="#2E6A8E" fg="#FFFFFF" frame="#FFFFFF" />
  <group position={[3.2, 0, -4.4]}>
    <B p={[0, 0.65, 0]} s={[4.2, 1.3, 1.0]} c="#E5484D" round={0.05} />
    <B p={[0, 1.33, 0.05]} s={[4.4, 0.08, 1.2]} c="#FFD23F" round={0.02} />
    <Placa p={[0, 4.4, -0.9]} w={4.0} h={1.0} text="BURGÃO" bg="#FFD23F" fg="#C0392B" frame="#C0392B" />
    {[-1.3, 0, 1.3].map((x, i) => <B key={x} p={[x, 3.2, -0.88]} s={[1.15, 0.9, 0.05]} c={['#FFE9A8', '#FFD6C2', '#E3F5C8'][i]} emissive={['#FFE9A8', '#FFD6C2', '#E3F5C8'][i]} ei={0.4} round={0.02} />)}
    <group position={[-1.2, 1.37, 0]}><Lanche p={[0, 0.12, 0]} /></group>
  </group>
  {[[-1.2, -1.6], [-4.0, -2.8], [4.6, 1.4]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
    <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.75, 0.75, 0.08, 24]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
    <B p={[0, 0.57, 0]} s={[0.1, 1.14, 0.1]} c="#6B7480" round={0.03} metal={0.4} />
    {[-1.2, 1.2].map((dx) => <B key={dx} p={[dx, 0.42, 0]} s={[0.6, 0.84, 0.6]} c="#2B9FE6" round={0.06} />)}
  </group>)}
  {[-6.2, 6.2].map((x) => <group key={x} position={[x, 0, -4.6]}>
    <B p={[0, 0.4, 0]} s={[0.8, 0.8, 0.8]} c="#8A5A34" round={0.08} />
    <mesh position={[0, 1.4, 0]}><sphereGeometry args={[0.75, 14, 10]} /><meshStandardMaterial color="#3DBF6B" roughness={0.8} /></mesh>
  </group>)}
</group>;

export const Comida: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (i0: number, i1: number) => W.slice(i0, i1 + 1).some((w) => f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const euTalk = talking(48, 51) || talking(52, 53);

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const veio = f >= OP_POP + 2;
      const go = interpolate(f, [t(13), S.rua[1]], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const anda = go > 0 && go < 1;
      const kx = -1.55 + go * 2.4;
      const lag = (d: number) => -1.55 + Math.max(0, go - d) * 2.4 - 0.9 - d * 3;
      const keys: CK[] = f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
        : f < t(13) - 2 ? [cc(OP_CUT, [-1.75, 1.5, -3.9], 8, 6, 5.0, 34), cc(OP_POP, [-1.8, 1.45, -3.85], 8, 6, 4.8, 34), cc(OP_POP + 10, [-2.0, 1.3, -3.7], 14, 8, 5.8, 36), cc(t(13) - 2, [-2.0, 1.3, -3.7], 14, 8, 5.6, 36)]
        : [cc(t(13) - 2, [-2.0, 1.3, -3.7], 14, 8, 5.8, 36), cc(S.rua[1], [-0.4, 1.3, -3.7], 8, 8, 5.8, 36)];
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_COM} />
          <Hum p={[-0.2, 0.24, -5.3]}><Burgao /></Hum>
          <Hum p={[-2.35, 0.24, -4.15]} r={0.55}><P base={base} ch={C.fiel2} p={[0, 0, 0]} expr={veio ? 'sorrisao' : 'bravo'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0} pose={{armR: [-1.5, 0, 0.3]}} /></Hum>
          <Hum p={[kx, 0.24, -4.0]} r={anda ? Math.PI / 2 : -0.4}><group scale={0.72}>
            <P base={base} ch={C.kid} p={[0, 0, 0]} expr={veio ? 'susto' : 'triste'} blink={blinkAt(f, 5)} pose={anda ? walk(f, true) : {armR: [-1.4, 0, 0.3]}} />
          </group></Hum>
          {veio && <>
            <Hum p={[go > 0 ? lag(0.1) : -2.55, 0.24, -3.3]} r={anda ? Math.PI / 2 : 0.4}><group scale={0.7}><PanelaViva c="#F4F1E8" grao="#FFFFFF" f={f} hop={anda ? 1 : 0} look={-1} /></group></Hum>
            <Hum p={[go > 0 ? lag(0.2) - 0.1 : -3.15, 0.24, -3.55]} r={anda ? Math.PI / 2 : 0.4}><group scale={0.7}><PanelaViva c="#5A2E14" grao="#3A1A0E" f={f + 5} hop={anda ? 1 : 0} look={-1} /></group></Hum>
          </>}
          <Hum p={[-2.95, 0.24, -3.5]}><Poof at={OP_POP} p={[0, 0.6, 0]} s={0.55} /></Hum>
        </group>
        <Cam f={f} keys={keys} />
      </>;
    } else if (sc === 'jef') {
      const sent = f >= t(28) - 2;
      const go = interpolate(f, [S.jef[0], t(28) - 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const jx = 2.4 - go * 4.6;
      const keys: CK[] = sent ? [ck(t(28) - 2, [-1.2, 1.8, -1.6], 38, 8, 4.8, 34), ck(S.jef[1], [-1.2, 1.82, -1.6], 30, 8, 4.2, 34)]
        : f < t(23) - 2 ? [ck(S.jef[0], [2.0, 1.7, -2.8], 18, 6, 6.6, 36), ck(t(23) - 2, [0.8, 1.7, -2.8], 12, 6, 6.2, 36)]
        : [ck(t(23) - 2, [0.6, 1.4, -2.4], -4, 8, 6.0, 38), ck(t(28) - 2, [-1.2, 1.4, -2.4], 4, 8, 6.0, 38)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
        <Shopping />
        {sent ? <>
          <P base={base} ch={C.jefC} p={[-2.4, 0.0, -1.6]} r={Math.PI / 2} expr="sorrisao" blink={blinkAt(f, 4)} pose={{...SENTA, armR: [-1.3, 0, 0.1]}}><Barba c="#3A2A1A" /></P>
          <group position={[0.0, 0.84, -1.6]} rotation={[0, -Math.PI / 2, 0]}><PanelaViva c="#5A2E14" grao="#3A1A0E" f={f} look={0} /></group>
          <B p={[-0.85, 1.25, -1.6]} r={[0, 0, Math.PI / 2]} s={[0.12, 0.04, 0.4]} c="#D9DDE3" round={0.01} metal={0.6} />
        </> : <>
          <P base={base} ch={C.jefC} p={[jx, 0, -2.8]} r={go > 0 && go < 1 ? -Math.PI / 2 + 0.3 : 0.2} expr={f < t(23) ? 'feliz' : 'susto'} face={f >= t(23) ? {lookX: 0.6} : {}} blink={blinkAt(f, 4)}
            pose={{...walk(f, go > 0 && go < 1), ...HOLD}}><Lanche /></P>
          {f >= t(23) - 6 && <group position={[jx + 1.5, 0, -2.6]} rotation={[0, -Math.PI / 2 + 0.3, 0]}><PanelaViva c="#5A2E14" grao="#3A1A0E" f={f} hop={1} look={0} /></group>}
          <Poof at={t(23) - 6} p={[jx + 1.5, 0.6, -2.6]} s={0.6} />
        </>}
        <Cam warm f={f} keys={keys} />
      </>;
    } else {
      // eu e meu irmão no shopping
      const veio = f >= POOF + 2;
      const pressaoOn = f >= POOF + 10;
      const keys: CK[] = sc === 'nunca' ? [ck(S.nunca[0], [1.0, 2.4, -1.4], -8, 3, 2.6, 32), ck(S.nunca[1], [1.0, 2.42, -1.4], -2, 3, 2.1, 32)]
        : sc === 'irmao' ? [ck(S.irmao[0], [0.4, 1.7, -1.4], 8, 6, 4.4, 36), ck(S.irmao[1], [0.4, 1.75, -1.4], 2, 6, 3.8, 36)]
        : sc === 'fala' ? [ck(S.fala[0], [1.0, 2.4, -1.4], 6, 3, 2.4, 32), ck(POOF, [1.0, 2.42, -1.4], 2, 3, 1.9, 32)]
        : sc === 'fim' ? [ck(POOF, [0.6, 1.4, -1.2], 0, 12, 6.2, 38), ck(S.fim[1], [0.6, 1.4, -1.2], 4, 12, 5.6, 38)]
        : [ck(S.explico[0], [1.0, 2.2, -1.4], -4, 6, 3.4, 34), ck(COM_DURATION, [1.0, 2.22, -1.4], 0, 6, 2.9, 34)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
        <Shopping />
        <P base={base} ch={C.euC} p={[1.0, 0, -1.4]} r={sc === 'irmao' ? -0.6 : 0} expr={sc === 'nunca' ? 'confiante' : sc === 'irmao' ? 'normal' : sc === 'fala' ? 'confiante' : 'choque'}
          oculos={sc === 'nunca'} face={veio ? {sweat: 1} : {}} talk={euTalk} blink={blinkAt(f, 9)}
          pose={sc === 'nunca' ? {armL: [-1.2, 0, -0.9], armR: [-1.2, 0, 0.9]} : sc === 'fala' ? {armR: [-1.6, 0, 0.2]} : veio ? {armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3]} : {}} />
        {sc !== 'nunca' && <group position={[-0.5, 0, -0.9]} rotation={[0, veio ? 0.4 : 0.7, 0]} scale={0.72}>
          <P base={base} ch={C.irmao} p={[0, 0, 0]} expr={veio ? 'sorrisao' : 'feliz'} blink={blinkAt(f, 3)} pose={veio ? HOLD : {armL: [-2.4, 0, -0.3]}}>{veio && <Lanche />}</P>
        </group>}
        {veio && <>
          <group position={[-0.6, 0, 0.6]} rotation={[0, 0.5, 0]}><PanelaViva c="#F4F1E8" grao="#FFFFFF" f={f} look={1} /></group>
          <group position={[2.6, 0, 0.4]} rotation={[0, -0.5, 0]}><PanelaViva c="#5A2E14" grao="#3A1A0E" f={f + 4} look={-1} /></group>
          <group position={[2.4, 0, -2.4]} rotation={[0, -0.6, 0]}><Pressao f={f} on={pressaoOn} /></group>
          <group position={[1.0, 2.95, -1.4]}><Bife f={f} /></group>
        </>}
        <Poof at={POOF} p={[1.0, 0.6, -0.6]} s={1.2} />
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('comida/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'TEM COMIDA\nEM CASA!'} />
      <Stamp at={OP_POP + 2} until={OP_POP + 34} x={540} y={300} text="A COMIDA VEIO!" color="#E5484D" size={110} r={-6} />
      {f >= t(30) && f < S.jef[1] && <Big2 at={t(30)} top={300} size={150} color={P2.yellow} shadow={P2.magenta}>ATÉ HOJE.</Big2>}
      {f >= t(35) && f < S.nunca[1] && <Big2 at={t(35)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      <Bolha at={t(40)} until={S.irmao[1]} x={90} y={380} tail="l" r={-4} text={'COMPRA UM\nLANCHE?'} />
      <Stamp at={POOF + 2} until={S.fim[1]} x={540} y={300} text="A COMIDA VEIO!" color="#E5484D" size={110} r={-6} />
      {[OP_POP, POOF].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
