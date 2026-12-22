import React from 'react';
import {AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/repara/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, F2} from '../components/estilo2';
import {useR6, Expr, FaceP, Pose} from '../blocky/r6';
import {B, Luz, Quarto} from '../blocky/cidade';
import {Cam, cc, ck, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0, Poof} from '../tochegando/TC';
import {C as LW} from '../lajewifi/LW';
import {Sala} from '../fome/FOME';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const REP_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_REP = 'AVISO:\n"REPARA NÃO A BAGUNÇA"\n= A BAGUNÇA MUDA DE CASA';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const POOF = sec(W[101].end) + 1;
const S = {
  op: [0, cut(19)], neide: [cut(19), cut(26)], jorge: [cut(26), cut(37)], jorge2: [cut(37), cut(43)], viz1: [cut(43), cut(47)], viz2: [cut(47), cut(52)],
  aereo: [cut(52), cut(63)], visita: [cut(63), cut(69)], nunca: [cut(69), cut(75)], minha: [cut(75), cut(84)], menina: [cut(84), cut(95)],
  nervoso: [cut(95), cut(98)], fala: [cut(98), POOF], fim: [POOF, t(102) - 2], explico: [t(102) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legenda nova: 1–2 palavras, centro da tela ----------
const HOT: Record<number, string> = {4: P2.yellow, 5: P2.yellow, 6: P2.yellow, 7: P2.yellow, 12: '#7CE0FF', 15: '#FF4A4A', 18: '#FF4A4A', 20: P2.yellow, 21: P2.yellow, 28: '#FF4A4A', 35: P2.yellow, 36: P2.yellow, 45: '#FF4A4A', 51: '#FF4A4A', 57: '#FF4A4A', 68: P2.yellow, 72: P2.yellow, 83: '#7CE0FF', 86: P2.yellow, 97: '#FF4A4A', 98: '#FF4A4A', 101: '#FF4A4A'};
const GROUPS: number[][] = (() => {
  const g: number[][] = []; let cur: number[] = [];
  W.forEach((w, i) => {
    cur.push(i);
    const clean = w.w.replace(/[^\p{L}]/gu, '');
    const endPunct = /[.,:!?…—"]$/.test(w.w) || w.w.endsWith('...');
    if (endPunct || cur.length >= 2 || (clean.length > 5 && cur.length >= 1 && !(i + 1 < W.length && W[i + 1].w.replace(/[^\p{L}]/gu, '').length <= 2))) { g.push(cur); cur = []; }
  });
  if (cur.length) g.push(cur);
  return g;
})();
const Cap1: React.FC = () => {
  const f = useCurrentFrame();
  for (let k = GROUPS.length - 1; k >= 0; k--) {
    const gr = GROUPS[k]; const st = k === 0 ? 0 : t(gr[0]);
    if (f < st) continue;
    const nx = k + 1 < GROUPS.length ? t(GROUPS[k + 1][0]) : Infinity;
    if (f >= Math.min(nx, sec(W[gr[gr.length - 1]].end + 0.4))) return null;
    const s = interpolate(f - st, [0, 2, 5], [0.6, 1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return <div style={{position: 'absolute', top: 1180, left: 40, right: 40, textAlign: 'center', fontFamily: F2, fontSize: 118, lineHeight: 1, transform: `scale(${s})`}}>
      {gr.map((i) => <span key={i} style={{display: 'inline-block', margin: '0 14px', color: HOT[i] ?? '#fff', WebkitTextStroke: `16px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${P2.ink}`}}>{W[i].w.replace(/["]/g, '').toUpperCase()}</span>)}
    </div>;
  }
  return null;
};

// ---------- elenco (olho anime em todo mundo) ----------
export const C: Record<string, CharDef> = {
  ...C0, jorge: LW.jorge,
  euR: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  menina: {o: {skin: '#B97A50', top: {kind: 'camiseta', c: '#FFFFFF', logo: 'E', c3: '#2E6A8E'}, bottom: {kind: 'calca', c: '#2E6A8E', shoes: '#F2F2F2'}}, h: {style: 'longo', c: '#2A1810'}},
};
type QP = {base: THREE.Group | null; ch: CharDef; p: V3; r?: number; expr?: Expr; face?: Partial<FaceP>; blink?: boolean; pose?: Pose; talk?: boolean; oculos?: boolean; children?: React.ReactNode};
export const Q: React.FC<QP> = ({face, ...r}) => <P {...r} face={{anime: 1, ...face}} />;

// ---------- objetos ----------
const PALETA = ['#E5484D', '#2B9FE6', '#FFD23F', '#3DBF6B', '#FF8A3D', '#8E6CC9', '#F4F4F4', '#1E1E24'];
/** bolo de bagunça: roupa, caixa de pizza, saco de lixo, meia, prato */
export const Bagunca: React.FC<{f: number; s?: number; n?: number; seed?: number; spin?: boolean}> = ({f, s = 1, n = 16, seed = 1, spin = true}) => (
  <group scale={s} rotation={[0, spin ? f * 0.08 : 0, spin ? Math.sin(f * 0.2) * 0.15 : 0]}>
    <mesh position={[0, 0.55, 0]} castShadow><sphereGeometry args={[0.55, 14, 10]} /><meshStandardMaterial color="#B98A5E" roughness={0.9} /></mesh>
    {Array.from({length: n}, (_, i) => {
      const a = i * 2.39996 + seed, y = 0.25 + ((i * 0.37 + seed) % 1) * 1.0, rr = 0.55 + ((i * 0.61) % 1) * 0.35;
      const kind = i % 4;
      const c = PALETA[(i + seed) % PALETA.length];
      return <group key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]} rotation={[a, a * 1.7, a * 0.6]}>
        {kind === 0 && <B p={[0, 0, 0]} s={[0.7, 0.08, 0.5]} c={c} round={0.03} />}
        {kind === 1 && <B p={[0, 0, 0]} s={[0.6, 0.1, 0.6]} c="#D9A86C" round={0.02} />}
        {kind === 2 && <B p={[0, 0, 0]} s={[0.18, 0.5, 0.14]} c={c} round={0.06} />}
        {kind === 3 && <mesh><cylinderGeometry args={[0.28, 0.28, 0.04, 16]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>}
      </group>;
    })}
  </group>
);
/** cueca (o troféu do seu Jorge) */
export const Cueca: React.FC<{c?: string}> = ({c = '#FFFFFF'}) => <group>
  <B p={[0, 0, 0]} s={[0.78, 0.3, 0.78]} c={c} round={0.08} />
  <B p={[0, 0.16, 0]} s={[0.82, 0.08, 0.82]} c="#2B9FE6" round={0.03} />
</group>;
const Brilho: React.FC<{f: number; p: V3; s?: number; k?: number}> = ({f, p, s = 1, k = 0}) => {
  const tw = 0.6 + 0.4 * Math.sin(f * 0.5 + k * 2.1);
  return <group position={p} scale={s * tw} rotation={[0, 0, f * 0.05 + k]}>
    <B p={[0, 0, 0]} s={[0.7, 0.12, 0.05]} c="#FFF7C2" emissive="#FFF2A0" ei={2.4} round={0.03} shadow={false} />
    <B p={[0, 0, 0]} s={[0.12, 0.7, 0.05]} c="#FFF7C2" emissive="#FFF2A0" ei={2.4} round={0.03} shadow={false} />
  </group>;
};
const arc = (a: V3, b: V3, k: number, h: number): V3 => {
  const e = Math.max(0, Math.min(1, k));
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * h, a[2] + (b[2] - a[2]) * e];
};
const Sofa: React.FC<{c: string; p: V3; r?: number}> = ({c, p, r = 0}) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0.4, 0]} s={[3.2, 0.8, 1.2]} c={c} round={0.12} />
  <B p={[0, 1.1, -0.5]} s={[3.2, 1.2, 0.3]} c={c} round={0.12} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.3, 0.9, 1.2]} c={c} round={0.1} />)}
</group>;
/** luz de contorno (atrás e em cima) + preenchimento frio — o "look" da ref */
const Rim: React.FC<{c?: string; i?: number}> = ({c = '#9FD8FF', i = 1.6}) => <>
  <directionalLight position={[-6, 9, -12]} intensity={i} color={c} />
  <directionalLight position={[8, 6, -10]} intensity={i * 0.7} color="#FFC9A8" />
</>;

/** zoom soco: escala rápida no quadro inteiro numa palavra forte */
const PUNCH = [OP_POP, t(12), t(18), t(36), t(45), t(51), t(57), t(72), t(83), POOF];
const punchAt = (f: number) => PUNCH.reduce((acc, a) => {
  const d = f - a; if (d < 0 || d > 14) return acc;
  return acc + (d < 3 ? interpolate(d, [0, 3], [0, 0.11]) : interpolate(d, [3, 14], [0.11, 0.03], {easing: Easing.out(Easing.quad)}));
}, 0);

export const Repara: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (i0: number, i1: number) => W.slice(i0, i1 + 1).some((w) => f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const flap = Math.floor(f / 3) % 2 === 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'op') {
      // Dona Neide na porta da casa 16, a visita chegando; a bagunça sai voando pro 14 (seu Jorge)
      const nP: V3 = [0.4, 0.24, -4.6];
      const fly = interpolate(f, [OP_POP + 4, t(18)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
      const bp = arc([0.6, 2.6, -6.5], [-8.6, 1.0, -5.6], fly, 4.5);
      const keys: CK[] = f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
        : f < t(12) - 4 ? [cc(OP_CUT, [0.45, 1.75, -4.6], 6, 4, 2.4, 34), cc(OP_POP, [0.45, 1.75, -4.6], 4, 4, 2.1, 34), cc(OP_POP + 8, [0.2, 1.9, -5.4], 10, 10, 5.4, 38), cc(t(12) - 4, [0.2, 1.9, -5.6], 12, 10, 6.4, 38)]
        : f < OP_POP + 4 + 2 ? [cc(t(12) - 4, [0.45, 1.75, -4.6], 10, 6, 3.4, 36), cc(OP_POP + 6, [0.45, 1.75, -4.6], 6, 6, 3.0, 36)]
        : (() => { const tg: V3 = [bp[0], Math.max(1.4, bp[1] * 0.8), bp[2] + 0.6]; return [cc(f - 1, tg, 8, 10, 8.5, 38), cc(f + 1, tg, 8, 10, 8.5, 38)]; })();
      scene = <>
        <Luz /><Rim />
        <group scale={K}>
          <Cidade placa={PLACA_REP} />
          <Hum p={nP} r={0.1}><Q base={base} ch={C.neide} p={[0, 0, 0]} expr={f >= OP_POP ? 'sorrisao' : 'nervoso'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && flap} pose={f >= OP_POP ? {armL: [-0.3, 0, 2.3], armR: [-0.3, 0, -2.3]} : {armR: [-1.3, 0, 0.4]}} /></Hum>
          <Hum p={[1.6, 0.24, -3.9]} r={-2.6}><Q base={base} ch={C.fiel1} p={[0, 0, 0]} expr={f >= OP_POP ? 'choque' : 'normal'} blink={blinkAt(f, 6)} /></Hum>
          {f >= OP_POP && fly < 1 && <Hum p={bp}><Bagunca f={f} s={1.1} /></Hum>}
          {f >= t(18) - 2 && <Hum p={[-8.6, 0.24, -5.0]}><Bagunca f={0} s={1.3} spin={false} /></Hum>}
          {f >= OP_POP && [[-1.6, 2.0, -5.9], [1.8, 2.8, -5.9], [0.2, 3.6, -5.9], [2.6, 1.4, -5.9], [-2.4, 3.2, -5.9]].map((p, k) => <Hum key={k} p={p as V3}><Brilho f={f} p={[0, 0, 0]} k={k} s={1.1} /></Hum>)}
          <Hum p={[0.4, 0.24, -4.6]}><Poof at={OP_POP} p={[0, 1.0, 0]} s={0.7} /></Hum>
        </group>
        <Cam f={f} keys={keys} />
      </>;
    } else if (sc === 'neide') {
      // sala da Neide brilhando, visita boquiaberta
      const keys: CK[] = [ck(S.neide[0], [0.4, 2.0, -2.6], -14, 6, 5.6, 38), ck(S.neide[1], [0.5, 2.1, -2.4], -8, 6, 4.4, 38)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" /><Rim />
        <Sala wall="#F6D7E4" floor="#EDE4DA" />
        <Sofa c="#E86F9E" p={[-1.6, 0, -4.2]} />
        <Q base={base} ch={C.neide} p={[1.0, 0, -2.0]} r={-0.35} expr="sorrisao" blink={blinkAt(f, 3)} talk={talking(19, 25)} pose={{armR: [-1.4, 0, 0.6]}} />
        <Q base={base} ch={C.fiel1} p={[-1.2, 0.55, -3.9]} r={0.4} expr="choque" blink={blinkAt(f, 6)} pose={{legL: [-1.45, 0, 0.2], legR: [-1.45, 0, -0.2]}} />
        {[[-2.4, 3.8, -5.2], [2.2, 4.2, -5.2], [0, 5.0, -5.2], [3.4, 2.4, -4], [-3.6, 2.2, -4], [0.4, 0.3, 0.4]].map((p, k) => <Brilho key={k} f={f} p={p as V3} k={k} s={0.9} />)}
        <Cam warm f={f} keys={keys} />
      </>;
    } else if (sc === 'jorge') {
      // casa do seu Jorge: a roupa suja chove do teto; cueca na cabeça em "Jorge."
      const chuva = interpolate(f, [t(27), t(33)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const cy = interpolate(f, [t(36) - 10, t(36)], [6, 3.42], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
      const keys: CK[] = f < t(36) - 8 ? [ck(S.jorge[0], [0, 1.6, -2.6], 10, 8, 6.0, 38), ck(t(36) - 8, [0, 1.7, -2.6], 4, 8, 5.2, 38)]
        : [ck(t(36) - 8, [0, 3.05, -2.6], 2, 3, 2.8, 34), ck(S.jorge[1], [0, 3.07, -2.6], 0, 3, 2.4, 34)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" /><Rim />
        <Sala wall="#CFE3D4" floor="#B9A58C" />
        <Sofa c="#3A7D44" p={[0, 0, -3.6]} />
        <Q base={base} ch={C.jorge} p={[0, 0.55, -2.6]} expr={f >= t(36) ? 'choque' : f >= t(27) ? 'susto' : 'feliz'} blink={blinkAt(f, 2)}
          pose={{legL: [-1.45, 0, 0.2], legR: [-1.45, 0, -0.2], ...(f >= t(36) ? {armL: [-0.3, 0, 2.3], armR: [-0.3, 0, -2.3]} : {})}} />
        {Array.from({length: 9}, (_, k) => {
          const y = 7 - chuva * 7 * (1.2 - (k % 3) * 0.1) - (k % 3) * 0.3; const ty = Math.max(0.1 + (k % 2) * 0.1, y);
          return <group key={k} position={[(k % 2 ? 1 : -1) * (1.5 + (k % 4) * 0.45), ty, -1.6 - Math.floor(k / 3) * 0.9]} rotation={[k, k * 2, 0]} scale={0.55}><Bagunca f={0} n={5} seed={k} spin={false} /></group>;
        })}
        {f >= t(36) - 10 && <group position={[0, cy, -2.55]}><Cueca /></group>}
        <Cam warm f={f} keys={keys} />
      </>;
    } else if (sc === 'jorge2' || sc === 'viz1' || sc === 'viz2' || sc === 'aereo' || sc === 'visita') {
      // a rua: a bagunça pula de casa em casa
      const houses: V3[] = [[-8.6, 0.24, -5.0], [-17.6, 0.24, -5.0], [-12.6, 0.24, 5.0], [-3.6, 0.24, 5.0], [5.4, 0.24, 5.0], [14.4, 0.24, 5.0], [18.4, 0.24, -5.0], [0.4, 0.24, -5.0]];
      const hopT = (i: number) => [t(43), t(47), t(54), t(57) + 8, t(60), t(62), t(64) + 4][i];
      let bpos: V3 = houses[0];
      for (let i = 0; i < 7; i++) {
        const a = hopT(i); if (f >= a) { const k = (f - a) / 14; bpos = k >= 1 ? houses[i + 1] : arc(houses[i], houses[i + 1], k, 6); }
      }
      const aer: CK[] = [cc(S.aereo[0], [-4, 0.5, 0], 20, 52, 30, 40), cc(S.aereo[1], [4, 0.5, 0], -10, 52, 32, 40)];
      const keys: CK[] = sc === 'jorge2' ? [cc(S.jorge2[0], [-8.4, 1.85, -4.4], 8, 4, 2.4, 34), cc(S.jorge2[1], [-8.4, 1.85, -4.4], 2, 4, 2.0, 34)]
        : sc === 'viz1' ? [cc(S.viz1[0], [-13, 2.2, -5.0], 0, 12, 11.0, 40), cc(S.viz1[1], [-16.5, 1.8, -5.0], 0, 12, 9.0, 40)]
        : sc === 'viz2' ? [cc(S.viz2[0], [-13.5, 1.8, 3.6], 180 - 20, 12, 8.0, 38), cc(S.viz2[1], [-12.6, 1.6, 4.0], 180 - 10, 10, 6.6, 38)]
        : sc === 'aereo' ? aer
        : [cc(S.visita[0], [18.0, 1.7, -4.2], -10, 6, 3.6, 36), cc(S.visita[1], [18.2, 1.8, -4.4], -4, 6, 3.0, 36)];
      scene = <>
        <Luz /><Rim />
        <group scale={K}>
          <Cidade placa={PLACA_REP} />
          {sc === 'jorge2' && <Hum p={[-8.4, 0.24, -4.4]} r={0.1}><Q base={base} ch={C.jorge} p={[0, 0, 0]} expr="sorrisao" talk={flap} blink={blinkAt(f, 2)} pose={{armR: [-1.3, 0, 0.4]}} /></Hum>}
          {sc === 'jorge2' && <Hum p={[-7.2, 0.24, -3.6]} r={-2.5}><Q base={base} ch={C.fiel3} p={[0, 0, 0]} expr="normal" blink={blinkAt(f, 4)} /></Hum>}
          {sc === 'visita' && <>
            <Hum p={[18.4, 0.24, -4.3]}><Q base={base} ch={C.vo} p={[0, 0, 0]} expr={f >= t(66) ? 'sorrisao' : 'feliz'} talk={f < t(66) && flap} blink={blinkAt(f, 4)} /></Hum>
            <Hum p={[17.4, 0.24, -3.4]} r={-2.6}><Q base={base} ch={C.tio} p={[0, 0, 0]} expr="feliz" blink={blinkAt(f, 1)} pose={{armR: [-1.6, 0, 0]}} /></Hum>
            <Hum p={[18.4, 0.24, -4.3]}><Poof at={t(66)} p={[0, 1.0, 0]} s={0.7} /></Hum>
          </>}
          <Hum p={bpos}><Bagunca f={f} s={sc === 'aereo' ? 2.4 : 1.3} spin /></Hum>
        </group>
        <Cam f={f} keys={keys} />
      </>;
    } else {
      // meu quarto
      const virou = sc === 'fim' || sc === 'explico';
      const pile = interpolate(f, [POOF, POOF + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
      const euExpr: Expr = sc === 'nunca' ? 'confiante' : sc === 'minha' ? 'sorrisao' : sc === 'menina' ? 'feliz' : sc === 'nervoso' || sc === 'fala' ? 'nervoso' : sc === 'fim' ? 'choque' : 'triste';
      const keys: CK[] = sc === 'nunca' ? [ck(S.nunca[0], [0.6, 2.45, -1.4], -8, 3, 2.6, 32), ck(S.nunca[1], [0.6, 2.47, -1.4], -2, 3, 2.1, 32)]
        : sc === 'minha' ? [ck(S.minha[0], [0.4, 1.4, -1.6], 10, 14, 6.2, 38), ck(S.minha[1], [0.4, 1.4, -1.6], 4, 14, 5.6, 38)]
        : sc === 'menina' ? (f < t(95) - 30 ? [ck(S.menina[0], [-2.4, 1.9, -0.2], 60, 4, 4.2, 36), ck(t(95) - 30, [-2.4, 1.95, -0.2], 52, 4, 3.6, 36)] : [ck(t(95) - 30, [0.6, 2.45, -1.4], 20, 3, 2.6, 32), ck(S.menina[1], [0.6, 2.45, -1.4], 12, 3, 2.2, 32)])
        : sc === 'nervoso' ? [ck(S.nervoso[0], [0.6, 2.5, -1.4], 0, 2, 2.0, 30), ck(S.nervoso[1], [0.6, 2.5, -1.4], 0, 2, 1.6, 30)]
        : sc === 'fala' ? [ck(S.fala[0], [0.6, 2.5, -1.4], 0, 2, 1.5, 30), ck(POOF, [0.6, 2.5, -1.4], 0, 2, 1.2, 30)]
        : sc === 'fim' ? [ck(POOF, [-0.4, 1.4, -1.0], 10, 14, 6.6, 38), ck(S.fim[1], [-0.4, 1.4, -1.0], 4, 14, 6.0, 38)]
        : [ck(S.explico[0], [0.6, 1.7, -1.4], -4, 22, 4.2, 36), ck(REP_DURATION, [0.6, 1.7, -1.4], 0, 22, 3.6, 36)];
      const euY = virou ? -0.9 * pile : 0;
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" /><Rim />
        <Quarto poster="GOL!" />
        {/* minha bagunça de sempre (pouca) */}
        {[[-1.8, 0.05, 0.2], [2.4, 0.05, -0.4], [-0.6, 0.05, 1.0]].map((p, k) => <group key={k} position={p as V3} scale={0.45}><Bagunca f={0} n={5} seed={k + 3} spin={false} /></group>)}
        <Q base={base} ch={C.euR} p={[0.6, euY, -1.4]} r={sc === 'menina' && f < t(95) - 30 ? -0.9 : 0} expr={euExpr} oculos={sc === 'nunca'}
          face={sc === 'nervoso' || sc === 'fala' ? {sweat: 1, lookX: Math.sin(f * 0.9) * 3} : {}} talk={talking(69, 83) || talking(98, 101) || talking(102, 103)} blink={blinkAt(f, 9)}
          pose={sc === 'nunca' ? {armL: [-1.2, 0, -0.9], armR: [-1.2, 0, 0.9]} : sc === 'minha' ? {armL: [-0.3, 0, 2.3], armR: [-0.3, 0, -2.3]} : sc === 'fim' ? {armL: [-0.2, 0, 2.6], armR: [-0.2, 0, -2.6]} : {}}>
          {virou && <group position={[0, 3.05, 0]}><Cueca /></group>}
        </Q>
        {(sc === 'menina' || virou) && <Q base={base} ch={C.menina} p={[-2.4, virou ? -1.9 * pile : 0, -0.2]} r={virou ? 0.5 : 0.9} expr={virou ? 'choque' : 'feliz'} blink={blinkAt(f, 5)}
          pose={{armR: [-1.6, 0, 0.1]}}>{!virou && <B p={[-0.45, 2.05, 1.0]} s={[0.6, 0.8, 0.08]} c="#E5484D" round={0.03} />}</Q>}
        {virou && <group position={[0, 0, -0.6]} scale={[1, pile, 1]}>
          {Array.from({length: 22}, (_, k) => [-3.6 + (k % 6) * 1.4, 0.2 + Math.floor(k / 6) * 0.45, -2.6 + Math.floor(k / 6) * 0.9, k] as const).filter(([x, , z]) => !(z > -1.9 && Math.abs(x - 1.2) < 1.3)).map(([x, y, z, k]) => <group key={k} position={[x, y, z]} scale={1.1}><Bagunca f={0} n={6} seed={k} spin={false} /></group>)}
        </group>}
        <Poof at={POOF} p={[-0.6, 1.2, -0.4]} s={1.6} />
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  const z = 1 + punchAt(f);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('repara/mix.wav')} />
      {base && <AbsoluteFill style={{transform: `scale(${z})`}}>
        <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08}}>{scene}</ThreeCanvas>
      </AbsoluteFill>}
      <Bolha at={OP_BUB} until={OP_POP + 2} x={70} y={330} tail="l" r={-4} text={'REPARA NÃO\nA BAGUNÇA!'} />
      <Stamp at={t(12)} until={t(13) + 10} x={540} y={300} text="BRILHANDO!" color="#2B9FE6" size={110} r={-6} />
      <Bolha at={S.jorge2[0] + 2} until={S.jorge2[1]} x={70} y={330} tail="l" r={-4} text={'REPARA NÃO\nA BAGUNÇA!'} />
      {f >= t(45) && f < S.viz1[1] && <Big2 at={t(45)} top={300} size={140} color={P2.yellow} shadow={P2.magenta}>VIZINHO 1</Big2>}
      {f >= t(51) && f < S.viz2[1] && <Big2 at={t(51)} top={300} size={140} color={P2.yellow} shadow={P2.magenta}>VIZINHO 2</Big2>}
      {f >= t(72) && f < S.nunca[1] && <Big2 at={t(72)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      <Stamp at={t(83)} until={S.minha[1]} x={540} y={300} text="100% MINHA" color="#3DBF6B" size={110} r={-6} />
      <Stamp at={POOF + 2} until={S.fim[1]} x={540} y={300} text="A RUA TODA VEIO!" color="#E5484D" size={100} r={-6} />
      {[OP_POP, t(66), POOF].map((a) => <Flash key={a} at={a} f={f} />)}
      <Cap1 />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
