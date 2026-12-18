import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/engole/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0} from '../tochegando/TC';
import {Boca} from '../fome/FOME';
import {QuartoX} from '../achar/ACH';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const ENG_DURATION = sec(W[W.length - 1].end + 0.12);
export const PLACA_ENG = 'AVISO:\n"ENGOLE O CHORO"\n= ENGOLE MESMO';

const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const GULP_J = t(17) - 2;
const MAE_END = sec(W[40].end + 0.08);
const GULP = MAE_END + 4;
const STEP = [GULP + 6, GULP + 14, GULP + 22];
const FLY = GULP + 30;

const S = {
  rua: [0, cut(12)], jef: [cut(12), cut(24)], quarto: [cut(24), cut(33)], wifi: [cut(33), cut(37)],
  mae: [cut(37), MAE_END], gulp: [MAE_END, t(41) - 2], explico: [t(41) - 2, 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 6, 'QUEM FALA "ENGOLE O CHORO"...', {2: Y, 3: Y, 4: Y}], [7, 9, undefined, {2: R}], [10, 11, undefined, {1: R}],
  [12, 16, undefined, {1: Y}], [17, 17, undefined, {0: R}], [18, 23, undefined, {3: Y}],
  [24, 28, undefined, {3: Y}], [29, 32], [33, 33], [34, 36, undefined, {1: Y}],
  [37, 40, undefined, {0: R, 1: R, 2: R}], [41, 42],
];
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euE: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#F2F2F2'}}, h: {style: 'franja', c: '#1E1A22'}},
  maeE: {o: {skin: '#B97A50', top: {kind: 'listrada', c: '#2BA59A', c2: '#F4F1E8'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#6B3A2A'}}, h: {style: 'coque', c: '#3A2418'}},
  jefR: {o: {skin: '#E2B48A', top: {kind: 'camiseta', c: '#3DBF6B', logo: '9', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B2733', shoes: '#F2F2F2'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
};
const MOLETOM = '#3E5A8C';
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)});
/** inchaço em pulos: k vai de 0 a 1 com um "boing" a cada etapa */
const boing = (f: number, at: number) => {
  const d = f - at;
  if (d < 0) return 0;
  return 1 + Math.exp(-d / 3.5) * Math.sin(d * 1.1) * 0.25 - Math.exp(-d / 2);
};

// ---------- props ----------
/** corpo inchado (balão), no espaço do boneco */
export const Inchado: React.FC<{k: number; c: string; skin: string}> = ({k, c, skin}) => k <= 0.01 ? null : <group>
  <mesh position={[0, 1.4, 0.05]} scale={[0.55 + 0.85 * k, 0.6 + 0.2 * k, 0.45 + 0.75 * k]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={c} roughness={0.75} /></mesh>
  <mesh position={[0, 1.95 + 0.08 * k, 0.05]} scale={[0.36 + 0.3 * k, 0.15, 0.3 + 0.25 * k]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#EDEDED" roughness={0.8} /></mesh>
  {k > 0.3 && <Boca skin={skin} k={0.8 + 0.6 * k} />}
</group>;
const POSE_BALAO = (f: number, ph = 0) => ({armL: [0, 0, -1.25 + Math.sin(f / 5 + ph) * 0.12] as V3, armR: [0, 0, 1.25 - Math.sin(f / 5 + ph) * 0.12] as V3, legL: [0.25 + Math.sin(f / 4 + ph) * 0.3, 0, -0.15] as V3, legR: [0.25 - Math.sin(f / 4 + ph) * 0.3, 0, 0.15] as V3});

/** linha reta entre dois pontos */
export const Corda: React.FC<{a: V3; b: V3; c?: string; w?: number}> = ({a, b, c = '#F4F4F4', w = 0.015}) => {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
  const d = Bv.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = A.clone().add(Bv).multiplyScalar(0.5);
  return <mesh position={m.toArray()} quaternion={q}><cylinderGeometry args={[w, w, d.length(), 6]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>;
};
const Sorvete: React.FC<{caido: boolean}> = ({caido}) => caido
  ? <group><mesh position={[0, 0.06, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color="#FF9EC4" roughness={0.4} /></mesh>
    <mesh position={[0.16, 0.06, 0.05]} rotation={[0, 0, 1.4]}><coneGeometry args={[0.07, 0.22, 12]} /><meshStandardMaterial color="#D9A25A" roughness={0.8} /></mesh></group>
  : <group position={[-0.45, 2.15, 1.1]}>
    <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.12, 0.34, 14]} /><meshStandardMaterial color="#D9A25A" roughness={0.8} /></mesh>
  </group>;
const Bike: React.FC = () => <group rotation={[0, 0, Math.PI / 2 - 0.08]}>
  {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.38, 0.05, 8, 24]} /><meshStandardMaterial color="#1E1E24" roughness={0.6} /></mesh>)}
  <B p={[0, 0.2, 0]} s={[1.1, 0.07, 0.07]} c="#E5484D" round={0.02} />
  <B p={[-0.15, 0.05, 0]} r={[0, 0, 0.9]} s={[0.07, 0.6, 0.07]} c="#E5484D" round={0.02} />
  <B p={[0.4, 0.3, 0]} r={[0, 0, -0.3]} s={[0.07, 0.6, 0.07]} c="#E5484D" round={0.02} />
  <B p={[0.48, 0.6, 0]} s={[0.06, 0.06, 0.6]} c="#2B2733" round={0.02} />
  <B p={[-0.3, 0.42, 0]} s={[0.3, 0.08, 0.16]} c="#2B2733" round={0.03} />
</group>;
const Pombo: React.FC<{f: number}> = ({f}) => <group scale={0.55}>
  <mesh position={[0, 0.25, 0]} scale={[1, 0.8, 1.4]}><sphereGeometry args={[0.25, 14, 10]} /><meshStandardMaterial color="#8A8F9C" roughness={0.8} /></mesh>
  <mesh position={[0, 0.5, 0.25]}><sphereGeometry args={[0.15, 12, 10]} /><meshStandardMaterial color="#6F7585" roughness={0.8} /></mesh>
  <B p={[0, 0.48, 0.42]} s={[0.07, 0.05, 0.12]} c="#E5A23D" round={0.02} />
  {[-0.07, 0.07].map((x) => <B key={x} p={[x, 0.55, 0.38]} s={[0.035, 0.035, 0.02]} c="#FF8A3D" round={0.01} shadow={false} />)}
  <B p={[0, 0.25, -0.38]} r={[0.4, 0, 0]} s={[0.22, 0.05, 0.25]} c="#5A606E" round={0.02} />
  <group rotation={[0, 0, Math.sin(f / 6) * 0.1]}>{[-0.24, 0.24].map((x) => <B key={x} p={[x, 0.28, -0.02]} s={[0.05, 0.22, 0.4]} c="#6F7585" round={0.03} />)}</group>
</group>;
const BandAid: React.FC = () => <B p={[0.15, 0.55, 0.16]} s={[0.22, 0.12, 0.02]} c="#E8B48C" round={0.02} shadow={false} />;
/** lágrimas em jato, estilo desenho */
const Jato: React.FC<{f: number; on: number}> = ({f, on}) => on <= 0 ? null : <group>
  {[-1, 1].map((sd) => Array.from({length: 12}, (_, i) => {
    const ph = ((f * 0.07 + i / 12) % 1);
    return <mesh key={`${sd}${i}`} position={[sd * (0.2 + ph * 1.1 * on), 2.45 + ph * 0.5 - ph * ph * 2.0, 0.45 + ph * 0.25]} scale={0.6 + 0.4 * (1 - ph)}>
      <sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#7FD8FF" emissive="#4FB8FF" emissiveIntensity={0.4} roughness={0.1} transparent opacity={0.85} />
    </mesh>;
  }))}
</group>;
const Celular: React.FC = () => <group position={[-0.45, 2.3, 1.15]}>
  <B p={[0, 0, 0]} s={[0.26, 0.46, 0.05]} c="#1A1A22" round={0.03} />
  <B p={[0, 0, 0.028]} s={[0.21, 0.38, 0.01]} c="#7FD8FF" emissive="#7FD8FF" ei={0.8} round={0.01} shadow={false} />
</group>;
/** fio de poste a poste (coordenadas da Cidade) */
const Fio: React.FC = () => <>{[0, 0.35].map((dy) => <B key={dy} p={[-3, 4.25 - dy, -3.4]} s={[18, 0.035, 0.035]} c="#1E1E24" round={0.01} shadow={false} />)}</>;
/** ícone de Wi-Fi com X vermelho (overlay) */
const WifiX: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const s = interpolate(f - at, [0, 5, 9], [0.2, 1.15, 1], {extrapolateRight: 'clamp'});
  const x = interpolate(f - at, [6, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 540, top: 330, transform: `translateX(-50%) scale(${s}) rotate(-4deg)`, width: 420, height: 380, background: 'rgba(255,255,255,0.95)', borderRadius: 60, border: `14px solid ${P2.ink}`, boxShadow: `14px 18px 0 ${P2.magenta}`}}>
    <svg viewBox="0 0 100 90" width="100%" height="100%">
      {[38, 26, 14].map((r, i) => <path key={r} d={`M ${50 - r} ${70 - r * 0.62} A ${r} ${r} 0 0 1 ${50 + r} ${70 - r * 0.62}`} fill="none" stroke="#9AA1AB" strokeWidth={7} strokeLinecap="round" opacity={1 - i * 0.1} />)}
      <circle cx={50} cy={72} r={5.5} fill="#9AA1AB" />
      <g opacity={x} transform={`translate(50 45) scale(${0.6 + 0.4 * x})`}><path d="M -30 -30 L 30 30 M 30 -30 L -30 30" stroke="#E5484D" strokeWidth={12} strokeLinecap="round" /></g>
    </svg>
  </div>;
};

export const Engole: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c');
  const euTalk = talking('n', 24, 36);

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      // pracinha: criança chora, mãe manda engolir, criança vira balão
      const k = ease(f, OP_POP, OP_POP + 10) * boing(f, OP_POP);
      const up = interpolate(f, [OP_POP + 8, S.rua[1]], [0, 2.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * (2 - x)});
      const kidP: V3 = [-1.55, 0.24 + up, -4.0];
      const sway = Math.sin(f / 14) * 0.08 * Math.min(1, up);
      const hand: V3 = [-2.25, 0.24 + 3.2 / K, -3.75];
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_ENG} />
          <Hum p={[-2.35, 0.24, -4.15]} r={0.55}><P base={base} ch={C.fiel2} p={[0, 0, 0]} expr={f >= OP_POP ? 'confiante' : 'bravo'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0} pose={f >= OP_POP + 6 ? {armR: [-2.7, 0, 0.15]} : {armR: [-1.6, 0, 0.35]}} /></Hum>
          <Hum p={kidP} r={-0.4 + sway}><group scale={0.72}>
            <P base={base} ch={C.kid} p={[0, 0, 0]} expr={k > 0.2 ? 'susto' : 'chorando'} blink={false} pose={k > 0.2 ? POSE_BALAO(f) : {armL: [-0.5, 0, -0.3], armR: [-0.5, 0, 0.3]}}>
              <Inchado k={k} c="#FFD23F" skin="#8A5634" />
              {k <= 0.2 && <Jato f={f} on={0.5} />}
            </P></group></Hum>
          <Hum p={[-1.2, 0.24, -3.6]}><Sorvete caido /></Hum>
          {f >= OP_POP + 6 && <Corda a={hand} b={[kidP[0] + 0.05, kidP[1] + 0.25, kidP[2] + 0.05]} w={0.008} />}
        </group>
        <Cam f={f} keys={f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
          : f < OP_POP + 10 ? [cc(OP_CUT, [-1.95, 1.7, -4.0], 6, 5, 4.6, 34), cc(OP_POP + 10, [-1.9, 1.85, -4.0], 4, 5, 4.3, 34)]
          : [cc(OP_POP + 10, [-1.9, 2.3, -4.0], 4, -2, 4.8, 36), cc(S.rua[1], [-1.85, 3.0, -4.0], 2, -12, 5.6, 36)]} />
      </>;
    } else if (sc === 'jef' || sc === 'explico') {
      // Jefferson: bike, joelho, engoliu, preso no fio do poste. "Explico": eu flutuando do lado dele
      const ex = sc === 'explico';
      const k = ex ? 1 : ease(f, GULP_J, GULP_J + 10) * boing(f, GULP_J);
      const rise = ex ? 1 : interpolate(f, [GULP_J + 10, t(18) + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x)});
      const stuck = rise >= 1;
      const wob = stuck ? Math.sin(f / 9) * 0.06 : 0;
      const jP: V3 = [-10.7 + rise * 0.1, 0.24 + rise * 2.55, -3.0 - rise * 0.4];
      const euY = ex ? 2.5 + Math.sin(f / 10) * 0.04 : 0;
      const keys: CK[] = ex
        ? [cc(S.explico[0], [-9.9, 3.75, -3.0], -4, 2, 6.4, 34), cc(ENG_DURATION, [-9.9, 3.77, -3.0], 0, 2, 5.8, 34)]
        : f < GULP_J + 6 ? [cc(S.jef[0], [-10.9, 1.1, -3.0], 14, 8, 5.8, 36), cc(GULP_J + 6, [-10.85, 1.15, -3.0], 10, 8, 5.2, 36)]
        : f < t(18) - 2 ? [cc(GULP_J + 6, [-10.7, 1.6, -3.1], 10, 2, 4.6, 36), cc(t(18) - 2, [-10.65, 2.4, -3.2], 8, -4, 5.0, 36)]
        : [cc(t(18) - 2, [-10.6, 4.0, -3.4], 22, -10, 5.4, 36), cc(S.jef[1], [-10.6, 4.05, -3.4], 16, -10, 4.8, 36)];
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_ENG} />
          <Fio />
          <Hum p={[-11.4, 0.24, -2.7]}><group rotation={[0, 0.3, 0]}><Bike /></group></Hum>
          <Hum p={jP} r={0.25 + wob}>
            <P base={base} ch={C.jefR} p={[0, 0, 0]} expr={ex ? 'sorrisao' : stuck ? 'triste' : k > 0.2 ? 'susto' : 'chorando'} blink={blinkAt(f, 4)}
              pose={ex ? {...POSE_BALAO(f, 1), armR: [0, 0, 2.6 + Math.sin(f / 3) * 0.3]} : k > 0.2 ? POSE_BALAO(f, 1) : {legL: [-0.4, 0, 0], armL: [-0.8, 0, -0.2], armR: [-0.8, 0, 0.2]}}>
              <Inchado k={k} c="#3DBF6B" skin="#E2B48A" />
              {k <= 0.2 && <><BandAid /><Jato f={f} on={0.5} /></>}
              {(stuck || ex) && <group position={[0.05, 3.05, 0]}><Pombo f={f} /></group>}
            </P>
          </Hum>
          {ex && <Hum p={[-9.1, euY, -2.9]} r={-0.35}>
            <P base={base} ch={C.euE} p={[0, 0, 0]} expr="nervoso" face={{sweat: 1}} talk={talking('n', 41, 42)} blink={blinkAt(f, 2)} pose={POSE_BALAO(f)}>
              <Inchado k={1} c={MOLETOM} skin="#C68B5E" />
            </P></Hum>}
        </group>
        <Cam f={f} keys={keys} />
      </>;
    } else {
      // quarto: confiante → Wi-Fi caiu → mãe → GULP → incha e sobe
      const k = sc === 'gulp' ? STEP.reduce((a, s, i) => a + (f >= s ? (1 / 3) * boing(f, s) : 0) * (i === 0 ? 1 : 1), 0) : 0;
      const up = sc === 'gulp' ? interpolate(f, [FLY, S.gulp[1]], [0, 4.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x}) : 0;
      const chora = sc === 'wifi' && f >= t(34) - 2;
      const ex = sc === 'quarto' ? 'confiante' : sc === 'wifi' ? (chora ? 'chorando' : 'triste') : sc === 'mae' ? 'chorando' : 'susto';
      const maeIn = sc === 'mae' || sc === 'gulp';
      const keys: CK[] = sc === 'quarto' ? [ck(S.quarto[0], [0.3, 2.35, -1.2], -8, 3, 2.6, 32), ck(S.quarto[1], [0.3, 2.37, -1.2], -2, 3, 2.1, 32)]
        : sc === 'wifi' ? [ck(S.wifi[0], [0.3, 2.4, -1.2], 6, 2, 2.2, 32), ck(S.wifi[1], [0.3, 2.42, -1.2], 2, 2, 1.8, 32)]
        : sc === 'mae' ? (f < t(39) ? [ck(S.mae[0], [4.4, 2.5, -4.6], -30, 3, 2.4, 32), ck(t(39), [4.4, 2.52, -4.6], -26, 3, 2.1, 32)]
          : [ck(t(39), [0.3, 2.4, -1.2], 4, 2, 2.0, 32), ck(S.mae[1], [0.3, 2.42, -1.2], 2, 2, 1.8, 32)])
        : [ck(S.gulp[0], [1.6, 2.3, -2.4], -14, 6, 6.2, 38), ck(FLY, [1.6, 2.4, -2.4], -14, 6, 6.0, 38), ck(S.gulp[1], [1.0, 5.6, -2.4], -10, -6, 7.0, 38)];
      scene = <>
        <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
        <QuartoX />
        <P base={base} ch={C.euE} p={[0.3, up, -1.2]} r={sc === 'mae' ? 0.35 : 0} expr={ex} oculos={sc === 'quarto'} talk={euTalk} blink={blinkAt(f, 9)}
          pose={sc === 'quarto' ? {armL: [-1.2, 0, -0.9], armR: [-1.2, 0, 0.9]} : k > 0.05 ? POSE_BALAO(f) : {armR: [-1.75, 0, 0.1]}}>
          {(sc === 'wifi' || sc === 'mae') && <Celular />}
          {(chora || sc === 'mae') && <Jato f={f} on={sc === 'mae' ? 1 : interpolate(f, [t(34) - 2, t(35) + 6], [0.3, 1], {extrapolateRight: 'clamp'})} />}
          <Inchado k={k} c={MOLETOM} skin="#C68B5E" />
        </P>
        {maeIn && <P base={base} ch={C.maeE} p={[4.4, 0, -4.6]} r={-0.75} expr={sc === 'gulp' && f > FLY ? 'choque' : 'bravo'} talk={maeTalk} blink={blinkAt(f, 2)}
          pose={sc === 'mae' ? {armR: [-1.6, 0, -0.2], armL: [0, 0, -0.35]} : {armL: [0, 0, -0.5], armR: [0, 0, 0.5]}} />}
        <Cam warm f={f} keys={keys} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('engole/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bolha at={OP_BUB} until={OP_POP + 4} x={70} y={360} tail="l" r={-4} text={'ENGOLE\nO CHORO!'} />
      <Stamp at={OP_POP + 2} until={OP_POP + 34} x={540} y={300} text="ENGOLIU!" color="#E5484D" size={140} r={-6} />
      <Stamp at={GULP_J + 2} until={GULP_J + 34} x={540} y={300} text="ENGOLIU!" color="#E5484D" size={140} r={-6} />
      <Stamp at={GULP + 2} until={S.gulp[1]} x={540} y={300} text="ENGOLIU!" color="#E5484D" size={140} r={-6} />
      {f >= t(27) && f < S.quarto[1] && <Big2 at={t(27)} top={300} size={160} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      {f >= t(18) && f < S.jef[1] && <Big2 at={t(22) - 2} top={260} size={110} color="#fff" shadow={P2.cyan} r={3}>ATÉ HOJE.</Big2>}
      <WifiX at={t(35) - 2} until={S.wifi[1]} />
      {[OP_POP, GULP_J, GULP].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
