import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/maesabe/align.json';
import {FPS} from '../theme';
import {P2, Big2, Grain, makeCaptions2, Chunk2, F2, stickerFx} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CH, P, K, Cidade, Stamp, blinkAt} from '../cinco/Cinco';

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const MS_DURATION = sec(align.duration + 0.85);

const PINGS = [14, 30, 43, 56].map((i) => t(i) - 9);
const TURN = t(56) - 10;
const S = {
  rua: [0, cut(9)], janela: [cut(9), t(14) - 12], cozinha1: [t(14) - 12, cut(17)], revolta: [cut(17), cut(21)],
  bolsa: [cut(21), t(30) - 12], cozinha2: [t(30) - 12, cut(36)], pensar: [cut(36), cut(46)], vazio: [cut(46), TURN],
  virada: [TURN, cut(62)], fim: [cut(62), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'fim';
export const PLACA_MAE = 'AVISO:\nMÃE SABE DE TUDO\nANTES';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 1], [2, 5, undefined, {0: Y}], [6, 8, undefined, {0: Y}],
  [9, 13, undefined, {3: Y, 4: Y}], [14, 16, undefined, {0: R}], [17, 20],
  [21, 24], [25, 29, undefined, {1: Y, 2: Y}], [30, 35, undefined, {1: R}],
  [36, 38], [39, 42], [43, 45, undefined, {0: R}],
  [46, 51, undefined, {5: Y}], [52, 55, undefined, {0: Y, 1: Y}],
  [56, 61, '...TÁ PENSANDO EM NÃO PENSAR, NÉ?', {3: R, 4: R}],
  [62, 63], [64, 67, undefined, {0: Y}], [68, 70],
];
const Captions = makeCaptions2(W, CHUNKS, () => 1470, (k) => (W[CHUNKS[k][0]].spk === 'c' ? P2.cyan : P2.magenta));

// ---------- casa ----------
export const Casa: React.FC = () => (
  <group>
    <B p={[0, -0.05, 0]} s={[14, 0.1, 13]} c="#D9B48A" round={0.02} rough={0.85} />
    {Array.from({length: 13}, (_, i) => <B key={i} p={[-6 + i, 0.002, 0]} s={[0.02, 0.01, 13]} c="#C59E74" round={0.005} shadow={false} />)}
    <B p={[0, 3.2, -5]} s={[14, 6.4, 0.2]} c="#F3E2C8" round={0.02} rough={0.9} />
    <B p={[-6.5, 3.2, 0]} s={[0.2, 6.4, 13]} c="#EBD6B8" round={0.02} rough={0.9} />
    <B p={[6.5, 3.2, 0]} s={[0.2, 6.4, 13]} c="#EBD6B8" round={0.02} rough={0.9} />
    {/* janela */}
    <group position={[-3.6, 2.2, -4.88]}>
      <B p={[0, 0, 0]} s={[2.2, 2.0, 0.08]} c="#FFFFFF" round={0.04} />
      <B p={[0, 0, 0.03]} s={[1.9, 1.7, 0.04]} c="#9FD6FA" emissive="#BFE6FF" ei={0.7} round={0.01} />
      <B p={[0, 0, 0.06]} s={[0.06, 1.7, 0.03]} c="#FFFFFF" round={0.01} shadow={false} />
      <B p={[0, -1.05, 0.15]} s={[2.4, 0.1, 0.35]} c="#FFFFFF" round={0.03} />
      <B p={[-1.35, 0, 0.1]} s={[0.5, 2.3, 0.06]} c="#E5484D" round={0.02} rough={0.95} />
      <B p={[1.35, 0, 0.1]} s={[0.5, 2.3, 0.06]} c="#E5484D" round={0.02} rough={0.95} />
    </group>
    {/* cozinha */}
    <group position={[3.6, 0, -4.4]}>
      <B p={[0, 0.55, 0]} s={[4.2, 1.1, 1.0]} c="#FFFFFF" round={0.04} />
      <B p={[0, 1.13, 0.02]} s={[4.3, 0.08, 1.05]} c="#8A8F98" round={0.02} rough={0.4} />
      <B p={[0.2, 1.12, 0.1]} s={[1.1, 0.06, 0.65]} c="#C9CED6" round={0.03} metal={0.6} />
      <B p={[0.2, 1.55, -0.35]} s={[0.08, 0.8, 0.08]} c="#C9CED6" round={0.02} metal={0.7} />
      <B p={[0.2, 1.9, -0.2]} s={[0.08, 0.08, 0.35]} c="#C9CED6" round={0.02} metal={0.7} />
      {[[-0.4, 1.3, 0.1], [-0.6, 1.4, 0.15], [-0.5, 1.5, 0.05]].map((q, i) => <B key={i} p={q as V3} s={[0.5, 0.08, 0.5]} c={['#FFFFFF', '#FFD23F', '#2EC4E6'][i]} round={0.03} />)}
      {[-1.4, 0, 1.4].map((x) => <B key={x} p={[x, 3.2, -0.15]} s={[1.3, 1.0, 0.7]} c="#2E9E8B" round={0.04} />)}
      <B p={[1.7, 1.5, 0.1]} s={[0.5, 0.7, 0.5]} c="#E5484D" round={0.08} />
    </group>
    {/* mesa + cadeiras */}
    <group position={[0.6, 0, -1.2]}>
      <B p={[0, 1.15, 0]} s={[2.4, 0.1, 1.4]} c="#A0673E" round={0.03} />
      {[[-1.05, -0.55], [1.05, -0.55], [-1.05, 0.55], [1.05, 0.55]].map(([x, z], i) => <B key={i} p={[x, 0.56, z]} s={[0.12, 1.12, 0.12]} c="#7A4A2A" round={0.03} />)}
      <B p={[-0.6, 1.24, 0.3]} s={[0.5, 0.08, 0.5]} c="#FFFFFF" round={0.03} />
    </group>
    {/* sofá */}
    <group position={[-3.4, 0, 1.4]}>
      <B p={[0, 0.35, 0]} s={[2.8, 0.7, 1.2]} c="#6B4FA3" round={0.15} rough={0.95} />
      <B p={[0, 0.62, 0.05]} s={[2.5, 0.12, 1.0]} c="#7E61B8" round={0.06} rough={0.95} />
      <B p={[0, 1.05, -0.5]} s={[2.8, 1.0, 0.3]} c="#6B4FA3" round={0.12} rough={0.95} />
      {[-1.4, 1.4].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.3, 0.8, 1.2]} c="#5D4391" round={0.1} rough={0.95} />)}
    </group>
    <Placa p={[-0.4, 4.3, -4.85]} w={2.6} h={0.9} text={'LAR DOCE LAR'} bg="#FFFFFF" fg="#B5446E" frame="#B5446E" />
  </group>
);
const Bolsa: React.FC<{open: boolean}> = ({open}) => (
  <group position={[0.9, 1.2, -1.3]}>
    <B p={[0, 0.22, 0]} s={[0.7, 0.44, 0.32]} c="#E86F9E" round={0.08} />
    {!open && <mesh position={[0, 0.48, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.22, 0.035, 8, 24, Math.PI]} /><meshStandardMaterial color="#8A2E55" /></mesh>}
    {open && <B p={[0, 0.5, -0.12]} r={[-0.9, 0, 0]} s={[0.7, 0.04, 0.3]} c="#D85A8A" round={0.02} />}
    {open && <B p={[0.05, 0.55, 0.02]} r={[0, 0, 0.15]} s={[0.36, 0.3, 0.02]} c="#FFFFFF" round={0.01} />}
  </group>
);
const Mochila: React.FC = () => <B p={[0, 1.75, -0.42]} s={[0.72, 0.9, 0.36]} c="#E5484D" round={0.08} />;
/** anel de radar saindo da cabeça da mãe */
const Radar: React.FC<{f: number; p: V3}> = ({f, p}) => (
  <group position={p}>
    {PINGS.map((a) => {
      const k = (f - a) / 20;
      if (k < 0 || k > 1) return null;
      return [0, 0.3].map((d) => {
        const kk = k - d; if (kk < 0) return null;
        return <mesh key={`${a}${d}`} rotation={[Math.PI / 2, 0, 0]} scale={0.4 + kk * 3.2}>
          <torusGeometry args={[0.5, 0.035, 8, 48]} /><meshStandardMaterial color="#FFE14D" emissive="#FFD23F" emissiveIntensity={2} transparent opacity={1 - kk} />
        </mesh>;
      });
    })}
  </group>
);

// ---------- overlays ----------
const Pensamento: React.FC<{at: number; until: number; pop?: number; empty?: boolean}> = ({at, until, pop, empty}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const popped = pop !== undefined && f >= pop;
  if (popped && f > pop! + 8) return null;
  const s = popped ? 1 + (f - pop!) * 0.12 : interpolate(f, [at, at + 8], [0.3, 1], {extrapolateRight: 'clamp'});
  const o = popped ? 1 - (f - pop!) / 8 : 1;
  return <div style={{position: 'absolute', left: 540, top: 230, transform: `translateX(-50%) scale(${s})`, opacity: o, filter: stickerFx(6), fontFamily: F2}}>
    <div style={{background: '#fff', border: `9px solid ${P2.ink}`, borderRadius: 140, padding: empty ? '40px 120px' : '34px 70px', textAlign: 'center', color: P2.ink, fontSize: empty ? 130 : 64, lineHeight: 1.1, whiteSpace: 'pre'}}>
      {empty ? '...' : 'PLANO A ➜ $$$\nPLANO B ➜ FUGA\nPLANO C ➜ ???'}
    </div>
    {[[40, 40], [26, 95], [16, 135]].map(([r, y], i) => <div key={i} style={{position: 'absolute', left: 260 - i * 40, top: `calc(100% + ${y - 30}px)`, width: r, height: r, borderRadius: '50%', background: '#fff', border: `7px solid ${P2.ink}`}} />)}
  </div>;
};
const Bilhete: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const s = interpolate(f, [at, at + 7], [0.4, 1], {extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: 540, top: 330, transform: `translateX(-50%) scale(${s}) rotate(-6deg)`, filter: stickerFx(6)}}>
    <div style={{background: '#FFF8D6', border: `8px solid ${P2.ink}`, padding: '30px 60px', fontFamily: 'Permanent Marker, cursive', fontSize: 120, color: '#E5484D'}}>NEM VEM.</div>
    <div style={{fontFamily: 'Permanent Marker, cursive', fontSize: 50, color: P2.ink, textAlign: 'right', marginTop: -10, background: '#FFF8D6', border: `8px solid ${P2.ink}`, borderTop: 'none', padding: '0 30px 10px'}}>— mãe ♥</div>
  </div>;
};

// ---------- composição ----------
export const MaeSabe: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const talking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;

  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua' || sc === 'fim') {
      const keys = sc === 'rua'
        ? [cc(0, [-2, 1.5, -4], 22, 34, 26, 50), cc(t(2), [-3.2, 3.2, -3.5], 15, 8, 9), cc(S.rua[1], [-3.2, 3.3, -3.5], 8, 6, 6.5)]
        : [cc(S.fim[0], [-3.2, 3.3, -3.5], 8, 6, 6.0), cc(t(66), [-3.2, 3.25, -3.5], 12, 10, 9), cc(MS_DURATION, [-2, 1.5, -4], 22, 34, 26, 50)];
      scene = <>
        <Luz />
        <group scale={K}><Cidade placa={PLACA_MAE} /></group>
        <Cam f={f} keys={keys} />
      </>;
    } else {
      // mãe: de costas na pia até virar
      const turnK = interpolate(f, [TURN, TURN + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const maeR = Math.PI * (1 - turnK) + turnK * 0.25;
      const maeP: V3 = [3.8, 0, -3.5];
      // eu: posição por cena
      let euP: V3 = [-3.6, 0, -4.2], euR = Math.PI, euPose: object = {legR: [-1.3, 0, 0], armL: [-2.2, 0, 0.3], armR: [-2.2, 0, -0.3]};
      let euE: string = 'nervoso', mochila = true;
      if (sc === 'janela') { euE = 'confiante'; euPose = {walk: 0.6}; euP = [interpolate(f, [S.janela[0], S.janela[1]], [-1.6, -3.4], {extrapolateRight: 'clamp'}), 0, -3.9]; euR = Math.PI + 0.5; }
      if (sc === 'cozinha1') { euE = 'choque'; }
      if (sc === 'revolta') { euR = 0.3; euE = 'bravo'; euPose = {armL: [0, 0, 0.6], armR: [0, 0, -0.6]}; }
      if (sc === 'bolsa' || sc === 'cozinha2') {
        mochila = false; euP = [-0.2, 0, -1.6]; euR = Math.PI / 2; euE = sc === 'cozinha2' ? 'choque' : f >= t(29) ? 'susto' : 'confiante';
        euPose = {armR: [-1.3, 0, 0.2], armL: [-0.3, 0, -0.2]};
      }
      if (sc === 'pensar' || sc === 'vazio' || sc === 'virada') {
        mochila = false; euP = [-3.4, -0.5, 1.4]; euR = 0;
        euE = sc === 'pensar' ? (f >= t(43) ? 'susto' : 'preocupado') : sc === 'vazio' ? 'confiante' : f >= t(59) ? 'choque' : 'normal';
        euPose = {legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: sc === 'pensar' && f < t(43) ? [-2.4, 0, 0.6] : [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], ...(sc === 'pensar' && f < t(43) ? {head: [0.1, 0, 0.15]} : {})};
      }
      let keys: CK[] = [];
      switch (sc) {
        case 'janela': keys = [ck(S.janela[0], [-2.4, 1.8, -3.8], 30, 14, 4.8, 38), ck(S.janela[1], [-3.2, 1.9, -4.0], 22, 12, 4.0, 38)]; break;
        case 'cozinha1': keys = [ck(S.cozinha1[0], [3.8, 2.2, -3.5], 15, 10, 3.0, 34), ck(S.cozinha1[1], [3.8, 2.3, -3.5], 8, 8, 2.5, 34)]; break;
        case 'revolta': keys = [ck(S.revolta[0], [-3.6, 2.35, -4.2], 18, 4, 2.2, 32), ck(S.revolta[1], [-3.6, 2.4, -4.2], 12, 3, 1.85, 32)]; break;
        case 'bolsa': keys = f < t(28) - 4 ? [ck(S.bolsa[0], [0.4, 1.8, -1.4], 40, 14, 3.6, 36), ck(t(28) - 4, [0.5, 1.7, -1.4], 34, 16, 3.0, 36)]
          : [ck(t(28) - 4, [0.9, 1.5, -1.3], 20, 40, 1.6, 32), ck(S.bolsa[1], [0.9, 1.5, -1.3], 16, 44, 1.4, 32)]; break;
        case 'cozinha2': keys = f < t(30) + 22 ? [ck(S.cozinha2[0], [3.8, 2.2, -3.5], -12, 8, 2.8, 34), ck(t(30) + 22, [3.8, 2.25, -3.5], -6, 8, 2.5, 34)]
          : [ck(t(30) + 22, [-0.2, 2.35, -1.6], 70, 4, 2.2, 32), ck(S.cozinha2[1], [-0.2, 2.38, -1.6], 64, 3, 1.9, 32)]; break;
        case 'pensar': keys = [ck(S.pensar[0], [-2.0, 1.8, -0.4], 20, 8, 5.4, 38), ck(S.pensar[1], [-2.4, 1.85, -0.2], 16, 7, 4.8, 38)]; break;
        case 'vazio': keys = [ck(S.vazio[0], [-3.4, 1.85, 1.4], 6, 3, 2.3, 32), ck(S.vazio[1], [-3.4, 1.88, 1.4], 2, 3, 1.9, 32)]; break;
        case 'virada': keys = f < t(59) - 3 ? [ck(TURN, [3.8, 2.45, -3.5], 12, 3, 2.0, 32), ck(t(59) - 3, [3.8, 2.47, -3.5], 14, 3, 1.6, 32)]
          : [ck(t(59) - 3, [-3.4, 1.88, 1.4], 4, 3, 1.8, 32), ck(S.virada[1], [-3.4, 1.9, 1.4], 2, 3, 1.4, 32)]; break;
      }
      scene = <>
        <Luz inside sun={[4, 14, 10]} warm="#FFE9C8" />
        <Casa />
        <Bolsa open={f >= t(28)} />
        <P base={base} ch={CH.mae} p={maeP} r={maeR} expr={turnK > 0 ? 'desconfiado' : 'normal'} talk={talking('c')} blink={turnK > 0 ? false : blinkAt(f, 2)}
          pose={turnK > 0 ? {armL: [0, 0, 0.5], armR: [0, 0, -0.5]} : {armL: [-0.9 + Math.sin(f / 5) * 0.15, 0, 0.1], armR: [-0.9 - Math.sin(f / 5) * 0.15, 0, -0.1]}} />
        <Radar f={f} p={[maeP[0], 3.0, maeP[2]]} />
        <P base={base} ch={CH.eu} p={euP} r={euR} expr={euE as never} talk={talking('n', 9, 55)} blink={euE !== 'choque' && blinkAt(f, 9)} pose={euPose}>{mochila && <Mochila />}</P>
        <Cam warm f={f} keys={keys} shake={sc === 'virada' && f >= t(59) - 3 ? 0.015 : 0} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('maesabe/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}
      <Bilhete at={t(28) + 2} until={S.bolsa[1]} />
      <Pensamento at={S.pensar[0] + 6} until={S.pensar[1]} pop={t(45) + 4} />
      <Pensamento at={t(52) - 4} until={TURN + 4} empty />
      {PINGS.map((a) => <Stamp key={a} at={a + 2} until={a + 26} x={540} y={1220} text="RADAR DE MÃE" color="#E5A23D" size={84} r={-5} />)}
      {f >= t(59) && f < S.virada[1] && <Big2 at={t(59)} top={300} size={140} color={P2.yellow} shadow={P2.magenta}>PEGO.</Big2>}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
