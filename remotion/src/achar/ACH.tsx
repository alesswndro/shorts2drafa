import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/achar/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa, Quarto, Teia} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Stamp, Bolha, Flash, blinkAt} from '../cinco/Cinco';
import {C as C0, Poof} from '../tochegando/TC';
import {Casa} from '../maesabe/MS';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.1);
export const ACH_DURATION = sec(align.duration + 0.8);
export const PLACA_ACH = 'AVISO:\nSE A MÃE FOR AÍ\nE ACHAR... JÁ ERA';

const S = {
  rua: [0, cut(14)], pede: [cut(14), cut(18)], grito: [cut(18), cut(27)], cama: [cut(27), cut(34)], guarda: [cut(34), cut(36)], gela: [cut(36), cut(39)],
  veio: [cut(39), cut(42)], pe: [cut(42), cut(46)], radar: [cut(46), cut(57)], achados: [cut(57), cut(74)], presente: [cut(74), cut(84)],
  emo: [cut(84), cut(90)], preco: [cut(90), cut(93)], castigo: [cut(93), cut(97)], explico: [cut(97), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'explico';
// abertura: a regra acontece na tela em 2 s (placa → figurante fala → POOF)
const OP_CUT = 28, OP_BUB = 32, OP_POP = 60;
const BOL = t(57), MIO = t(59), CTL = t(65);

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 5, undefined, {2: Y}], [6, 11, undefined, {3: Y, 5: Y}], [12, 13, undefined, {1: R}],
  [14, 17, undefined, {3: Y}],
  [18, 23, undefined, {5: R}], [24, 26, undefined, {2: R}],
  [27, 30], [31, 33, undefined, {2: Y}], [34, 35, undefined, {1: Y}], [36, 38, undefined, {2: Y}], [39, 41],
  [42, 45, undefined, {3: R}],
  [46, 52, undefined, {6: Y}], [53, 56, undefined, {1: R}],
  [57, 58, undefined, {0: R}], [59, 64, undefined, {2: Y}], [65, 68, undefined, {1: Y}], [69, 73, undefined, {4: R}],
  [74, 78], [79, 83, undefined, {0: Y, 3: Y}],
  [84, 85], [86, 89, undefined, {1: Y}], [90, 92, undefined, {0: R, 2: R}],
  [93, 96, undefined, {0: R, 3: R}],
  [97, 98], [99, 100, 'NESSA CIDADE—'],
];
const CAP_W = W.map((w, i) => (i === 0 ? {...w, start: -0.5} : w)); // legenda 1 já no frame 0
const Captions = makeCaptions2(CAP_W, CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- elenco ----------
export const C: Record<string, CharDef> = {
  ...C0,
  euT: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: {kind: 'jeans', c: '#2F4566', shoes: '#E5484D'}}, h: {style: 'franja', c: '#1E1A22'}},
};

// ---------- props (referencial do boneco: item na mão direita erguida) ----------
export const NA_MAO: V3 = [-0.45, 2.3, 1.15];
export const Boletim: React.FC = () => <group position={NA_MAO}><Placa p={[0, 0, 0]} w={0.62} h={0.8} text={'BOLETIM\nMAT: 2,0\nPORT: 3,5'} bg="#FFFFFF" fg="#E5484D" frame="#2B2733" /></group>;
export const Miojo: React.FC = () => <group position={[-0.45, 2.15, 1.15]} rotation={[0.9, 0, 0]}>
  <mesh><cylinderGeometry args={[0.42, 0.34, 0.06, 24]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
  <mesh position={[0, 0.07, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.28, 16, 10]} /><meshStandardMaterial color="#E8C35A" roughness={0.8} /></mesh>
  {[[0.12, 0.14, 0.05], [-0.1, 0.13, -0.08], [0.02, 0.16, 0.12], [-0.16, 0.12, 0.1]].map((q, i) => <mesh key={i} position={q as V3}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#5FA35A" roughness={1} /></mesh>)}
</group>;
export const Controle: React.FC = () => <group position={NA_MAO}>
  <B p={[0, 0, 0]} s={[0.2, 0.6, 0.08]} c="#1E1E24" round={0.04} />
  {[0.18, 0.06, -0.06, -0.18].map((y) => <B key={y} p={[0, y, 0.045]} s={[0.12, 0.05, 0.02]} c={y > 0.1 ? '#E5484D' : '#8A8F98'} round={0.01} shadow={false} />)}
  <Teia p={[0.05, 0.1, 0.06]} s={0.3} />
</group>;
export const Presente: React.FC<{tag?: boolean}> = ({tag}) => <group position={[-0.45, 2.2, 1.15]}>
  <B p={[0, 0, 0]} s={[0.6, 0.48, 0.48]} c="#E5484D" round={0.04} />
  <B p={[0, 0, 0]} s={[0.12, 0.5, 0.5]} c="#FFD23F" round={0.02} />
  <B p={[0, 0, 0]} s={[0.62, 0.12, 0.5]} c="#FFD23F" round={0.02} />
  <B p={[-0.1, 0.3, 0]} s={[0.22, 0.14, 0.1]} r={[0, 0, 0.5]} c="#FFD23F" round={0.05} />
  <B p={[0.1, 0.3, 0]} s={[0.22, 0.14, 0.1]} r={[0, 0, -0.5]} c="#FFD23F" round={0.05} />
  {tag && <Placa p={[0.32, -0.1, 0.27]} w={0.34} h={0.2} text="9,90" bg="#FFF6D6" fg="#2B2733" frame="#2B2733" r={[0, 0, -0.2]} />}
</group>;
const Colher: React.FC = () => <group position={NA_MAO}><B p={[0, 0.1, 0]} s={[0.07, 0.6, 0.04]} c="#A0673E" round={0.02} /><B p={[0, 0.45, 0]} s={[0.2, 0.22, 0.06]} c="#A0673E" round={0.06} /></group>;
/** quarto: porta + guarda-roupa extras */
export const QuartoX: React.FC<{abre?: boolean}> = ({abre}) => <group>
  <Quarto poster="GOL!" />
  <B p={[5.2, 1.65, -5.86]} s={[1.7, 3.3, 0.1]} c="#FFFFFF" round={0.03} />
  <B p={[5.2, 1.6, -5.8]} s={[1.45, 3.15, 0.08]} c="#A0673E" round={0.03} />
  <group position={[-6.2, 0, 2.2]}>
    <B p={[0, 2.0, 0]} s={[1.3, 4.0, 2.6]} c="#8A5A34" round={0.05} />
    {[-0.65, 0.65].map((z, i) => <B key={z} p={[0.68 + (abre ? 0.55 : 0), 2.0, z * (abre ? 1.6 : 1)]} s={[0.08, 3.8, 1.25]} r={[0, abre ? (i ? 1.2 : -1.2) : 0, 0]} c="#A87D52" round={0.03} />)}
    {abre && [-0.6, -0.2, 0.2, 0.6].map((z, i) => <B key={z} p={[0.2, 2.6, z]} s={[0.5, 1.2, 0.3]} c={['#E5484D', '#2B9FE6', '#FFD23F', '#3DBF6B'][i]} round={0.05} />)}
  </group>
</group>;
export const Geladeira: React.FC<{abre?: boolean}> = ({abre}) => <group position={[6.0, 0, -2.0]} rotation={[0, -Math.PI / 2, 0]}>
  <B p={[0, 1.9, 0]} s={[1.5, 3.8, 1.3]} c="#F4F4F4" round={0.1} />
  {abre ? <group position={[0.75, 1.9, 0.65]} rotation={[0, 1.6, 0]}><B p={[-0.75, 0, 0.05]} s={[1.5, 3.7, 0.1]} c="#E8E8EE" round={0.05} /></group>
    : <B p={[0, 1.9, 0.68]} s={[1.45, 3.7, 0.06]} c="#ECECF2" round={0.04} />}
  {abre && <pointLight position={[0, 2.2, 0.9]} intensity={8} distance={4} color="#DFF4FF" />}
</group>;

// ---------- overlays ----------
const pop = (f: number, at: number) => Math.min(1, interpolate(f - at, [0, 5, 9], [0.2, 1.12, 1], {extrapolateRight: 'clamp'}));
const CASTIGOS: [number, string][] = [[t(45), '1 SEMANA'], [BOL + 4, '1 MÊS'], [MIO + 8, '6 MESES'], [CTL + 10, '1 ANO'], [t(93) + 4, 'ATÉ OS 40']];
const Castigo: React.FC<{until: number}> = ({until}) => {
  const f = useCurrentFrame();
  if (f < CASTIGOS[0][0] || f >= until) return null;
  let k = 0; CASTIGOS.forEach(([at], i) => { if (f >= at) k = i; });
  const [at, txt] = CASTIGOS[k];
  const big = k === CASTIGOS.length - 1;
  return <div style={{position: 'absolute', left: 540, top: big ? 300 : 120, transform: `translateX(-50%) rotate(${big ? -4 : 2}deg)`, textAlign: 'center', fontFamily: F2}}>
    <div style={{display: 'inline-block', background: '#1A1A22', color: '#fff', fontSize: big ? 60 : 44, padding: '6px 28px', borderRadius: 18, border: `6px solid ${P2.ink}`}}>CASTIGO</div>
    <div style={{fontSize: big ? 170 : 110, color: '#FF4A4A', WebkitTextStroke: `${big ? 18 : 12}px ${P2.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05, transform: `scale(${pop(f, at)})`, textShadow: `8px 10px 0 ${P2.yellow}`}}>{txt}</div>
  </div>;
};
const Etiqueta: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return <div style={{position: 'absolute', left: 540, top: 330, transform: `translateX(-50%) scale(${pop(f, at)}) rotate(-8deg)`, background: '#FFF6D6', border: `12px solid ${P2.ink}`, borderRadius: 40, padding: '20px 60px', fontFamily: F2, textAlign: 'center', boxShadow: `14px 16px 0 ${P2.magenta}`}}>
    <div style={{fontSize: 50, color: P2.ink}}>PRESENTE DIA DAS MÃES</div>
    <div style={{fontSize: 190, color: '#E5484D', lineHeight: 1}}>R$ 9,90</div>
  </div>;
};
export const Vinheta: React.FC<{c: string; a: number}> = ({c, a}) => <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 25%, ${c}${Math.round(a * 255).toString(16).padStart(2, '0')} 80%)`}} />;

// ---------- composição ----------
export const Achar: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const maeTalk = talking('c');
  const euTalk = talking('n', 14, 17) || talking('n', 97, 100);
  const HOLD = {armR: [-1.75, 0, 0.1] as V3};

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade placa={PLACA_ACH} />
          <Hum p={[-1.9, 0.24, -4.1]} r={0.45}><P base={base} ch={C.fiel2} p={[0, 0, 0]} expr={f >= OP_POP ? 'confiante' : 'bravo'} blink={blinkAt(f, 3)}
            talk={f >= OP_BUB && f < OP_POP && Math.floor(f / 3) % 2 === 0}
            pose={f >= OP_POP ? {armR: [-2.6, 0, 0.15]} : {armL: [-0.35, 0, -0.55], armR: [-0.35, 0, 0.55]}}>{f >= OP_POP + 2 && <group position={[-0.45, 3.1, 0.6]} scale={1.6}><group position={[0.45, -2.3, -1.15]}><Controle /></group></group>}</P></Hum>
          <Hum p={[-0.9, 0.24, -4.0]} r={-0.45}><P base={base} ch={C.kid} p={[0, 0, 0]} expr={f >= OP_POP + 3 ? 'susto' : 'nervoso'} blink={blinkAt(f, 6)} face={{sweat: f >= OP_POP + 3 ? 1 : 0}} /></Hum>
          <Hum p={[-1.9, 0.24, -4.1]}><Poof at={OP_POP} p={[-0.25, 1.6, 0.3]} s={0.4} /></Hum>
        </group>
        <Cam f={f} keys={f < OP_CUT ? [cc(0, [-3.2, 3.15, -3.5], 22, 9, 10.2), cc(OP_CUT, [-3.2, 3.18, -3.5], 18, 9, 9.4)]
          : [cc(OP_CUT, [-1.55, 2.2, -4.05], 12, 4, 4.3, 34), cc(OP_POP, [-1.65, 2.35, -4.05], 10, 4, 4.1, 34), cc(S.rua[1], [-1.7, 2.4, -4.05], 8, 4, 3.8, 34)]} />
      </>;
    } else if (sc === 'grito' || sc === 'gela') {
      const g = sc === 'gela';
      scene = <>
        <Luz inside sun={[4, 12, 8]} warm="#FFF1D6" />
        <Casa />
        <Geladeira abre={g} />
        {!g && <P base={base} ch={C.mae} p={[3.0, 0, -2.6]} r={0.15} expr="bravo" talk={maeTalk} blink={blinkAt(f, 2)} pose={HOLD}><Colher /></P>}
        {g && <P base={base} ch={C.euT} p={[4.4, 0, -2.0]} r={Math.PI / 2} expr="nervoso" blink={blinkAt(f, 5)} pose={{armL: [-1.4, 0, -0.2], armR: [-1.4, 0, 0.2]}} />}
        <Cam warm f={f} shake={g ? 0 : 0.006} keys={g ? [ck(S.gela[0], [5.0, 2.0, -2.0], -100, 6, 3.6, 36), ck(S.gela[1], [5.0, 2.0, -2.0], -108, 6, 3.2, 36)]
          : [ck(S.grito[0], [3.0, 2.3, -2.6], 6, 3, 3.0, 34), ck(S.grito[1], [3.0, 2.35, -2.6], 2, 3, 2.3, 32)]} />
      </>;
    } else {
      // tudo no quarto
      const maeIn = !['pede', 'cama', 'guarda'].includes(sc);
      const walk = sc === 'veio' ? interpolate(f, [S.veio[0], S.veio[1]], [0, 1], {extrapolateRight: 'clamp'}) : 1;
      const maeP: V3 = [interpolate(walk, [0, 1], [5.2, 2.6]), 0, interpolate(walk, [0, 1], [-5.0, -0.6])];
      let item: React.ReactNode = null;
      if (sc === 'achados') item = f < MIO ? <Boletim /> : f < CTL ? <Miojo /> : <Controle />;
      if (sc === 'presente' || sc === 'emo' || sc === 'preco') item = <Presente tag={sc === 'preco'} />;
      const maeExpr = sc === 'radar' ? 'confiante' : sc === 'achados' ? 'bravo' : sc === 'emo' ? 'chorando' : sc === 'preco' ? 'desconfiado' : sc === 'castigo' ? 'bravo' : 'bravo';
      const euExpr = sc === 'pede' ? 'normal' : sc === 'pe' || sc === 'achados' ? 'nervoso' : sc === 'presente' ? 'nervoso' : sc === 'emo' ? 'feliz' : sc === 'preco' ? 'susto' : 'triste';
      const lying = sc === 'cama';
      const euP: V3 = sc === 'cama' ? [-1.2, 0.3, -1.0] : sc === 'guarda' ? [-4.9, 0, 2.2] : [0.4, 0, 0.6];
      const euR = sc === 'guarda' ? -Math.PI / 2 : sc === 'pede' ? 0.5 : -0.5;
      let keys: CK[];
      switch (sc) {
        case 'pede': keys = [ck(S.pede[0], [0.4, 2.1, 0.6], 18, 4, 3.0, 34), ck(S.pede[1], [0.4, 2.15, 0.6], 24, 4, 2.6, 32)]; break;
        case 'cama': keys = [ck(S.cama[0], [-1.6, 0.7, -1.0], 70, 8, 4.4, 38), ck(S.cama[1], [-1.8, 0.7, -1.0], 76, 6, 3.6, 36)]; break;
        case 'guarda': keys = [ck(S.guarda[0], [-5.4, 2.4, 2.2], 120, 6, 4.0, 36), ck(S.guarda[1], [-5.4, 2.4, 2.2], 112, 6, 3.6, 36)]; break;
        case 'veio': keys = [ck(S.veio[0], [4.4, 2.6, -3.6], -25, -8, 5.0, 40), ck(S.veio[1], [2.8, 2.6, -0.8], -30, -10, 4.0, 40)]; break;
        case 'pe': keys = [ck(S.pe[0], [0.4, 0.45, 0.6], -26, 30, 2.6, 36), ck(S.pe[1], [0.4, 0.4, 0.6], -28, 32, 2.2, 36)]; break;
        case 'radar': keys = [ck(S.radar[0], [2.6, 2.4, -0.6], -34, 3, 2.8, 32), ck(S.radar[1], [2.6, 2.45, -0.6], -40, 2, 1.8, 30)]; break;
        case 'achados': case 'presente': case 'emo': keys = [ck(S[sc][0], [2.1, 2.3, -0.3], -30, 3, 3.0, 32), ck(S[sc][1], [2.1, 2.3, -0.3], -36, 3, 2.7, 32)]; break;
        case 'preco': keys = [ck(S.preco[0], [1.6, 2.2, 0.0], -30, 4, 1.7, 30), ck(S.preco[1], [1.6, 2.2, 0.0], -34, 4, 1.5, 30)]; break;
        case 'castigo': keys = [ck(S.castigo[0], [0.4, 2.5, 0.6], -30, 4, 3.4, 34), ck(S.castigo[1], [0.4, 2.55, 0.6], -26, 4, 3.0, 32)]; break;
        default: keys = [ck(S.explico[0], [0.4, 2.55, 0.6], -30, 3, 3.0, 32), ck(ACH_DURATION, [0.4, 2.6, 0.6], -30, 3, 2.6, 32)];
      }
      scene = <>
        <Luz inside sun={[4, 12, 8]} warm="#FFF1D6" />
        <QuartoX abre={sc === 'guarda'} />
        <P base={base} ch={C.euT} p={euP} r={euR} lie={lying} expr={euExpr} talk={euTalk} blink={blinkAt(f, 9)}
          pose={sc === 'pede' ? {armR: [-2.6, 0, 0.3]} : sc === 'guarda' ? {armL: [-1.5, 0, -0.3], armR: [-1.5, 0, 0.3]} : lying ? {armL: [-3.0, 0, 0], armR: [-3.0, 0, 0]} : {}}>
          {sc === 'pe' && [-0.26, 0.26].map((x) => <group key={x} position={[x, 0, 0.08]} scale={0.52}>
            <B p={[0, 0.28, 0]} s={[1.1, 0.5, 1.45]} c="#E5484D" round={0.12} />
            <B p={[0, 0.06, 0.02]} s={[1.14, 0.12, 1.5]} c="#FFFFFF" round={0.04} />
            <B p={[0, 0.36, 0.5]} s={[0.7, 0.08, 0.3]} c="#FFFFFF" round={0.03} />
          </group>)}
        </P>
        {maeIn && <P base={base} ch={C.mae} p={maeP} r={sc === 'veio' ? -0.53 : -0.7} expr={maeExpr} talk={maeTalk} blink={sc !== 'radar' && blinkAt(f, 2)}
          pose={item ? HOLD : sc === 'castigo' ? {armR: [-1.6, 0, 0.5]} : {}}>{item}</P>}
        <Cam f={f} keys={keys} shake={sc === 'veio' ? 0.012 : sc === 'radar' ? 0.004 : 0} />
      </>;
    }
  }

  const radarA = sc === 'radar' ? 0.35 + Math.sin(f / 3) * 0.1 : 0;
  return (
    <AbsoluteFill style={{background: '#9FD6FA', fontFamily: F2}}>
      <Audio src={staticFile('achar/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      {radarA > 0 && <Vinheta c="#FF2A2A" a={radarA} />}
      {sc === 'veio' && <Vinheta c="#1A1A30" a={0.5} />}
      {sc === 'radar' && <Big2 at={S.radar[0] + 4} top={560} size={110} color="#FF4A4A" shadow={P2.yellow}>RADAR DE MÃE<br />ATIVADO</Big2>}
      <Stamp at={t(33)} until={S.cama[1]} x={540} y={340} text="NÃO TÁ" color="#2E6A8E" size={130} />
      <Stamp at={t(35)} until={S.guarda[1]} x={540} y={340} text="NÃO TÁ" color="#2E6A8E" size={130} r={8} />
      <Stamp at={t(38)} until={S.gela[1]} x={540} y={340} text="NÃO TÁ" color="#2E6A8E" size={130} />
      {sc === 'pe' && f >= t(44) && <Big2 at={t(44)} top={780} size={130} color={P2.yellow}>⬇ TÊNIS ⬇</Big2>}
      <Bolha at={OP_BUB} until={OP_POP + 6} x={70} y={360} tail="l" r={-4} text={'SE EU FOR AÍ\nE ACHAR...'} />
      <Stamp at={OP_POP + 2} until={S.rua[1]} x={540} y={330} text="ACHOU!" color="#E5484D" size={150} r={-6} />
      <Flash at={OP_POP} f={f} />
      <Stamp at={t(45) + 6} until={S.pe[1]} x={540} y={420} text="ACHOU!" color="#E5484D" size={150} r={-6} />
      <Castigo until={S.presente[0]} />
      {sc === 'emo' && <Big2 at={S.emo[0] + 4} top={320} size={170}>💖🥹💖</Big2>}
      <Etiqueta at={t(91) - 4} until={S.preco[1]} />
      {sc === 'castigo' || sc === 'explico' ? <Castigo until={99999} /> : null}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
