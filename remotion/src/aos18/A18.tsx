import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/aos18/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Bolha, Stamp, blinkAt, Barba} from '../cinco/Cinco';
import {C as C0, POSE_FONE} from '../tochegando/TC';
import {C as CL, Lajes, CadeiraPraia} from '../lajewifi/LW';
import {Casa} from '../maesabe/MS';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const A18_DURATION = sec(align.duration + 0.85);

export const COX = sec(W[75].end + 0.3); // pega a coxinha
const SIR = sec(W[87].end + 0.05); // sirene / fiscal chega
const CUFF = t(91); // "Teje preso" → algema
const ROUBO = t(102); // "E roubou a minha coxinha"
const PUXA = t(103); // a vara puxa a coxinha
const COME = t(106); // Neide com a coxinha na boca
const S = {
  rua: [0, cut(13)], regra: [cut(13), cut(24)], banco: [cut(24), cut(35)], gaba: [cut(35), cut(39)], jef: [cut(39), cut(47)],
  neide: [cut(47), cut(60)], festa: [cut(60), cut(76)], mae: [cut(76), SIR], preso: [SIR, cut(93)], cela: [cut(93), cut(107)], explico: [cut(107), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';
export const PLACA_18 = 'AVISO:\nFEZ 18 ANOS?\nDIREITO A 1 CRIME';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 6, undefined, {3: Y, 4: Y}], [7, 12, undefined, {5: R}],
  [13, 17, undefined, {0: Y, 1: Y}], [18, 23, undefined, {3: Y}],
  [24, 29, undefined, {1: Y, 2: Y}], [30, 34, undefined, {2: R}], [35, 38],
  [39, 42, undefined, {1: Y}], [43, 46, undefined, {3: R}],
  [47, 50, undefined, {2: Y, 3: Y}], [51, 54, undefined, {0: R}], [55, 59, undefined, {3: Y}],
  [60, 64, undefined, {4: Y}], [65, 71, undefined, {6: R}], [72, 75, undefined, {2: Y, 3: Y}],
  [76, 76], [77, 83, undefined, {2: Y, 4: Y}], [84, 87, undefined, {2: R, 3: R}],
  [88, 90, undefined, {0: R}], [91, 92],
  [93, 97, undefined, {2: Y, 3: Y}], [98, 101, undefined, {2: R}], [102, 106, undefined, {1: R, 4: Y}],
  [107, 108], [109, 110, 'NESSA CIDADE—'],
];
// 1ª legenda já inteira no frame 0 (regra dos 2 primeiros segundos)
const Captions = makeCaptions2(W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)), CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0, ...CL,
  jefC: {o: {skin: '#E2B48A', top: {kind: 'camiseta', c: '#3DBF6B', logo: '10', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#2B9FE6', shoes: '#F2F2F2'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
  fiscal: {o: {skin: '#B97A50', top: {kind: 'social', c: '#3A5A8C', tie: '#1A1A22'}, bottom: {kind: 'calca', c: '#1E2A44', shoes: '#1A1A1A'}}, h: {style: 'raspado', c: '#1A1414'}},
  novo: {o: {skin: '#E2B48A', top: {kind: 'moletom', c: '#C0392B', c2: '#F2F2F2'}, bottom: {kind: 'calca', c: '#E8E2D0', shoes: '#2B2733'}}, h: {style: 'topete', c: '#3A2A1A'}},
};

// ---------- props ----------
export const Bone: React.FC<{c?: string}> = ({c = '#1E2A44'}) => <>
  <B p={[0, 2.86, -0.02]} s={[0.72, 0.16, 0.72]} c={c} round={0.07} />
  <B p={[0, 2.8, 0.42]} s={[0.6, 0.05, 0.34]} c={c} round={0.02} />
  <B p={[0, 2.88, 0.355]} s={[0.22, 0.1, 0.02]} c="#FFD23F" round={0.01} shadow={false} />
</>;
const coxGeo = new THREE.ConeGeometry(0.14, 0.32, 18);
export const Coxinha: React.FC<{p: V3; r?: V3}> = ({p, r = [0, 0, 0]}) => <group position={p} rotation={r}>
  <mesh geometry={coxGeo} castShadow><meshStandardMaterial color="#D98A2B" roughness={0.75} /></mesh>
  <mesh position={[0, -0.13, 0]} castShadow><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color="#D98A2B" roughness={0.75} /></mesh>
</group>;
/** coxinha na boca (referencial do boneco) */
const CoxBoca: React.FC = () => <Coxinha p={[0.05, 2.28, 0.42]} r={[1.3, 0, 0.3]} />;
export const Algema: React.FC = () => <group position={[0, 1.35, 0.62]}>
  {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.11, 0.03, 8, 20]} /><meshStandardMaterial color="#C9CED6" metalness={0.8} roughness={0.25} /></mesh>)}
  <B p={[0, 0, 0]} s={[0.16, 0.03, 0.03]} c="#C9CED6" metal={0.8} round={0.01} shadow={false} />
</group>;
const Carregador: React.FC = () => <group position={[0, 1.95, 0.72]} scale={1.3}>
  <B p={[0, 0, 0]} s={[0.32, 0.38, 0.22]} c="#F4F4F4" round={0.05} />
  {[-0.07, 0.07].map((x) => <B key={x} p={[x, 0.26, 0]} s={[0.04, 0.14, 0.03]} c="#C9CED6" metal={0.7} round={0.005} />)}
  <B p={[0.16, -0.32, 0.02]} s={[0.05, 0.4, 0.05]} c="#F4F4F4" round={0.02} />
</group>;
const Licenca: React.FC<{p: V3; glow?: number}> = ({p, glow = 0}) => <group position={p}>
  <B p={[0, 0, 0]} s={[0.55, 0.36, 0.03]} c="#FFE07A" emissive="#FFD23F" ei={glow} round={0.02} />
  <B p={[0, 0.06, 0.02]} s={[0.4, 0.05, 0.005]} c="#E5484D" round={0.002} shadow={false} />
  <B p={[0, -0.06, 0.02]} s={[0.3, 0.04, 0.005]} c="#3A3340" round={0.002} shadow={false} />
  {glow > 0 && <pointLight position={[0, 0, 0.4]} intensity={glow * 6} distance={3} color="#FFD23F" />}
</group>;
/** vara de pescar na mão direita (referencial do boneco) */
const Vara: React.FC<{up: number}> = ({up}) => <group position={[-0.45, 2.3, 1.1]} rotation={[-up, 0, 0]}>
  <B p={[0, 0, 0.2]} s={[0.09, 0.09, 0.5]} c="#3A2A1A" round={0.03} />
  <B p={[0, 0, 1.4]} s={[0.07, 0.07, 2.0]} c="#FFD23F" round={0.02} />
  <mesh position={[0.07, 0, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.06, 14]} /><meshStandardMaterial color="#C9CED6" metalness={0.7} roughness={0.3} /></mesh>
</group>;
/** linha fina entre dois pontos (mundo) */
const Linha: React.FC<{a: V3; b: V3}> = ({a, b}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={m} quaternion={q}><cylinderGeometry args={[0.016, 0.016, L, 5]} /><meshStandardMaterial color="#F4F4F4" /></mesh>;
};
const Celular: React.FC = () => <B p={[-0.45, 2.3, 1.15]} r={[0.2, 0, 0]} s={[0.24, 0.42, 0.04]} c="#1A1A22" round={0.03} />;
export const Bolo: React.FC<{p: V3; f: number}> = ({p, f}) => <group position={p}>
  <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.42, 0.42, 0.4, 28]} /><meshStandardMaterial color="#FFFFFF" roughness={0.5} /></mesh>
  <mesh position={[0, 0.41, 0]} castShadow><cylinderGeometry args={[0.43, 0.43, 0.05, 28]} /><meshStandardMaterial color="#FF6FA3" roughness={0.5} /></mesh>
  {[-0.12, 0.12].map((x, i) => <group key={x} position={[x, 0.62, 0]}>
    <B p={[0, 0, 0]} s={[0.1, 0.36, 0.06]} c={i ? '#2EC4E6' : '#FFD23F'} round={0.02} />
    <mesh position={[0, 0.25 + Math.sin(f / 3 + i) * 0.01, 0]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#FFB02E" emissive="#FF8A00" emissiveIntensity={2.5} /></mesh>
  </group>)}
  <Placa p={[0, 0.2, 0.44]} w={0.36} h={0.2} text="18" bg="#FFFFFF" fg="#E5484D" frame="#FF6FA3" />
</group>;
const Baloes: React.FC = () => <group>
  {[[-5.6, 4.4, -4.6, '#E5484D'], [-5.0, 4.8, -4.7, '#FFD23F'], [-4.5, 4.3, -4.6, '#2EC4E6'], [5.2, 4.9, -4.0, '#3DBF6B'], [5.8, 4.4, -3.9, '#FF6FA3']].map(([x, y, z, c], i) =>
    <group key={i}><mesh position={[x as number, y as number, z as number]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.32, 18, 14]} /><meshStandardMaterial color={c as string} roughness={0.3} /></mesh>
      <B p={[x as number, (y as number) - 0.8, z as number]} s={[0.015, 1.0, 0.015]} c="#FFFFFF" round={0.005} shadow={false} /></group>)}
  <Placa p={[-3.6, 4.15, -4.85]} w={2.6} h={0.75} text="PARABÉNS 18!" bg="#FFD23F" fg="#B5446E" frame="#B5446E" />
</group>;
const Banco: React.FC = () => <group>
  <B p={[0, -0.05, 0]} s={[14, 0.1, 10]} c="#D8D2C4" round={0.02} rough={0.8} />
  {Array.from({length: 7}, (_, i) => <B key={i} p={[-6 + i * 2, 0.002, 0]} s={[0.03, 0.01, 10]} c="#BFB8A8" round={0.005} shadow={false} />)}
  <B p={[0, 3, -3.2]} s={[14, 6, 0.2]} c="#E9E2CF" round={0.02} rough={0.9} />
  <B p={[-1.2, 0.6, -2.1]} s={[2.0, 1.2, 1.0]} c="#7A4A2A" round={0.03} />
  <B p={[-1.2, 1.24, -2.1]} s={[2.1, 0.08, 1.05]} c="#5A3A22" round={0.02} />
  <B p={[-1.2, 1.9, -2.55]} s={[1.9, 1.2, 0.04]} c="#BFE6FF" opacity={0.35} round={0.01} shadow={false} />
  <Placa p={[-1.2, 3.5, -3.05]} w={2.2} h={0.7} text="CAIXA" bg="#2E6A8E" fg="#FFFFFF" frame="#FFFFFF" />
  <Placa p={[3.2, 3.6, -3.05]} w={2.6} h={0.7} text="BANCO" bg="#FFFFFF" fg="#2E6A8E" frame="#2E6A8E" />
  {[1.0, 3.0, 5.0].map((x) => <group key={x}><B p={[x, 0.5, -1.0]} s={[0.08, 1.0, 0.08]} c="#C9CED6" metal={0.6} round={0.02} /></group>)}
  <B p={[3.0, 0.95, -1.0]} s={[4.0, 0.06, 0.04]} c="#C0392B" round={0.02} />
</group>;
const Cela: React.FC = () => <group>
  <B p={[0, -0.05, 0]} s={[10, 0.1, 9]} c="#8F949C" round={0.02} rough={0.95} />
  <B p={[0, 3, -2.4]} s={[10, 6, 0.2]} c="#B9B4A6" round={0.02} rough={0.95} />
  <B p={[-2.6, 3, -0.9]} s={[0.2, 6, 3.2]} c="#ACA798" round={0.02} rough={0.95} />
  <B p={[2.6, 3, -0.9]} s={[0.2, 6, 3.2]} c="#ACA798" round={0.02} rough={0.95} />
  <B p={[0, 0.5, -1.85]} s={[2.6, 0.15, 0.7]} c="#6E6A60" round={0.03} />
  {[-0.8, 0.8].map((x) => <B key={x} p={[x, 0.22, -1.85]} s={[0.15, 0.45, 0.5]} c="#5E5A50" round={0.02} />)}
  {Array.from({length: 15}, (_, i) => <B key={i} p={[-2.45 + i * 0.35, 2.1, 0.7]} s={[0.07, 4.2, 0.07]} c="#5A5E66" metal={0.7} round={0.03} />)}
  {[0.3, 4.1].map((y) => <B key={y} p={[0, y, 0.7]} s={[5.2, 0.1, 0.1]} c="#5A5E66" metal={0.7} round={0.03} />)}
  <B p={[0, 3, 4.6]} s={[10, 6, 0.2]} c="#B9B4A6" round={0.02} rough={0.95} />
  <B p={[0, 4.6, -2.25]} s={[0.9, 0.5, 0.05]} c="#2A2A30" round={0.02} />
  {[-0.3, -0.1, 0.1, 0.3].map((x) => <B key={x} p={[x, 4.6, -2.2]} s={[0.04, 0.5, 0.04]} c="#8A8F98" round={0.01} shadow={false} />)}
</group>;

// ---------- overlays ----------
const pop = (f: number, at: number) => Math.min(1, interpolate(f - at, [0, 5, 9], [0.2, 1.12, 1], {extrapolateRight: 'clamp'}));
const CardOverlay: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return <div style={{position: 'absolute', left: 540, top: 250, transform: `translateX(-50%) scale(${pop(f, at)}) rotate(-4deg)`, width: 760, background: '#FFF6D6', border: `10px solid ${P2.ink}`, borderRadius: 34, fontFamily: F2, textAlign: 'center', color: P2.ink, boxShadow: `12px 14px 0 ${P2.magenta}`}}>
    <div style={{background: '#2E6A8E', color: '#fff', fontSize: 54, padding: '10px 0', borderBottom: `8px solid ${P2.ink}`, borderRadius: '22px 22px 0 0'}}>PREFEITURA • LICENÇA</div>
    <div style={{fontSize: 96, lineHeight: 1.05, padding: '14px 0 0'}}>VALE <span style={{color: '#E5484D'}}>1 CRIME</span></div>
    <div style={{fontSize: 46, padding: '4px 0 22px'}}>VÁLIDA PRA VIDA TODA</div>
  </div>;
};
const Relogio: React.FC<{at: number; until: number; warn: number}> = ({at, until, warn}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const w = f >= warn;
  return <div style={{position: 'absolute', left: 540, top: 260, transform: `translateX(-50%) scale(${pop(f, at)}) rotate(3deg)`, textAlign: 'center', fontFamily: F2}}>
    <div style={{background: '#1A1A22', border: `10px solid ${P2.ink}`, borderRadius: 30, padding: '6px 46px', fontSize: 170, color: '#FF4A4A', textShadow: '0 0 24px #FF2A2A', letterSpacing: 6, boxShadow: `12px 14px 0 ${P2.magenta}`}}>23:40</div>
    {w && <div style={{marginTop: 18, fontSize: 92, color: P2.yellow, WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: `scale(${pop(f, warn)})`}}>FALTAM 20 MIN</div>}
  </div>;
};
const MSGS: [string, string, string][] = [['Neide', '📷 Foto', '#B5446E'], ['Tia Cida', 'KKKKKKKKKKKK', '#2E6A8E'], ['Vó', 'meu neto 😭😭', '#6A4C93'], ['Tio', '18 anos e já tá preso', '#2F7D5B'], ['Mãe', 'FALTAVA 20 MINUTO', '#C0392B']];
export const Grupo: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const n = Math.min(MSGS.length, 1 + Math.floor((f - at - 10) / 7));
  return <div style={{position: 'absolute', left: 540, top: 170, transform: `translateX(-50%) scale(${pop(f, at)}) rotate(-2deg)`, width: 700, background: '#ECE5DD', border: `12px solid ${P2.ink}`, borderRadius: 50, overflow: 'hidden', fontFamily: F2, boxShadow: `14px 16px 0 ${P2.magenta}`}}>
    <div style={{background: '#1F7A5C', color: '#fff', fontSize: 50, padding: '22px 30px'}}>👨‍👩‍👧 FAMÍLIA ❤️ <span style={{fontSize: 34, opacity: 0.85}}>· 47 membros</span></div>
    <div style={{padding: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
      {MSGS.slice(0, Math.max(0, n)).map(([who, txt, c], i) => <div key={i} style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 24, padding: '12px 22px', maxWidth: 600, transform: `scale(${pop(f, at + 10 + i * 7)})`, transformOrigin: 'left center'}}>
        <div style={{fontSize: 30, color: c}}>{who}</div>
        {i === 0 ? <div style={{position: 'relative', width: 420, height: 260, background: '#5A5E66', borderRadius: 14, marginTop: 6, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontSize: 170}}>😳</div>
          {Array.from({length: 7}, (_, k) => <div key={k} style={{position: 'absolute', top: 0, bottom: 0, left: 20 + k * 62, width: 16, background: '#2A2D33'}} />)}
        </div> : <div style={{fontSize: 46, color: P2.ink}}>{txt}</div>}
      </div>)}
    </div>
  </div>;
};
const Sirene: React.FC<{from: number; to: number}> = ({from, to}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const red = Math.floor(f / 5) % 2 === 0;
  return <AbsoluteFill style={{background: red ? 'rgba(255,40,40,0.22)' : 'rgba(40,90,255,0.22)', mixBlendMode: 'multiply'}} />;
};

// ---------- composição ----------
export const Aos18: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const flap = Math.floor(f / 3) % 2 === 0;
  const SIT = {legL: [-1.45, 0, 0.12] as V3, legR: [-1.45, 0, -0.12] as V3};

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua' || sc === 'regra' || sc === 'jef' || sc === 'neide') {
      const scare = sc === 'neide';
      const shocked = f >= t(18);
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_18} />
          {sc === 'regra' && <>
            <Hum p={[-0.9, 0.24, -4.0]} r={0.55}><P base={base} ch={C.fiscal} p={[0, 0, 0]} expr="confiante" blink={blinkAt(f, 3)} pose={{armR: [-1.3, 0, 0.1]}}><Bone /><Licenca p={[-0.45, 1.85, 0.95]} /></P></Hum>
            <Hum p={[0.15, 0.24, -4.0]} r={-0.55}><P base={base} ch={C.novo} p={[0, 0, 0]} expr={shocked ? 'nervoso' : 'sorrisao'} blink={blinkAt(f, 5)} pose={{armL: [-0.9, 0, -0.2]}} /></Hum>
          </>}
          {sc === 'jef' && <>
            <Hum p={[0.0, 0.24, -4.0]} r={0.35}><P base={base} ch={C.jefC} p={[0, 0, 0]} expr="confiante" blink={blinkAt(f, 4)} pose={{armL: [-0.75, 0, -0.5], armR: [-0.75, 0, 0.5]}}><Carregador /></P></Hum>
            <Hum p={[1.4, 0.24, -4.3]} r={-1.4}><P base={base} ch={C.v1} p={[0, 0, 0]} expr="bravo" talk={flap && f > t(43)} blink={blinkAt(f, 6)} pose={{armR: [-1.5, 0, -0.15]}} /></Hum>
          </>}
          {sc === 'neide' && <Hum p={[-9.4, 0.24, -4.3]} r={0.15}>
            <P base={base} ch={C.neide} p={[0, 0, 0]} expr={f >= t(55) ? 'confiante' : 'desconfiado'} blink={false} pose={{armL: [-1.25, 0, -0.25], armR: [-1.25, 0, 0.25]}}><Licenca p={[0, 1.75, 0.85]} glow={1.2} /></P>
          </Hum>}
        </group>
        {sc === 'rua' && <Cam f={f} keys={[cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 8.6), cc(S.rua[1], [-3.2, 3.3, -3.5], 8, 6, 7.2)]} />}
        {sc === 'regra' && <Cam f={f} keys={f < t(18) ? [cc(S.regra[0], [-0.4, 1.7, -4.0], 12, 4, 3.6, 34), cc(t(18), [-0.4, 1.72, -4.0], 6, 4, 3.2, 34)]
          : [cc(t(18), [0.15, 1.85, -4.0], -18, 3, 1.9, 32), cc(S.regra[1], [0.15, 1.87, -4.0], -22, 3, 1.6, 32)]} />}
        {sc === 'jef' && <Cam f={f} keys={[cc(S.jef[0], [0.65, 1.7, -4.1], 8, 4, 4.4, 34), cc(S.jef[1], [0.6, 1.72, -4.1], 4, 4, 3.9, 34)]} />}
        {sc === 'neide' && <Cam f={f} keys={[cc(S.neide[0], [-9.4, 1.8, -4.3], 8, 3, 4.2, 34), cc(S.neide[1], [-9.4, 1.9, -4.3], 4, 2, 1.9, 32)]} shake={scare ? 0.004 : 0} />}
      </>;
    } else if (sc === 'banco') {
      const jx = interpolate(f, [t(30) - 4, t(30) + 10], [0.2, 0.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const jz = interpolate(f, [t(30) - 6, t(30) + 8], [1.8, -0.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const cut_ = f >= t(30) + 8;
      scene = <>
        <Luz inside sun={[6, 14, 8]} warm="#FFF1D6" />
        <Banco />
        {[[1.2, C.v1], [2.2, C.cli], [3.2, C.fiel2], [4.2, C.v3]].map(([x, ch], i) =>
          <P key={i} base={base} ch={ch as CharDef} p={[x as number, 0, -0.2]} r={-Math.PI / 2 + (cut_ ? 0.6 : 0)} expr={cut_ ? (i % 2 ? 'choque' : 'bravo') : 'sono'} blink={!cut_ && blinkAt(f, i + 2)} />)}
        <P base={base} ch={C.jorge} p={[jx, 0, jz]} r={-Math.PI / 2 + (cut_ ? 1.2 : 0)} expr="confiante" oculos blink={false} pose={{armR: [-0.4, 0, 0.1]}}><Barba len={0.32} c="#2A2A30" /></P>
        <Cam warm f={f} keys={f < t(30) - 6 ? [ck(S.banco[0], [2.2, 1.8, -0.4], 4, 6, 5.6, 36), ck(t(30) - 6, [2.0, 1.8, -0.4], 2, 6, 5.0, 36)]
          : [ck(t(30) - 6, [0.6, 1.9, -0.2], 20, 4, 3.4, 34), ck(S.banco[1], [0.4, 2.1, -0.2], 30, 3, 2.4, 32)]} />
      </>;
    } else if (sc === 'gaba') {
      scene = <>
        <Luz sun={[10, 16, 12]} />
        <Lajes f={f} on neideHand={null} />
        <CadeiraPraia p={[2.6, 0, -2.6]} />
        <P base={base} ch={C.jorge} p={[2.6, -0.63, -2.6]} expr="sorrisao" oculos talk={flap} blink={false}
          pose={{...SIT, armR: [-1.6, 0, 0.6], armL: [-0.4, 0, 0.1]}}><Barba len={0.32} c="#D8D8DE" /></P>
        <Cam f={f} keys={[ck(S.gaba[0], [2.6, 1.85, -2.6], 6, 3, 2.6, 32), ck(S.gaba[1], [2.6, 1.87, -2.6], 2, 3, 2.2, 32)]} />
      </>;
    } else if (sc === 'cela' || sc === 'explico') {
      const neideOn = sc === 'cela';
      let keys: CK[];
      if (sc === 'cela') keys = f < t(97) ? [ck(S.cela[0], [0.4, 1.8, -0.4], -14, 6, 3.4, 42), ck(t(97), [0.4, 1.8, -0.4], -10, 6, 3.1, 42)]
        : f < ROUBO ? [ck(t(97), [0.9, 2.1, 0.5], 50, 9, 4.4, 38), ck(ROUBO, [0.9, 2.1, 0.5], 54, 9, 4.0, 38)]
        : f < COME ? [ck(ROUBO, [0.15, 1.8, -1.35], 12, 3, 2.3, 34), ck(COME, [0.15, 1.8, -1.35], 16, 3, 2.1, 34)]
        : [ck(COME, [1.6, 2.4, 1.9], 206, 3, 2.4, 32), ck(S.cela[1], [1.6, 2.4, 1.9], 202, 3, 2.1, 32)];
      else keys = [ck(S.explico[0], [0, 1.95, -1.4], 0, 3, 2.6, 32), ck(A18_DURATION, [0, 1.98, -1.4], 0, 3, 2.1, 32)];
      // coxinha puxada pela linha da vara (mundo): boca → fora da grade
      const yank = interpolate(f, [PUXA, PUXA + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const ye = yank * yank;
      const coxL: V3 = [0.05 + ye * 2.4, 2.28 + ye * 0.7 + Math.sin(ye * Math.PI) * 0.25, 0.42 + ye * 3.0];
      const tipL: V3 = [2.6, 3.6, 4.6];
      const roubada = sc === 'cela' && f >= PUXA;
      scene = <>
        <Luz inside sun={[3, 12, 8]} warm="#EDE6D6" />
        <Cela />
        <P base={base} ch={C.eu} p={[0, -0.545, -1.55]} expr={sc === 'explico' ? 'nervoso' : roubada ? 'choque' : 'triste'} talk={talking('n', 107, 110)} blink={blinkAt(f, 9)}
          pose={{...SIT, armL: [-1.0, 0, -0.35], armR: [-1.0, 0, 0.35]}}>{sc === 'cela' && f < ROUBO && <CoxBoca />}{neideOn && f >= ROUBO && f < COME && <><Coxinha p={coxL} r={[1.3 - ye * 2, ye * 3, 0.3]} /><Linha a={coxL} b={tipL} /></>}<Algema /></P>
        {neideOn && <P base={base} ch={C.neide} p={[1.7, 0, 1.9]} r={Math.PI + 0.5} expr={f >= COME ? 'confiante' : 'sorrisao'} blink={blinkAt(f, 6)}
          pose={f >= t(98) ? {armR: [-1.75, 0, 0.1]} : {}}>{f >= t(98) && <Vara up={f >= PUXA ? 1.0 : 0.6} />}{f >= COME && <CoxBoca />}</P>}
        <Cam f={f} keys={keys} />
      </>;
    } else {
      // festa / mãe / preso — dentro de casa
      const got = f >= COX;
      const cuffed = f >= CUFF;
      const allShock = got && f < S.mae[0] + 6;
      let keys: CK[] = [];
      switch (sc) {
        case 'festa': keys = f < t(68) ? [ck(S.festa[0], [0.6, 1.9, -1.6], 0, 10, 6.2, 38), ck(t(68), [0.6, 1.9, -1.6], 4, 10, 5.4, 38)]
          : f < COX ? [ck(t(68), [1.25, 1.45, -1.0], 10, 22, 1.6, 34), ck(COX, [1.25, 1.42, -1.0], 10, 26, 1.2, 34)]
          : [ck(COX, [0.9, 2.3, -2.4], 0, 4, 2.6, 32), ck(S.festa[1], [0.9, 2.35, -2.4], 0, 3, 2.3, 32)]; break;
        case 'mae': keys = [ck(S.mae[0], [-1.4, 2.35, -0.4], 52, 4, 2.6, 32), ck(S.mae[1], [-1.4, 2.4, -0.4], 56, 3, 2.1, 32)]; break;
        default: keys = f < CUFF ? [ck(S.preso[0], [2.9, 2.35, 1.6], -40, 4, 2.9, 32), ck(CUFF, [2.9, 2.4, 1.6], -44, 3, 2.5, 32)]
          : [ck(CUFF, [0.9, 2.1, -2.2], -6, 6, 3.0, 34), ck(S.preso[1], [0.9, 2.15, -2.2], -10, 5, 2.6, 34)];
      }
      scene = <>
        <Luz inside sun={[4, 14, 10]} warm="#FFE9C8" />
        <Casa />
        <Baloes />
        <Bolo p={[0.2, 1.2, -1.3]} f={f} />
        <group position={[1.3, 1.2, -1.0]}>
          <mesh castShadow><cylinderGeometry args={[0.36, 0.3, 0.05, 26]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>
          {!got && <Coxinha p={[0, 0.2, 0]} />}
        </group>
        <P base={base} ch={C.eu} p={[0.9, 0, -2.4]} expr={got ? (sc === 'festa' ? 'sorrisao' : sc === 'mae' ? 'nervoso' : 'choque') : f >= t(68) ? 'confiante' : 'feliz'} talk={false} blink={blinkAt(f, 9)}
          pose={cuffed ? {armL: [-1.0, 0, -0.35], armR: [-1.0, 0, 0.35]} : got ? POSE_FONE : {armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1]}}>{got && <CoxBoca />}{cuffed && <Algema />}</P>
        <P base={base} ch={C.mae} p={[-1.4, 0, -0.4]} r={0.9} expr={sc === 'mae' ? 'preocupado' : allShock ? 'choque' : sc === 'preso' ? 'choque' : 'sorrisao'} talk={talking('c', 76, 87)} blink={blinkAt(f, 2)}
          pose={sc === 'festa' && !got ? {armL: [-0.9, 0, -0.3 - Math.sin(f / 2.2) * 0.25], armR: [-0.9, 0, 0.3 + Math.sin(f / 2.2) * 0.25]} : {armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1]}} />
        <P base={base} ch={C.vo} p={[2.7, 0, -0.5]} r={-0.9} expr={allShock || sc === 'preso' ? 'choque' : 'feliz'} blink={blinkAt(f, 5)} pose={{armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2]}} />
        <P base={base} ch={C.jefC} p={[-0.4, 0, -3.0]} r={0.35} expr={allShock || sc === 'preso' ? 'susto' : 'feliz'} blink={blinkAt(f, 4)} />
        {sc === 'preso' && <P base={base} ch={C.fiscal} p={[2.9, 0, 1.6]} r={-0.75} expr="bravo" talk={talking('c', 88, 92)} blink={blinkAt(f, 3)} pose={{armR: [-1.5, 0, 0.0]}}><Bone /></P>}
        <Cam warm f={f} keys={keys} shake={allShock ? 0.01 : 0} />
      </>;
    }
  }

  const sepia = sc === 'banco';
  const dark = sc === 'neide' ? interpolate(f, [S.neide[0], S.neide[0] + 10], [0, 0.38], {extrapolateRight: 'clamp'}) : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('aos18/mix.wav')} />
      <AbsoluteFill style={{filter: sepia ? 'sepia(0.85) contrast(1.05) brightness(0.95)' : undefined}}>
        {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      </AbsoluteFill>
      {dark > 0 && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, rgba(10,10,30,0) 18%, rgba(10,10,30,${dark * 2}) 75%)`}} />}
      <Sirene from={SIR - 8} to={cut(93)} />

      {sepia && <Big2 at={S.banco[0] + 2} top={1180} size={150} color="#F4E2B8" shadow="#6B4A2A">1998</Big2>}
      <CardOverlay at={t(13) - 2} until={t(18)} />
      <Bolha at={S.gaba[0] + 2} until={S.gaba[1]} x={250} y={360} tail="r" r={4} text={'EU FUREI A FILA\nEM 98, PÔ!'} />
      {f >= t(43) && f < S.jef[1] && <Big2 at={t(43)} top={300} size={110} color={P2.yellow} shadow={P2.magenta}>DEVOLVE!</Big2>}
      {f >= t(58) && f < S.neide[1] && <Big2 at={t(58)} top={300} size={150} color={P2.yellow} shadow={P2.magenta}>40 ANOS</Big2>}
      <Stamp at={COX + 6} until={S.festa[1]} x={540} y={330} text="CRIME USADO!" color="#E5484D" size={92} />
      <Relogio at={t(79)} until={S.mae[1]} warn={t(84)} />
      <Stamp at={CUFF + 2} until={S.preso[1]} x={540} y={330} text="PRESO!" color="#2E6A8E" size={150} />
      <Stamp at={COME + 4} until={S.cela[1]} x={540} y={330} text="CRIME USADO!" color="#E5484D" size={92} />
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
