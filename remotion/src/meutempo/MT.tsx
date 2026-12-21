import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/meutempo/align.json';
import {FPS} from '../theme';
import {pop} from '../components/anim';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt, CH} from '../cinco/Cinco';
import {C as C0, Poof} from '../tochegando/TC';
import {Sala} from '../fome/FOME';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const MT_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_MT = 'AVISO:\n"NO MEU TEMPO..."\n= VOLTA PRO PASSADO';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const SOME = t(10);
const POOF = sec(W[57].end) + 1;

const S = {
  op: [0, cut(14)], preto: [cut(14), cut(18)], vo: [cut(18), cut(30)], carta: [cut(30), cut(34)], nunca: [cut(34), cut(40)],
  irmao: [cut(40), cut(52)], fala: [cut(52), POOF], fim: [POOF, t(58) - 2], explico: [t(58) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';
const VO_1974 = cut(25);

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 9, 'QUEM FALA "NO MEU TEMPO NÃO ERA ASSIM"...', {2: Y, 3: Y, 4: Y, 5: Y, 6: Y, 7: Y}], [10, 13, undefined, {0: R}], [14, 17, undefined, {1: R, 2: R, 3: R}],
  [18, 24, undefined, {6: Y}], [25, 29, undefined, {4: Y}], [30, 33, undefined, {1: Y}],
  [34, 39, undefined, {3: Y}], [40, 47, undefined, {2: Y}], [48, 51], [52, 57, undefined, {0: R, 1: R, 2: R}], [58, 59],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, () => P2.magenta);

// ---------- sépia ----------
const sepiaHex = (h: string) => {
  const n = parseInt(h.slice(1, 7), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(l * 1.08 + 18)}${c(l * 0.96 + 8)}${c(l * 0.74)}`;
};
const sepiaDeep = (x: unknown): unknown => {
  if (typeof x === 'string') return /^#[0-9a-fA-F]{6}$/.test(x) ? sepiaHex(x) : x;
  if (Array.isArray(x)) return x.map(sepiaDeep);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sepiaDeep(v)]));
  return x;
};
export const sepiaChar = (ch: CharDef) => sepiaDeep(ch) as CharDef;
const SEPIA_CSS = (k: number) => `grayscale(${k}) sepia(${k * 0.75}) contrast(${1 + k * 0.08})`;

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euT: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  irmao: {o: {skin: '#C68B5E', top: {kind: 'camiseta', c: '#E5484D', logo: '7', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B2733', shoes: '#F2F2F2'}}, h: {style: 'cacheado', c: '#1E1A22'}},
  voh: CH.cli,
};
const HOLD = {armR: [-1.75, 0, 0.1] as V3};
const SENTA = {legL: [-1.45, 0, 0.2] as V3, legR: [-1.45, 0, -0.2] as V3};
const danca = (f: number) => ({armL: [-2.4 + Math.sin(f / 4) * 0.7, 0, -0.4] as V3, armR: [-1.75, 0, 0.1] as V3, legL: [Math.max(0, Math.sin(f / 4)) * -0.5, 0, 0] as V3, head: [0, Math.sin(f / 4) * 0.25, Math.sin(f / 4) * 0.1] as V3});

// ---------- objetos ----------
export const Celular: React.FC<{p?: V3}> = ({p = [-0.45, 2.25, 1.15]}) => <group position={p}>
  <B p={[0, 0, 0]} s={[0.26, 0.46, 0.05]} c="#1A1A22" round={0.03} />
  <B p={[0, 0, 0.028]} s={[0.22, 0.4, 0.01]} c="#7CC7FF" emissive="#7CC7FF" ei={0.8} round={0.01} />
</group>;
export const TVTubo: React.FC<{f: number; on?: boolean}> = ({f, on = true}) => <group>
  {[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.3, 0]} s={[0.1, 0.6, 0.1]} c="#5A3A22" round={0.02} />)}
  <B p={[0, 1.15, 0]} s={[1.8, 1.3, 1.2]} c="#8A5A34" round={0.1} />
  <B p={[-0.2, 1.15, 0.6]} s={[1.15, 0.95, 0.04]} c="#CFD6D0" emissive={on ? '#E8F0EA' : '#000000'} ei={on ? 0.35 + 0.08 * Math.sin(f * 1.3) : 0} round={0.12} />
  {[0, 1].map((i) => <mesh key={i} position={[0.65, 1.35 - i * 0.35, 0.62]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.06, 14]} /><meshStandardMaterial color="#2B2733" /></mesh>)}
  {[-1, 1].map((s) => <B key={s} p={[s * 0.35, 2.25, -0.1]} r={[0, 0, -s * 0.45]} s={[0.04, 0.9, 0.04]} c="#9AA0A8" round={0.01} metal={0.6} />)}
</group>;
const Sofa: React.FC<{c: string}> = ({c}) => <group>
  <B p={[0, 0.4, 0]} s={[3.2, 0.8, 1.2]} c={c} round={0.12} />
  <B p={[0, 1.1, -0.5]} s={[3.2, 1.2, 0.3]} c={c} round={0.12} />
  {[-1.6, 1.6].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.3, 0.9, 1.2]} c={c} round={0.1} />)}
</group>;
export const Envelope: React.FC<{p: V3; r?: number}> = ({p, r = 0}) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0, 0]} s={[0.7, 0.04, 0.46]} c="#EFE3C8" round={0.01} />
  <B p={[0.22, 0.025, -0.12]} s={[0.14, 0.01, 0.16]} c="#C0392B" round={0.005} />
</group>;
/** sala de 1974: papel de parede, TV de tubo, sofá, quadro, rádio */
export const Sala74: React.FC<{f: number}> = ({f}) => <group>
  <Sala wall="#D9A86C" floor="#8A5A34" />
  {Array.from({length: 11}, (_, i) => <B key={i} p={[-6.4 + i * 1.28, 3.5, -5.38]} s={[0.12, 7, 0.02]} c="#B07A40" round={0.005} shadow={false} />)}
  <group position={[2.6, 0, -3.4]} rotation={[0, -0.5, 0]}><TVTubo f={f} /></group>
  <group position={[-1.4, 0, -4.2]}><Sofa c="#C46A3A" /></group>
  <B p={[-1.4, 4.0, -5.35]} s={[1.6, 1.1, 0.06]} c="#5A3A22" round={0.02} />
  <B p={[-1.4, 4.0, -5.31]} s={[1.35, 0.85, 0.02]} c="#E8D8B0" round={0.01} />
  <Placa p={[3.6, 5.4, -5.35]} w={2.2} h={0.8} text="1974" bg="#F4E6C8" fg="#8A3A22" frame="#5A3A22" />
</group>;
const SalaHoje: React.FC = () => <group>
  <Sala wall="#E9EEF2" floor="#C9CDD2" />
  <B p={[2.4, 3.4, -5.35]} s={[3.2, 1.9, 0.08]} c="#1A1A22" round={0.03} />
  <B p={[2.4, 3.4, -5.3]} s={[3.0, 1.7, 0.02]} c="#3D7BD9" emissive="#3D7BD9" ei={0.4} round={0.01} />
  <group position={[-1.4, 0, -4.2]}><Sofa c="#5B6B8A" /></group>
  <B p={[-4.6, 1.0, -4.9]} s={[1.2, 2.0, 0.6]} c="#D9DDE3" round={0.05} />
  <Placa p={[-1.4, 4.4, -5.35]} w={2.4} h={1.2} text={'LAR\nDOCE LAR'} bg="#FFFFFF" fg="#3E5A8C" frame="#3E5A8C" />
</group>;

const Ano: React.FC<{at: number; until: number; from: number; to: number; dur: number}> = ({at, until, from, to, dur}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const y = Math.round(interpolate(f, [at + 4, at + 4 + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const done = y === to;
  const s = pop(f, at, 9) * (done ? 1 + Math.max(0, 0.25 - (f - at - 4 - dur) * 0.05) : 1);
  return (
    <div style={{position: 'absolute', left: 540, top: 250, transform: `translateX(-50%) scale(${s}) rotate(${done ? -5 : 3}deg)`, textAlign: 'center', fontFamily: F2}}>
      <div style={{width: 470, background: '#fff', border: `9px solid ${P2.ink}`, borderRadius: 34, overflow: 'hidden', boxShadow: '10px 12px 0 rgba(0,0,0,0.35)'}}>
        <div style={{background: '#8A5A34', color: '#fff', fontSize: 62, padding: '6px 0', borderBottom: `9px solid ${P2.ink}`, WebkitTextStroke: `5px ${P2.ink}`, paintOrder: 'stroke fill'}}>ANO</div>
        <div style={{fontSize: 190, color: done ? '#B5652A' : P2.ink, lineHeight: 1.05}}>{y}</div>
      </div>
    </div>
  );
};

export const MeuTempo: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (i0: number, i1: number) => W.slice(i0, i1 + 1).some((w) => f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const euTalk = talking(52, 57) || talking(58, 59);
  let sep = 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'op') {
      const cinza = f >= OP_POP;
      const keys: CK[] = f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
        : [cc(OP_CUT, [-1.95, 1.5, -3.9], 8, 6, 5.0, 34), cc(OP_POP, [-2.0, 1.45, -3.85], 8, 6, 4.6, 34), cc(OP_POP + 12, [-2.0, 1.35, -3.8], 10, 7, 5.2, 34), cc(S.op[1], [-2.0, 1.35, -3.8], 12, 7, 5.0, 34)];
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_MT} />
          {f < SOME && <Hum p={[-2.35, 0.24, -4.15]} r={0.55}><P base={base} ch={cinza ? sepiaChar(C.voh) : C.voh} p={[0, 0, 0]} expr={cinza ? 'choque' : 'bravo'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0} pose={cinza ? {armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3]} : {armR: [-1.5, 0, 0.3]}} /></Hum>}
          <Hum p={[-1.55, 0.24, -4.0]} r={-0.4}><group scale={0.72}>
            <P base={base} ch={C.irmao} p={[0, 0, 0]} expr={f >= SOME ? 'susto' : cinza ? 'choque' : 'feliz'} blink={blinkAt(f, 5)} pose={HOLD}><Celular /></P>
          </group></Hum>
          <Hum p={[-2.35, 0.24, -4.15]}><Poof at={SOME} p={[0, 0.6, 0]} s={0.6} /></Hum>
        </group>
        <Cam f={f} keys={keys} />
      </>;
    } else if (sc === 'preto' || (sc === 'vo' && f >= VO_1974)) {
      sep = sc === 'preto' ? interpolate(f, [t(14) - 2, t(14) + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
      const sentado = sc === 'vo';
      const keys: CK[] = sc === 'preto' ? [ck(S.preto[0], [0.2, 2.0, -1.8], 14, 6, 5.0, 36), ck(S.preto[1], [0.2, 2.0, -1.8], 8, 6, 4.4, 36)]
        : [ck(VO_1974, [-0.6, 2.5, -3.6], 22, 8, 5.6, 38), ck(S.vo[1], [-0.6, 2.5, -3.6], 14, 8, 5.0, 38)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFE4BC" />
        <Sala74 f={f} />
        {sentado
          ? <P base={base} ch={C.voh} p={[-1.4, 0.55, -3.9]} r={0.35} expr="feliz" blink={blinkAt(f, 3)} pose={SENTA} />
          : <P base={base} ch={C.voh} p={[0.2, 0, -1.8]} r={0.15} expr="sorrisao" blink={blinkAt(f, 3)} pose={{armR: [-2.4, 0, -0.7]}} />}
        <Cam warm f={f} keys={keys} />
      </>;
    } else if (sc === 'vo') {
      // 2010: o vô reclamando do celular do neto
      const keys: CK[] = [ck(S.vo[0], [0.2, 1.8, -2.0], 10, 6, 5.2, 36), ck(VO_1974, [0.2, 1.8, -2.0], 4, 6, 4.6, 36)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
        <SalaHoje />
        <P base={base} ch={C.voh} p={[-0.6, 0, -2.2]} r={0.5} expr="bravo" talk={Math.floor(f / 3) % 2 === 0 && f < t(24)} blink={blinkAt(f, 3)} pose={{armR: [-1.5, 0, 0.3]}} />
        <group position={[1.2, 0, -1.8]} rotation={[0, -0.5, 0]} scale={0.62}>
          <P base={base} ch={C.irmao} p={[0, 0, 0]} expr="feliz" blink={blinkAt(f, 5)} pose={HOLD}><Celular /></P>
        </group>
        <Cam warm f={f} keys={keys} />
      </>;
    } else {
      // nossa sala, hoje
      const eu = sc === 'fim' || sc === 'explico' ? sepiaChar(C.euT) : C.euT;
      const virou = sc === 'fim' || sc === 'explico';
      const nCartas = sc === 'carta' ? Math.min(14, Math.floor((f - S.carta[0]) / 3)) : 0;
      const keys: CK[] = sc === 'carta' ? [ck(S.carta[0], [0.6, 1.5, -1.4], 6, 14, 5.0, 36), ck(S.carta[1], [0.6, 1.5, -1.4], 0, 14, 4.5, 36)]
        : sc === 'nunca' ? [ck(S.nunca[0], [0.6, 2.4, -1.4], -8, 3, 2.6, 32), ck(S.nunca[1], [0.6, 2.42, -1.4], -2, 3, 2.1, 32)]
        : sc === 'irmao' ? [ck(S.irmao[0], [0.0, 1.7, -1.4], 8, 6, 4.6, 36), ck(S.irmao[1], [0.0, 1.75, -1.4], 2, 6, 4.0, 36)]
        : sc === 'fala' ? [ck(S.fala[0], [0.6, 2.4, -1.4], 6, 3, 2.4, 32), ck(POOF, [0.6, 2.42, -1.4], 2, 3, 1.9, 32)]
        : sc === 'fim' ? [ck(POOF, [0.8, 1.5, -1.2], 0, 10, 6.0, 38), ck(S.fim[1], [0.8, 1.5, -1.2], 4, 10, 5.4, 38)]
        : [ck(S.explico[0], [0.6, 2.2, -1.4], -4, 6, 3.4, 34), ck(MT_DURATION, [0.6, 2.22, -1.4], 0, 6, 2.9, 34)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
        <SalaHoje />
        <P base={base} ch={eu} p={[0.6, 0, -1.4]} r={sc === 'irmao' ? -0.6 : 0}
          expr={sc === 'carta' ? 'desconfiado' : sc === 'nunca' ? 'confiante' : sc === 'irmao' ? 'desconfiado' : sc === 'fala' ? 'bravo' : sc === 'fim' ? 'choque' : 'triste'}
          oculos={sc === 'nunca'} talk={euTalk} blink={blinkAt(f, 9)}
          pose={sc === 'carta' ? {armR: [-1.4, 0, 0.1], armL: [-1.4, 0, -0.1]} : sc === 'nunca' ? {armL: [-1.2, 0, -0.9], armR: [-1.2, 0, 0.9]} : sc === 'fala' ? {armR: [-1.6, 0, 0.2]} : sc === 'fim' ? {armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3]} : {}}>
          {sc === 'carta' && <group position={[0, 2.05, 1.1]} rotation={[Math.PI / 2 - 0.3, 0, 0]}><Envelope p={[0, 0, 0]} /></group>}
        </P>
        {Array.from({length: nCartas}, (_, i) => <Envelope key={i} p={[-0.3 + Math.sin(i * 2.3) * 0.9, 0.03 + i * 0.045, -0.4 + Math.cos(i * 1.7) * 0.6]} r={i * 0.9} />)}
        {(sc === 'irmao' || virou || sc === 'fala') && <group position={[-1.0, 0, -0.9]} rotation={[0, virou ? 0.5 : 0.7, 0]} scale={0.72}>
          <P base={base} ch={C.irmao} p={[0, 0, 0]} expr={virou ? 'sorrisao' : 'feliz'} blink={blinkAt(f, 3)} pose={sc === 'irmao' ? danca(f) : HOLD}><Celular /></P>
        </group>}
        {virou && <group position={[2.4, 0, -0.6]} rotation={[0, -0.6, 0]}><TVTubo f={f} /></group>}
        <Poof at={POOF} p={[0.6, 0.6, -0.6]} s={1.2} />
        <Poof at={POOF + 3} p={[2.4, 0.8, -0.6]} s={0.8} />
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('meutempo/mix.wav')} />
      {base && <AbsoluteFill style={{filter: sep > 0 ? SEPIA_CSS(sep) : undefined}}>
        <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>
      </AbsoluteFill>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'NO MEU TEMPO\nNÃO ERA ASSIM!'} />
      <Stamp at={OP_POP + 2} until={S.op[1]} x={540} y={300} text="VOLTOU PRO PASSADO!" color="#B5652A" size={92} r={-6} />
      {f >= t(16) && f < S.preto[1] && <Big2 at={t(16)} top={300} size={104} color="#F4E6C8" shadow="#5A3A22">PRETO E BRANCO.</Big2>}
      <Bolha at={S.vo[0] + 4} until={t(24)} x={70} y={380} tail="l" r={-4} text={'NO MEU TEMPO\nNÃO ERA ASSIM!'} />
      {f >= t(24) && f < VO_1974 && <Big2 at={t(24)} top={300} size={180} color={P2.yellow} shadow={P2.magenta}>2010</Big2>}
      <Ano at={VO_1974 + 2} until={S.vo[1]} from={2010} to={1974} dur={30} />
      {f >= t(32) && f < S.carta[1] && <Big2 at={t(32)} top={300} size={140} color={P2.yellow} shadow={P2.magenta}>TODA SEMANA.</Big2>}
      {f >= t(37) && f < S.nunca[1] && <Big2 at={t(37)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      <Stamp at={POOF + 2} until={S.fim[1]} x={540} y={300} text="EM PRETO E BRANCO!" color="#B5652A" size={96} r={-6} />
      {[OP_POP, VO_1974, POOF].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
