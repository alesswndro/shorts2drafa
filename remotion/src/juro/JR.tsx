import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/juro/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Moto} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, Flash, blinkAt, Barba} from '../cinco/Cinco';
import {C as C0, Churrasqueira, Fone, Bobes, POSE_FONE} from '../tochegando/TC';
import {C as CL, Lajes, CadeiraPraia, Maquininha} from '../lajewifi/LW';
import {Casa} from '../maesabe/MS';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const JR_DURATION = sec(align.duration + 0.85);

const R_RUA = t(9) - 2, R_JEF = t(23) - 2, R_JORGE = t(37) - 2, R_MOTO = t(50) - 2;
export const R_EU = sec(W[79].end + 1.0);
const S = {
  rua: [0, cut(12)], churras: [cut(12), cut(28)], laje: [cut(28), cut(44)], garagem: [cut(44), cut(59)], sofa: [cut(59), cut(65)],
  mae: [cut(65), cut(74)], juro: [cut(74), R_EU], raio: [R_EU, cut(80)], explico: [cut(80), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';
export const PLACA_JURO = 'AVISO:\nJUROU MENTINDO\n= RAIO';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 6, undefined, {1: Y, 2: Y, 3: Y}], [7, 9, undefined, {2: R}], [10, 11, undefined, {0: R, 1: R}],
  [12, 16, undefined, {2: Y}], [17, 20, undefined, {3: Y}], [21, 27, 'LEVOU UM RAIO NO MEIO DO CHURRASCO.', {2: R}],
  [28, 31, undefined, {2: Y}], [32, 36, undefined, {2: Y}], [37, 39, undefined, {0: R}], [40, 43, undefined, {3: Y}],
  [44, 46, undefined, {2: Y}], [47, 49, undefined, {2: Y}], [50, 52, undefined, {0: R}], [53, 58, undefined, {5: Y}],
  [59, 63, undefined, {4: Y}], [64, 64, undefined, {0: Y}],
  [65, 73, 'FOI VOCÊ QUE COMEU O BOLO DA TUA VÓ?', {5: Y}],
  [74, 76, undefined, {0: Y, 1: Y, 2: Y}], [77, 79],
  [80, 81], [82, 83, 'NESSA CIDADE—'],
];
const Captions = makeCaptions2(W, CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0, ...CL,
  jefC: {o: {skin: '#E2B48A', top: {kind: 'camiseta', c: '#3DBF6B', logo: '10', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#F2F2F2'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
  motoP: {o: {skin: '#8A5634', top: {kind: 'jaqueta', c: '#E5484D', c2: '#F2F2F2'}, bottom: {kind: 'pijama', c: '#7FB3FF'}}},
};
export const burn = (c: CharDef, keepBottom = false): CharDef => ({
  o: {...c.o, skin: '#4A4448', top: {...c.o.top, c: '#2E2E33', c2: '#3A3A40', c3: '#3A3A40'}, bottom: keepBottom ? c.o.bottom : {...c.o.bottom, c: '#26262A', shoes: '#1A1A1A'}},
  h: {style: 'blackpower', c: '#151515'},
});

// ---------- efeitos ----------
/** raio em zigue-zague caindo do céu até `p` */
export const Raio: React.FC<{at: number; p: V3; f: number; top?: number}> = ({at, p, f, top = 14}) => {
  const k = f - at;
  const geo = React.useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const y = top - (top - p[1]) * (i / n);
      const j = i === 0 || i === n ? 0 : (((i * 7919) % 13) / 13 - 0.5) * 1.4;
      pts.push(new THREE.Vector3(p[0] + j, y, p[2] + j * 0.4));
    }
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < n; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    return new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 90, 0.09, 6, false);
  }, [p[0], p[1], p[2], top]);
  if (k < 0 || k > 5 || k === 2) return null;
  return <group>
    <mesh geometry={geo}><meshStandardMaterial color="#FFFFFF" emissive="#BFE6FF" emissiveIntensity={6} /></mesh>
    <pointLight position={p} intensity={60} distance={10} color="#BFE6FF" />
  </group>;
};
/** fumacinha saindo de quem levou raio */
export const Fumaca: React.FC<{from: number; p: V3; f: number}> = ({from, p, f}) => {
  if (f < from) return null;
  return <group position={p}>
    {Array.from({length: 5}, (_, i) => {
      const k = ((f - from) / 30 + i / 5) % 1;
      const s = 0.18 + k * 0.35;
      return <B key={i} p={[Math.sin(i * 2.3 + f / 9) * 0.25, k * 1.6, Math.cos(i * 1.7) * 0.15]} s={[s, s, s]} c="#8A8A92" round={s * 0.45} shadow={false} opacity={0.7 * (1 - k)} />;
    })}
  </group>;
};
export const Chocolate: React.FC = () => <>
  <B p={[0.13, 2.33, 0.335]} s={[0.12, 0.07, 0.02]} c="#6B3418" round={0.03} shadow={false} />
  <B p={[-0.12, 2.3, 0.335]} s={[0.09, 0.06, 0.02]} c="#6B3418" round={0.03} shadow={false} />
  <B p={[0.16, 2.25, 0.335]} s={[0.05, 0.1, 0.02]} c="#6B3418" round={0.02} shadow={false} />
</>;
export const Prato: React.FC<{sujo?: boolean}> = ({sujo}) => <group position={[-0.5, 1.42, 0.86]}>
  <mesh castShadow><cylinderGeometry args={[0.34, 0.28, 0.05, 28]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>
  {sujo && <B p={[0.05, 0.035, 0.02]} s={[0.3, 0.02, 0.14]} c="#5A2E14" round={0.01} shadow={false} />}
</group>;
export const NuvemPreta: React.FC<{k: number; p: V3}> = ({k, p}) => k <= 0 ? null : (
  <group position={p} scale={k}>
    {[[0, 0, 0, 0.9], [0.9, -0.1, 0.1, 0.7], [-0.9, -0.05, -0.1, 0.75], [0.4, 0.35, -0.1, 0.65], [-0.4, 0.3, 0.15, 0.6]].map(([x, y, z, r], i) =>
      <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#4A4E5A" roughness={1} /></mesh>)}
  </group>
);
const Garagem: React.FC = () => (
  <group>
    <B p={[0, -0.05, 0]} s={[10, 0.1, 9]} c="#9A9A9E" round={0.02} rough={0.95} />
    <B p={[-4.2, 3, 0]} s={[0.2, 6, 9]} c="#C9C2B4" round={0.02} rough={0.95} />
    <B p={[0, 3, -4]} s={[10, 6, 0.2]} c="#BDB6A8" round={0.02} rough={0.95} />
    <B p={[0, 3, 4]} s={[10, 6, 0.2]} c="#BDB6A8" round={0.02} rough={0.95} />
    {[1.4, 2.4].map((y) => <B key={y} p={[-4.0, y, -1.5]} s={[0.4, 0.06, 2.6]} c="#8A5A34" round={0.02} />)}
    {[['#E5484D', -2.5], ['#2E8BE6', -1.9], ['#FFD23F', -1.2], ['#3DBF6B', -0.6]].map(([c, z], i) => <B key={i} p={[-3.95, 1.68 + (i % 2) * 1.0, z as number]} s={[0.3, 0.42, 0.3]} c={c as string} round={0.05} />)}
    <B p={[-4.05, 3.6, 1.8]} s={[0.1, 1.6, 2.2]} c="#6B4A2A" round={0.02} />
    {[1.2, 1.6, 2.0, 2.4].map((z, i) => <B key={z} p={[-3.95, 3.5 + (i % 2) * 0.3, z]} s={[0.06, 0.6, 0.12]} c="#8A8F98" metal={0.6} round={0.02} />)}
    <B p={[-4.0, 2.2, 2.6]} s={[0.1, 1.6, 0.9]} c="#FFFFFF" round={0.02} />
    <B p={[-3.94, 2.4, 2.6]} s={[0.02, 0.5, 0.6]} c="#3DBF6B" round={0.01} shadow={false} />
    {/* cavalete */}
    <B p={[0.1, 0.18, 0]} s={[0.25, 0.36, 0.9]} c="#4A4A52" metal={0.5} round={0.02} />
  </group>
);

// ---------- composição ----------
export const Juro: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const flap = Math.floor(f / 3) % 2 === 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const hit = f >= R_RUA + 2;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_JURO} />
          <Hum p={[-1.4, 0.24, -4.1]} r={0.25}>
            <P base={base} ch={hit ? burn(C.v3) : C.v3} p={[0, 0, 0]} pose={hit ? {armL: [0, 0, 0.6], armR: [0, 0, -0.6]} : POSE_FONE} expr={hit ? 'choque' : 'feliz'}
              talk={!hit && f >= t(6) - 6 && flap} blink={!hit && blinkAt(f, 3)}>{!hit && <Fone />}</P>
            <Raio at={R_RUA} p={[0, 2.9, 0]} f={f} />
            <Fumaca from={R_RUA + 3} p={[0, 2.9, 0]} f={f} />
          </Hum>
        </group>
        <Cam f={f} keys={f < t(6) - 4 ? [cc(0, [-2, 1.5, -4], 22, 34, 26, 50), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 9), cc(t(6) - 4, [-3.2, 3.3, -3.5], 8, 6, 7.5)]
          : [cc(t(6) - 4, [-1.4, 1.84, -4.1], 18, 4, 2.6, 32), cc(R_RUA, [-1.4, 1.84, -4.1], 12, 3, 2.2, 32), cc(S.rua[1], [-1.4, 1.75, -4.1], 6, 4, 3.0, 34)]} shake={f >= R_RUA && f < R_RUA + 10 ? 0.04 : 0} />
      </>;
    } else if (sc === 'churras') {
      const hit = f >= R_JEF + 2;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_JURO} />
          <Hum p={[1.5, 0.24, -4.05]}><Churrasqueira p={[0, 0, 0]} f={f} /></Hum>
          <Hum p={[2.55, 0.24, -3.75]} r={-0.6}><P base={base} ch={C.tio} p={[0, 0, 0]} expr={hit ? 'choque' : 'desconfiado'} blink={!hit && blinkAt(f, 2)} pose={{armR: [-1.2, 0, 0.3]}} /></Hum>
          <Hum p={[3.3, 0.24, -5.1]} r={-0.4}><P base={base} ch={C.v1} p={[0, 0, 0]} expr={hit ? 'susto' : 'desconfiado'} blink={blinkAt(f, 5)} pose={{armL: [-1.3, 0, 0.2]}} /></Hum>
          <Hum p={[0.45, 0.24, -3.7]} r={0.45}>
            <P base={base} ch={hit ? burn(C.jefC) : C.jefC} p={[0, 0, 0]} expr={hit ? 'choque' : 'confiante'} talk={!hit && f < t(21) && flap} blink={!hit && blinkAt(f, 4)}
              pose={hit ? {armL: [0, 0, 0.6], armR: [0, 0, -0.6]} : {armR: [-1.4, 0, 0.25]}}>{!hit && <Fone />}</P>
            <Raio at={R_JEF} p={[0, 2.9, 0]} f={f} />
            <Fumaca from={R_JEF + 3} p={[0, 2.9, 0]} f={f} />
          </Hum>
        </group>
        <Cam f={f} keys={f < R_JEF + 8 ? [cc(S.churras[0], [0.7, 1.8, -3.8], 22, 4, 3.0, 32), cc(R_JEF + 8, [0.5, 1.82, -3.7], 18, 3, 2.4, 32)]
          : f < t(27) - 2 ? [cc(R_JEF + 8, [0.45, 1.84, -3.7], 22, 3, 2.1, 32), cc(t(27) - 2, [0.45, 1.86, -3.7], 18, 3, 1.85, 32)]
          : [cc(t(27) - 2, [2.55, 1.88, -3.75], -24, 3, 2.2, 32), cc(S.churras[1], [2.55, 1.9, -3.75], -18, 2, 1.85, 32)]} shake={f >= R_JEF && f < R_JEF + 10 ? 0.04 : 0} />
      </>;
    } else if (sc === 'laje') {
      const hit = f >= R_JORGE + 2;
      const clap = Math.sin(f / 2.2) * 0.25;
      scene = <>
        <Luz sun={[10, 16, 12]} />
        <Lajes f={f} on neideHand={null} />
        <CadeiraPraia p={[2.6, 0, -2.6]} />
        <P base={base} ch={hit ? burn(C.jorge) : C.jorge} p={[2.6, -0.63, -2.6]} expr={hit ? 'choque' : 'confiante'} oculos={!hit} talk={!hit && f < t(36) + 6 && flap} blink={hit ? false : blinkAt(f, 2)}
          pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], ...(hit ? {armL: [0, 0, 0.6], armR: [0, 0, -0.6]} : {...POSE_FONE, armL: [-0.4, 0, 0.1]})}}>
          {!hit && <Maquininha />}<Barba len={0.32} c={hit ? '#3A3A40' : '#D8D8DE'} />
        </P>
        <Raio at={R_JORGE} p={[2.6, 2.3, -2.6]} f={f} />
        <Fumaca from={R_JORGE + 3} p={[2.6, 2.3, -2.6]} f={f} />
        {f >= t(40) - 4 && <P base={base} ch={C.neide} p={[4.9, 0.4, -3.2]} r={-0.7} expr="sorrisao" blink={blinkAt(f, 6)}
          pose={{armL: [-0.9, 0, -0.3 - clap], armR: [-0.9, 0, 0.3 + clap]}}><Bobes /></P>}
        <Cam f={f} keys={f < R_JORGE + 8 ? [ck(S.laje[0], [2.6, 1.85, -2.6], 4, 3, 2.6, 32), ck(R_JORGE + 8, [2.6, 1.87, -2.6], 0, 3, 2.1, 32)]
          : f < t(40) - 4 ? [ck(R_JORGE + 8, [2.6, 1.85, -2.6], 2, 3, 2.0, 32), ck(t(40) - 4, [2.6, 1.87, -2.6], -2, 3, 1.8, 32)]
          : [ck(t(40) - 4, [4.9, 2.6, -3.2], -24, 4, 2.8, 32), ck(S.laje[1], [4.9, 2.65, -3.2], -30, 3, 2.4, 32)]} shake={f >= R_JORGE && f < R_JORGE + 10 ? 0.03 : 0} />
      </>;
    } else if (sc === 'garagem') {
      const hit = f >= R_MOTO + 2;
      scene = <>
        <Luz inside sun={[8, 12, 4]} warm="#FFF1D6" />
        <Garagem />
        <Moto p={[0, 0, 0]} c="#E5484D" />
        <P base={base} ch={hit ? burn(C.motoP, true) : C.motoP} p={[-0.3, 0.55, 0]} r={Math.PI / 2} talk={!hit && f < t(49) + 8 && flap} expr={hit ? 'choque' : 'feliz'} blink={!hit && blinkAt(f, 7)}
          pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], ...(hit ? {armL: [-0.2, 0, 0.6], armR: [-0.2, 0, -0.6]} : {armL: [-1.2, 0, 0], ...POSE_FONE})}}>{!hit && <Fone />}</P>
        <Raio at={R_MOTO} p={[-0.3, 3.4, 0]} f={f} top={5.8} />
        <Fumaca from={R_MOTO + 3} p={[-0.3, 3.4, 0]} f={f} />
        <Cam f={f} keys={f < t(53) - 2 ? [ck(S.garagem[0], [-0.3, 2.95, 0], 82, 4, 2.4, 32), ck(t(53) - 2, [-0.3, 2.97, 0], 76, 3, 2.0, 32)]
          : [ck(t(53) - 2, [-0.3, 2.4, 0], 70, 6, 3.6, 36), ck(S.garagem[1], [-0.6, 1.8, 0], 60, 14, 6.4, 40)]} shake={f >= R_MOTO && f < R_MOTO + 10 ? 0.03 : 0} />
      </>;
    } else {
      // casa: eu no sofá, mãe com o prato, vó na mesa
      const hit = f >= R_EU + 2;
      const cloudK = interpolate(f, [t(74), R_EU - 6], [0, 1.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const euE = sc === 'sofa' ? 'confiante' : sc === 'mae' ? 'nervoso' : sc === 'juro' ? (f >= sec(W[79].end) ? 'preocupado' : 'feliz') : sc === 'raio' ? 'choque' : 'nervoso';
      let keys: CK[] = [];
      switch (sc) {
        case 'sofa': keys = f < t(62) - 2 ? [ck(S.sofa[0], [-3.4, 2.15, 1.4], 4, 2, 0.85, 30), ck(t(62) - 2, [-3.4, 2.17, 1.4], 2, 2, 0.8, 30)]
          : [ck(t(62) - 2, [-3.4, 1.75, 1.4], 6, 6, 2.6, 34), ck(S.sofa[1], [-3.4, 1.6, 1.4], 10, 10, 3.4, 36)]; break;
        case 'mae': keys = [ck(S.mae[0], [-0.6, 2.35, 0.4], -58, 4, 2.6, 32), ck(S.mae[1], [-0.6, 2.4, 0.4], -64, 3, 2.1, 32)]; break;
        case 'juro': keys = [ck(S.juro[0], [-3.4, 2.5, 1.4], 4, 4, 3.4, 34), ck(S.juro[1], [-3.4, 2.8, 1.4], 0, 6, 3.6, 34)]; break;
        case 'raio': keys = f < R_EU + 14 ? [ck(R_EU, [-3.0, 1.8, 1.0], 12, 8, 4.6, 38), ck(R_EU + 14, [-3.0, 1.8, 1.0], 12, 8, 4.4, 38)]
          : f < R_EU + 26 ? [ck(R_EU + 14, [-0.6, 2.45, 0.4], -62, 3, 1.9, 32), ck(R_EU + 26, [-0.6, 2.47, 0.4], -66, 3, 1.7, 32)]
          : [ck(R_EU + 26, [1.2, 2.45, -0.4], -40, 3, 1.9, 32), ck(S.raio[1], [1.2, 2.47, -0.4], -44, 3, 1.7, 32)]; break;
        default: keys = [ck(S.explico[0], [-3.4, 1.98, 1.4], 6, 3, 1.9, 32), ck(JR_DURATION, [-3.4, 2.0, 1.4], 2, 3, 1.5, 32)];
      }
      scene = <>
        <Luz inside sun={[4, 14, 10]} warm="#FFE9C8" />
        <Casa />
        <P base={base} ch={hit ? burn(C.eu) : C.eu} p={[-3.4, -0.5, 1.4]} expr={euE as never} talk={talking('n', 74, 83)} blink={!hit && sc !== 'juro' && blinkAt(f, 9)}
          face={hit ? {sweat: 1} : {}}
          pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], ...(sc === 'sofa' ? {armR: [-1.0, 0, 0.2], armL: [-0.3, 0, 0.1]} : hit ? {armL: [-0.2, 0, 0.6], armR: [-0.2, 0, -0.6]} : {armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1]})}}>
          <Chocolate />{sc === 'sofa' && <Prato />}
        </P>
        <Raio at={R_EU} p={[-3.4, 2.4, 1.4]} f={f} top={5.5} />
        <Fumaca from={R_EU + 3} p={[-3.4, 2.4, 1.4]} f={f} />
        <NuvemPreta k={sc === 'juro' || (sc === 'raio' && f < R_EU + 10) ? cloudK : 0} p={[-3.4, 4.1, 1.4]} />
        <P base={base} ch={C.mae} p={[-0.6, 0, 0.4]} r={-1.23} expr={hit ? 'choque' : 'desconfiado'} talk={talking('c')} blink={!hit && blinkAt(f, 2)}
          pose={hit ? {armL: [0, 0, 0.5], armR: [0, 0, -0.5]} : {armR: [-1.0, 0, 0.2], armL: [-0.3, 0, -0.1]}}>{!hit && <Prato sujo />}</P>
        <P base={base} ch={C.vo} p={[1.2, 0, -0.4]} r={-0.9} expr={hit ? 'choque' : 'normal'} blink={!hit && blinkAt(f, 5)} pose={{armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2]}} />
        <Cam warm f={f} keys={keys} shake={sc === 'raio' && f < R_EU + 12 ? 0.04 : sc === 'juro' && f >= sec(W[79].end) ? 0.006 : 0} />
      </>;
    }
  }

  const dark = interpolate(f, [t(74), R_EU - 2, R_EU, R_EU + 1], [0, 0.45, 0.45, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('juro/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      {dark > 0 && <AbsoluteFill style={{background: `rgba(15,15,35,${dark})`}} />}

      <Bolha at={t(6) - 4} until={R_RUA} x={380} y={380} tail="r" r={4} text={'JURO POR DEUS\nQUE TÔ NO TRAMPO!'} />
      <Bolha at={S.churras[0] + 3} until={R_JEF} x={110} y={380} text={'JÁ MANDEI O PIX!\nJURO POR DEUS!'} />
      <Bolha at={S.laje[0] + 3} until={R_JORGE} x={220} y={380} tail="r" r={4} text={'A INTERNET É MINHA,\nJURO POR DEUS!'} />
      <Bolha at={S.garagem[0] + 3} until={R_MOTO} x={380} y={380} tail="r" r={4} text={'TÔ CHEGANDO,\nJURO POR DEUS!'} />
      {[R_RUA, R_JEF, R_JORGE, R_MOTO, R_EU].map((a) => <Stamp key={a} at={a + 3} until={a + 26} x={540} y={300} text="MENTIRA!" color="#E5484D" size={130} />)}
      {f >= t(53) && f < S.garagem[1] && <Big2 at={t(53)} top={320} size={120} color={P2.yellow} shadow={P2.magenta}>DE PIJAMA.</Big2>}
      {f >= t(62) && f < S.sofa[1] && <Big2 at={t(62)} top={320} size={140} color={P2.yellow} shadow={P2.magenta}>NUNCA.</Big2>}
      {[R_RUA, R_JEF, R_JORGE, R_MOTO, R_EU].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
