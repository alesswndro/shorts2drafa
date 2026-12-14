import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from './align.json';
import {FPS} from '../theme';
import {pop} from '../components/anim';
import {F2, P2, stickerFx, Grain, Big2, makeCaptions2, Chunk2} from '../components/estilo2';
import {R6, useR6, Expr, Pose, FaceP} from '../blocky/r6';
import {Outfit} from '../blocky/roupa';
import {hairBump} from '../blocky/cabelo2';
import {EffectComposer, DepthOfField, Vignette, BrightnessContrast, HueSaturation, Bloom, Noise} from '@react-three/postprocessing';
import {B, Placa, CamRig, Luz, Arvore, Arbusto, Cerca, Casa, Rua, Poste, Hidrante, Caixinha, Nuvem, Semaforo, Moto, Gelo, Teia, Quarto} from '../blocky/cidade';

export type V3 = [number, number, number];
type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const sec = (s: number) => Math.round(s * FPS);
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const CINCO_DURATION = sec(align.duration + 0.85);

// momentos de congelar
const FZ_VIZ = t(11);
const FZ_JEF = t(20) - 8;
const FZ_MOTO = t(46);
const FZ_FIM = sec(W[72].start + 0.45);

// cenas
const S = {
  rua: [0, cut(9)], viz: [cut(9), cut(15)], jef: [cut(15), cut(20)], jef2: [cut(20), cut(29)],
  salao: [cut(29), cut(42)], moto: [cut(42), cut(47)], pizza: [cut(47), cut(52)], eu: [cut(52), cut(63)],
  mae: [cut(63), cut(69)], fim: [cut(69), 99999],
} as const;
type SceneId = keyof typeof S;
const sceneAt = (f: number) => (Object.keys(S) as SceneId[]).find((k) => f >= S[k][0] && f < S[k][1]) ?? 'fim';

// ---------- legendas ----------
const Y = P2.yellow, R = '#FF4A4A';
const CHUNKS: Chunk2[] = [
  [0, 4, undefined, {4: R}], [5, 8, '"SÓ MAIS CINCO MINUTINHOS"', {2: Y, 3: Y}], [9, 11, undefined, {2: P2.cyan}], [12, 14, undefined, {1: Y, 2: Y}],
  [15, 19, undefined, {1: Y}], [20, 22, undefined, {2: Y}], [23, 28, 'E O CHEFE AINDA TAVA PUT*', {5: R}],
  [29, 34, undefined, {2: Y}], [35, 38], [39, 41, undefined, {0: Y}],
  [42, 46, undefined, {1: Y}], [47, 51, undefined, {1: Y, 4: Y}],
  [52, 56, undefined, {4: R}], [57, 58, undefined, {0: Y, 1: Y}], [59, 62, undefined, {1: R}],
  [63, 64, undefined, {0: Y}], [65, 68, undefined, {3: Y}], [69, 72, 'SÓ MAIS CINCO MINUTINH—', {2: Y, 3: Y}],
];
const maeChunk = new Set(CHUNKS.map((c, k) => (W[c[0]].spk === 'c' ? k : -1)).filter((k) => k >= 0));
const Captions = makeCaptions2(W, CHUNKS, () => 1470, (k) => (maeChunk.has(k) ? P2.cyan : P2.magenta));

// ---------- câmera ----------
export type CK = [number, V3, V3, number?];
const camAt = (f: number, keys: CK[]) => {
  if (f <= keys[0][0]) return {pos: keys[0][1], look: keys[0][2], fov: keys[0][3] ?? 40};
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, p0, l0, v0 = 40] = keys[i], [f1, p1, l1, v1 = 40] = keys[i + 1];
    if (f <= f1) {
      const k = Easing.inOut(Easing.cubic)((f - f0) / Math.max(1, f1 - f0));
      const L = (a: V3, b: V3) => a.map((x, j) => x + (b[j] - x) * k) as V3;
      return {pos: L(p0, p1), look: L(l0, l1), fov: v0 + (v1 - v0) * k};
    }
  }
  const l = keys[keys.length - 1];
  return {pos: l[1], look: l[2], fov: l[3] ?? 40};
};
/** chave por enquadramento: alvo, giro (0 = de frente, +x), inclinação, altura visível V (mundo) */
export const ck = (fr: number, tg: V3, yaw: number, pitch: number, V: number, fov = 40, k = 1): CK => {
  const d = V / (2 * Math.tan((fov * Math.PI) / 360)), y = (yaw * Math.PI) / 180, pt = (pitch * Math.PI) / 180;
  const T = tg.map((x) => x * k) as V3;
  return [fr, [T[0] + d * Math.cos(pt) * Math.sin(y), T[1] + d * Math.sin(pt), T[2] + d * Math.cos(pt) * Math.cos(y)], T, fov];
};
export const cc = (fr: number, tg: V3, yaw: number, pitch: number, V: number, fov = 40) => ck(fr, tg, yaw, pitch, V, fov, 1.5);
/** câmera + lente: tremida de mão leve, foco no alvo (fundo desfocado), grade de cor */
export const Cam: React.FC<{f: number; keys: CK[]; shake?: number; blur?: number; warm?: boolean}> = ({f, keys, shake = 0, blur = 5, warm = false}) => {
  const c = camAt(f, keys);
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const hand = 0.004 * d;
  const sx = Math.sin(f * 0.11) * hand + Math.sin(f * 0.37) * hand * 0.5 + (shake ? Math.sin(f * 2.7) * shake : 0);
  const sy = Math.cos(f * 0.13) * hand * 0.7 + (shake ? Math.cos(f * 3.3) * shake : 0);
  return <>
    <CamRig pos={[c.pos[0] + sx, c.pos[1] + sy, c.pos[2]]} look={c.look} fov={c.fov} />
    <EffectComposer multisampling={0}>
      <DepthOfField worldFocusDistance={d} worldFocusRange={Math.max(0.9, d * 0.32)} bokehScale={blur} />
      <Bloom intensity={0.25} luminanceThreshold={0.85} />
      <HueSaturation saturation={warm ? -0.02 : -0.06} />
      <BrightnessContrast contrast={0.08} />
      <Vignette offset={0.3} darkness={0.55} />
      <Noise opacity={0.035} />
    </EffectComposer>
  </>;
};

// ---------- personagens ----------
export const blinkAt = (f: number, seed: number) => (f + seed * 37) % 97 < 4;
export type CharDef = {o: Outfit; h?: {style: string; c: string}};
const jeans = (c = '#2F4566', shoes = '#F2F2F2') => ({kind: 'jeans' as const, c, shoes});
export const CH: Record<string, CharDef> = {
  eu: {o: {skin: '#C68B5E', top: {kind: 'moletom', c: '#3E5A8C', c2: '#EDEDED'}, bottom: jeans()}, h: {style: 'franja', c: '#1E1A22'}},
  euP: {o: {skin: '#C68B5E', top: {kind: 'pijama', c: '#5B8FD9', c2: '#DCE9FF'}, bottom: {kind: 'pijama', c: '#5B8FD9'}}, h: {style: 'baguncado', c: '#1E1A22'}},
  viz: {o: {skin: '#8A5634', top: {kind: 'camiseta', c: '#3DBF6B', logo: '9', c3: '#FFFFFF'}, bottom: {kind: 'bermuda', c: '#3A3A48', shoes: '#F2F2F2'}}, h: {style: 'blackpower', c: '#1E1512'}},
  jef: {o: {skin: '#E2B48A', top: {kind: 'pijama', c: '#7FB3FF', c2: '#E8F1FF'}, bottom: {kind: 'pijama', c: '#7FB3FF'}}, h: {style: 'baguncado', c: '#3A2A1A'}},
  chefe: {o: {skin: '#E8A87C', top: {kind: 'social', c: '#F4F4F4', tie: '#C0392B'}, bottom: {kind: 'calca', c: '#2B2733', shoes: '#1A1A1A'}}, h: {style: 'careca', c: '#B9B9C2'}},
  cida: {o: {skin: '#C68B5E', top: {kind: 'vestido', c: '#E86F9E', c2: '#FFFFFF'}, bottom: {kind: 'saia', c: '#E86F9E', shoes: '#8A2E55'}}, h: {style: 'longo', c: '#5A2E1E'}},
  moto: {o: {skin: '#8A5634', top: {kind: 'jaqueta', c: '#E5484D', c2: '#F2F2F2'}, bottom: {kind: 'calca', c: '#2B2733', shoes: '#1A1A1A'}}},
  cli: {o: {skin: '#F2C9A0', top: {kind: 'xadrez', c: '#4E8F55', c2: '#1F2E22'}, bottom: jeans('#4A5A78', '#6B3A2A')}, h: {style: 'curto', c: '#D8D8E0'}},
  mae: {o: {skin: '#B97A50', top: {kind: 'listrada', c: '#2BA59A', c2: '#F4F1E8'}, bottom: {kind: 'calca', c: '#26324A', shoes: '#6B3A2A'}}, h: {style: 'coque', c: '#3A2418'}},
  v1: {o: {skin: '#F2C9A0', top: {kind: 'camiseta', c: '#FF8A3D', logo: '7', c3: '#2B2733'}, bottom: jeans()}, h: {style: 'topete', c: '#2A1E1A'}},
  v2: {o: {skin: '#6B4226', top: {kind: 'moletom', c: '#C0392B', c2: '#F2F2F2'}, bottom: {kind: 'calca', c: '#E8E2D0', shoes: '#2B2733'}}, h: {style: 'raspado', c: '#1A1414'}},
  v3: {o: {skin: '#E2B48A', top: {kind: 'listrada', c: '#8E6CC9', c2: '#F4F1E8'}, bottom: jeans('#3A5A8C')}, h: {style: 'longo', c: '#1A1414'}},
};

// acessórios (no referencial do boneco; cabeça: x±0.33, y 2.14–2.80, z±0.33)
/** barba comprida afunilada e lisa (5 anos sem fazer) */
export const Barba: React.FC<{len?: number; c?: string}> = ({len = 1.0, c = '#ECECF2'}) => {
  const geo = React.useMemo(() => {
    const pts = [[0.0, 0.04], [0.29, 0.02], [0.33, -0.12], [0.3, -0.35], [0.22, -0.62], [0.12, -0.88], [0.03, -1]].map(([r, y]) => new THREE.Vector2(r, y < -0.05 ? y * len : y));
    return new THREE.LatheGeometry(pts, 40);
  }, [len]);
  return <mesh geometry={geo} position={[0, 2.29, 0.2]} scale={[1, 1, 0.5]} castShadow>
    <meshStandardMaterial color={c} roughness={0.55} bumpMap={hairBump()} bumpScale={1.4} side={THREE.DoubleSide} />
  </mesh>;
};
const Capacete: React.FC = () => <><B p={[0, 2.83, 0]} s={[0.8, 0.26, 0.8]} c="#E5484D" round={0.1} /><B p={[0, 2.45, -0.3]} s={[0.8, 0.66, 0.2]} c="#E5484D" round={0.06} /><B p={[0, 2.93, 0.1]} s={[0.12, 0.08, 0.6]} c="#FFFFFF" round={0.03} /></>;
const Gravata: React.FC = () => <B p={[0, 1.75, 0.29]} s={[0.16, 0.6, 0.04]} c="#E5484D" round={0.02} />;

type Ch = {base: THREE.Group | null; p: V3; r?: number; expr?: Expr; face?: Partial<FaceP>; blink?: boolean; pose?: Pose; talk?: boolean; oculos?: boolean; lie?: boolean; children?: React.ReactNode};
export const P: React.FC<Ch & {ch: CharDef}> = ({base, p, r = 0, lie, ch, ...rest}) => (
  <R6 base={base} outfit={ch.o} cabelo={ch.h} position={p} rotation={lie ? [-Math.PI / 2, 0, 0] : [0, r, 0]} {...rest} />
);

// ---------- cenário: rua do subúrbio ----------
const Salao: React.FC<{p: V3; flash?: number}> = ({p, flash = 0}) => (
  <group position={p}>
    <B p={[0, 0.15, 0]} s={[7.3, 0.3, 5.3]} c="#D9D3C7" round={0.05} />
    <B p={[0, 2.4, 0]} s={[7, 4.2, 5]} c="#FF9EC4" round={0.06} rough={0.85} />
    <B p={[0, 4.6, 0]} s={[7.3, 0.3, 5.3]} c="#FFFFFF" round={0.05} />
    {/* vitrine */}
    <B p={[-1.6, 1.9, 2.52]} s={[3.2, 2.2, 0.08]} c="#FFFFFF" round={0.04} />
    <B p={[-1.6, 1.9, 2.56]} s={[2.9, 1.9, 0.06]} c={flash > 0 ? '#BFF4FF' : '#FFE3F0'} emissive={flash > 0 ? '#6FE3FF' : '#FFB3D1'} ei={0.4 + flash * 1.6} rough={0.15} round={0.02} />
    {/* cadeira de salão e secador lá dentro */}
    <B p={[-2.2, 1.3, 2.3]} s={[0.7, 0.9, 0.2]} c="#B5446E" round={0.08} />
    <B p={[-1.0, 2.2, 2.3]} s={[0.7, 0.55, 0.2]} c="#C9C9D1" round={0.2} metal={0.4} />
    {/* porta */}
    <B p={[1.2, 1.45, 2.52]} s={[1.5, 2.6, 0.08]} c="#FFFFFF" round={0.04} />
    <B p={[1.2, 1.4, 2.55]} s={[1.25, 2.35, 0.06]} c="#4A2E44" round={0.02} />
    {/* toldo listrado */}
    {Array.from({length: 8}, (_, i) => <B key={i} p={[-3.06 + i * 0.875, 3.25, 2.95]} s={[0.875, 0.12, 1.0]} r={[0.35, 0, 0]} c={i % 2 ? '#FFFFFF' : '#FF3D8B'} round={0.03} />)}
    <B p={[0, 3.05, 3.42]} s={[7, 0.22, 0.06]} c="#FF3D8B" round={0.03} />
    <Placa p={[0, 5.45, 2.4]} w={5.2} h={1.15} text={'SALÃO DA CIDA'} bg="#FFFFFF" fg="#E52A78" frame="#E52A78" />
    {/* tesoura */}
    <B p={[3.0, 5.45, 2.45]} s={[0.12, 0.9, 0.08]} r={[0, 0, 0.5]} c="#3A3340" round={0.03} />
    <B p={[3.0, 5.45, 2.45]} s={[0.12, 0.9, 0.08]} r={[0, 0, -0.5]} c="#3A3340" round={0.03} />
    <Arbusto p={[-3.2, 0.3, 3.1]} s={0.6} flor="#FF6FA3" />
    <Arbusto p={[3.0, 0.3, 3.1]} s={0.6} flor="#FFD23F" />
  </group>
);

const PLACA_PROIBIDO = 'PROIBIDO FALAR\n"SÓ MAIS 5\nMINUTINHOS"';
export const Cidade: React.FC<{salaoFlash?: number; placa?: string}> = ({salaoFlash = 0, placa = PLACA_PROIBIDO}) => (
  <group>
    <fog attach="fog" args={['#D6EEFF', 32, 95]} />
    <Rua len={90} crosswalk={12.5} />
    {/* lado de cá (norte) */}
    <Casa p={[-18, 0, -8.5]} c="#F7B7A3" roof="#C2543B" door="#2E6A8E" num="12" />
    <Casa p={[-9, 0, -8.5]} c="#A8D8EA" roof="#3E6FA8" door="#E5484D" num="14" garage chimney={false} />
    <Casa p={[0, 0, -8.5]} c="#FFE29A" roof="#B5462E" door="#2F7D5B" num="16" />
    <Salao p={[9, 0, -8.5]} flash={salaoFlash} />
    <Casa p={[18, 0, -8.5]} c="#B8E0B0" roof="#2F7D5B" door="#8A5A34" num="20" />
    {/* lado de lá (sul) */}
    <Casa p={[-13, 0, 8.5]} r={Math.PI} c="#D7C0F0" roof="#6A4C93" num="13" />
    <Casa p={[-4, 0, 8.5]} r={Math.PI} c="#FFC2D6" roof="#B5446E" num="15" garage />
    <Casa p={[5, 0, 8.5]} r={Math.PI} c="#A8D8EA" roof="#C2543B" num="17" />
    <Casa p={[14, 0, 8.5]} r={Math.PI} c="#FFE29A" roof="#3E6FA8" num="19" />
    {/* cercas, árvores, arbustos */}
    {[-18, -9, 0, 18].map((x) => (
      <group key={x}>
        {x !== -9 && <><Cerca p={[x - 3.1, 0, -4.7]} n={3} /><Cerca p={[x - 0.35, 0, -4.7]} n={7} /></>}
        <Arbusto p={[x + 1.2, 0, -5.6]} s={0.8} flor={['#FF6FA3', '#FFD23F', '#FF8A3D', '#FFFFFF'][Math.abs(x) % 4]} />
        <Caixinha p={[x - 1.9, 0.24, -4.3]} c={['#2B9FE6', '#E5484D', '#3DBF6B', '#FFD23F'][Math.abs(x / 9) % 4]} />
      </group>
    ))}
    {[-13.5, -4.5, 4.5, 13.5, 22.5, -22.5].map((x, i) => <Arvore key={x} p={[x, 0, -6.2]} s={0.95} tone={i} />)}
    {[-17.5, -8.5, 9.5, 18.5].map((x, i) => <Arvore key={x} p={[x, 0, 6.2]} s={0.9} tone={i + 1} />)}
    {[-12, 6, 24].map((x) => <Poste key={x} p={[x, 0.24, -3.4]} />)}
    {[-2, 16].map((x) => <Poste key={x} p={[x, 0.24, 3.4]} r={Math.PI} />)}
    <Hidrante p={[3, 0.24, -3.3]} />
    <Semaforo p={[12.9, 0.24, 3.3]} r={-Math.PI / 2} state="red" />
    {/* placa do proibido */}
    <group position={[-3.2, 0.24, -3.5]}>
      <B p={[0, 1.6, 0]} s={[0.14, 3.2, 0.14]} c="#9AA1AB" round={0.04} metal={0.5} />
      <Placa p={[0, 3.6, 0.1]} w={2.4} h={1.7} text={placa} bg="#E5484D" fg="#FFFFFF" frame="#FFFFFF" />
    </group>
    {/* morros e nuvens no fundo */}
    {[[-40, -55, 26], [-8, -60, 34], [25, -56, 28], [55, -60, 30]].map(([x, z, w], i) => <B key={i} p={[x, 2, z]} s={[w, 10 + i * 2, 14]} c={i % 2 ? '#8CCB6E' : '#7DBB5C'} round={5} shadow={false} rough={1} />)}
    {[[-20, 17, -35], [6, 20, -42], [26, 15, -32], [-38, 21, -45], [40, 22, -48]].map((q, i) => <Nuvem key={i} p={q as V3} s={1.6 + (i % 3) * 0.4} />)}
  </group>
);

// cabelo gigante da Cida (do pescoço até dentro do salão)
const Cabelao: React.FC<{x: number; z: number; f: number}> = ({x, z, f}) => {
  const q = 1 / K, door = -6.9, back = z - 0.3 * q;
  const ph = Math.round(f / 2);
  const geo = React.useMemo(() => {
    const pts: THREE.Vector3[] = [new THREE.Vector3(x, 1.55 * q, back), new THREE.Vector3(x, 0.8 * q, back - 0.12 * q), new THREE.Vector3(x, 0.12, back - 0.45 * q)];
    const L = back - 0.45 * q - door, n = Math.max(2, Math.ceil(L / 0.5));
    for (let i = 1; i <= n; i++) pts.push(new THREE.Vector3(x + Math.sin(i * 1.1 + ph / 3) * 0.12, 0.1, back - 0.45 * q - (L * i) / n));
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24 + n * 6, 0.26 * q, 14, false);
  }, [x, back, ph]);
  return <mesh geometry={geo} castShadow receiveShadow scale={[1, 1, 1]}>
    <meshStandardMaterial color="#5A2E1E" roughness={0.5} bumpMap={hairBump()} bumpScale={1.6} />
  </mesh>;
};


// ---------- overlays ----------
export const Flash: React.FC<{at: number; f: number}> = ({at, f}) => {
  const o = interpolate(f, [at, at + 2, at + 9], [0, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? <AbsoluteFill style={{background: `rgba(220,248,255,${o})`}} /> : null;
};
export const Bolha: React.FC<{at: number; until: number; x: number; y: number; text?: string; r?: number; tail?: 'l' | 'r'}> = ({at, until, x, y, text = 'SÓ MAIS 5\nMINUTINHOS...', r = -4, tail = 'l'}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const s = pop(f, at, 9);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: tail === 'l' ? '10% 100%' : '90% 100%', filter: stickerFx(5)}}>
      <div style={{background: '#fff', border: `8px solid ${P2.ink}`, borderRadius: 60, padding: '22px 44px', fontFamily: F2, fontSize: 66, lineHeight: 1.0, color: P2.ink, textAlign: 'center', whiteSpace: 'pre'}}>{text}</div>
      <div style={{position: 'absolute', bottom: -40, [tail === 'l' ? 'left' : 'right']: 70, width: 0, height: 0, borderLeft: '26px solid transparent', borderRight: '26px solid transparent', borderTop: `48px solid ${P2.ink}`}} />
      <div style={{position: 'absolute', bottom: -26, [tail === 'l' ? 'left' : 'right']: 79, width: 0, height: 0, borderLeft: '17px solid transparent', borderRight: '17px solid transparent', borderTop: '34px solid #fff'}} />
    </div>
  );
};
export const Stamp: React.FC<{at: number; until?: number; x: number; y: number; text: string; color?: string; size?: number; r?: number}> = ({at, until = 99999, x, y, text, color = '#E5484D', size = 120, r = -10}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const s = Math.max(1, 2.2 - (f - at) * 0.3);
  return <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s}) rotate(${r}deg)`, border: `12px solid ${color}`, borderRadius: 22, padding: '0 36px', fontSize: size, fontFamily: F2, color, background: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap', filter: stickerFx(5)}}>{text}</div>;
};
/** calendário que corre os anos */
const Ano: React.FC<{at: number; until: number; from: number; to: number; dur: number; label?: string}> = ({at, until, from, to, dur, label}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const y = Math.round(interpolate(f, [at + 4, at + 4 + dur], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const done = y === to;
  const s = pop(f, at, 9) * (done ? 1 + Math.max(0, 0.25 - (f - at - 4 - dur) * 0.05) : 1);
  return (
    <div style={{position: 'absolute', left: 540, top: 250, transform: `translateX(-50%) scale(${s}) rotate(${done ? -5 : 3}deg)`, filter: stickerFx(6), textAlign: 'center', fontFamily: F2}}>
      <div style={{width: 470, background: '#fff', border: `9px solid ${P2.ink}`, borderRadius: 34, overflow: 'hidden'}}>
        <div style={{background: '#E5484D', color: '#fff', fontSize: 62, padding: '6px 0', borderBottom: `9px solid ${P2.ink}`, WebkitTextStroke: `5px ${P2.ink}`, paintOrder: 'stroke fill'}}>{label ?? 'ANO'}</div>
        <div style={{fontSize: 190, color: done ? '#E5484D' : P2.ink, lineHeight: 1.05}}>{y}</div>
      </div>
    </div>
  );
};

// ---------- composição ----------
export const K = 1.5; // cidade 1.5x maior que o boneco (porta > boneco)
/** coisa em escala de gente dentro da cidade escalada */
export const Hum: React.FC<{p: V3; r?: number; children: React.ReactNode}> = ({p, r = 0, children}) => <group position={p} rotation={[0, r, 0]} scale={1 / K}>{children}</group>;

export const Cinco: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const sc = sceneAt(f);
  const ice = (at: number) => interpolate(f, [at, at + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const speaking = (spk: string, i0 = 0, i1 = W.length - 1) => W.slice(i0, i1 + 1).some((w) => w.spk === spk && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03)) && Math.floor(f / 3) % 2 === 0;
  const shake = sc === 'mae' && speaking('c') ? 0.08 : 0;
  // câmera na cidade: chaves em coordenadas da cidade
  
  let scene: React.ReactNode = null;
  if (base) {
    if (sc === 'rua') {
      const wz = (x0: number, v: number) => x0 + (f / FPS) * v;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade />
          <Hum p={[wz(-7, 1.1), 0.24, -3.4]} r={Math.PI / 2}><P base={base} ch={CH.v3} p={[0, 0, 0]} pose={{walk: 1}} expr="feliz" blink={blinkAt(f, 1)}></P></Hum>
          <Hum p={[wz(5, -1.0), 0.24, 3.7]} r={-Math.PI / 2}><P base={base} ch={CH.v2} p={[0, 0, 0]} pose={{walk: 1}} blink={blinkAt(f, 2)}></P></Hum>
          <Hum p={[-1.4, 0.24, -4.1]} r={0.2}><P base={base} ch={CH.v1} p={[0, 0, 0]} pose={f < t(6) ? {armR: [0, 0, -2.5 + Math.sin(f / 3) * 0.3]} : {armR: [-0.3, 0, -0.15], head: [0.05, -0.35, 0]}} expr={f < t(6) ? 'feliz' : 'nervoso'} face={f >= t(6) ? {lookX: -0.6} : {}} blink={blinkAt(f, 3)}></P></Hum>
        </group>
        <Cam f={f} keys={f < t(5) - 3 ? [cc(0, [-2, 1.5, -4], 22, 34, 26, 50), cc(t(3), [-3.2, 3.2, -3.5], 15, 8, 9), cc(t(5), [-3.2, 3.4, -3.5], 5, 5, 7)]
          : [cc(t(5) - 3, [-1.4, 1.86, -4.1], 18, 3, 2.3, 32), cc(S.rua[1], [-1.4, 1.88, -4.1], 12, 2, 1.75, 32)]} />
      </>;
    } else if (sc === 'viz') {
      const k = ice(FZ_VIZ);
      const ff = Math.min(f, FZ_VIZ);
      const yawn = f >= t(9) - 4;
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade />
          {f >= t(13) - 3 && <Hum p={[0.55, 0.24, -1.5]} r={0.35}><P base={base} ch={CH.v2} p={[0, 0, 0]} expr="choque" face={{lookX: 0.5, sweat: 1}} pose={{armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0, 0.3, 0]}} /></Hum>}
          <Hum p={[1.3, 0.24, -3.6]}>
            <P base={base} ch={CH.viz} p={[0, 0, 0]} expr={yawn ? 'grito' : 'normal'} blink={yawn || blinkAt(ff, 4)}
              pose={yawn ? {armL: [0, 0, 2.7], armR: [0, 0, -2.7], head: [-0.15, 0, 0], torso: [-0.05, 0, 0]} : {armR: [-0.4, 0, -0.2]}}></P>
            <Gelo p={[0, 0, 0]} s={[2.1, 4.1, 1.4]} k={k} />
          </Hum>
        </group>
        <Cam f={f} keys={f < t(13) - 3 ? [cc(S.viz[0], [1.3, 1.82, -3.6], 22, 4, 2.6, 32), cc(FZ_VIZ, [1.3, 1.86, -3.6], 12, 3, 1.9, 32), cc(FZ_VIZ + 3, [1.3, 1.6, -3.6], 8, 6, 3.4, 34), cc(t(13) - 3, [1.3, 1.4, -3.6], 0, 8, 5.6, 36)]
          : [cc(t(13) - 3, [0.55, 1.86, -1.5], -18, 3, 2.2, 32), cc(S.viz[1], [0.55, 1.88, -1.5], -12, 2, 1.8, 32)]} />
      </>;
    } else if (sc === 'jef') {
      const k = ice(FZ_JEF);
      scene = <>
        <Luz inside sun={[6, 14, 10]} />
        <Quarto ring={f < FZ_JEF} poster="ZZZ" wall="#CFE8C8" sleeper blanket="#7FB3FF" />
        <Cam f={f} keys={[ck(S.jef[0], [-2.4, 1.4, -3.0], 50, 45, 7), ck(t(17), [-3.0, 1.6, -3.8], 40, 55, 4), ck(FZ_JEF, [-3.1, 1.6, -3.9], 30, 60, 2.4), ck(S.jef[1], [-3.1, 1.6, -3.9], 30, 60, 3.4)]} />
        <P base={base} ch={CH.jef} lie p={[-3.2, 1.5, -1.73]} expr={f >= t(17) ? 'sono' : 'dor'} blink={f < FZ_JEF} talk={f < FZ_JEF && speaking('n', 17, 19)}
          pose={{armL: [0, 0, f < t(17) ? 1.0 + Math.sin(f / 4) * 0.2 : 0.5]}}></P>
        <Gelo p={[-3.2, 0.95, -2.6]} s={[3.3, 1.4, 5.3]} k={k} />
      </>;
    } else if (sc === 'jef2') {
      scene = <>
        <Luz inside sun={[6, 14, 10]} warm="#FFE6C0" />
        <Quarto dusty poster="ZZZ" wall="#BFCBB8" blanket="#7FB3FF" />
        <Cam warm f={f} shake={f >= t(28) ? 0.025 : 0} keys={f < cut(23) ? [ck(S.jef2[0], [-1.6, 2.2, -1.4], 12, 3, 2.6, 32), ck(cut(23), [-1.6, 2.3, -1.4], 8, 2, 1.9, 32)]
          : f < t(26) - 2 ? [ck(cut(23), [0.15, 1.5, -1.5], 0, 6, 9.5, 36), ck(t(26) - 2, [0.15, 1.5, -1.5], 4, 6, 8.8, 36)]
          : [ck(t(26) - 2, [1.9, 2.5, -1.6], -22, 10, 2.3, 32), ck(S.jef2[1], [1.9, 2.52, -1.6], -16, 9, 1.85, 32)]} />
        <P base={base} ch={CH.jef} p={[-1.6, 0, -1.4]} r={0.25} expr={f < cut(23) ? 'choque' : 'nervoso'} face={f >= cut(23) ? {lookX: 0.6, sweat: 1} : {}} blink={false} pose={{armL: [0, 0, 0.5], armR: [0, 0, -0.5]}}>
          <Barba len={1.3} c="#3A2A1A" /><Teia p={[0.5, 2.1, 0.3]} s={0.3} />
        </P>
        <P base={base} ch={CH.chefe} p={[1.9, 0, -1.6]} r={-0.4} expr="bravo" blink={blinkAt(f, 5)}
          pose={{armL: [0, 0, 0.55], armR: [0, 0, -0.55], legR: [Math.max(0, Math.sin(f / 2.2)) * -0.25, 0, 0]}}>
          <Barba len={1.15} c="#B9B9C2" /><Teia p={[-0.5, 2.6, 0.3]} s={0.3} />
        </P>
      </>;
    } else if (sc === 'salao') {
      const out = f >= t(35);
      const cz = interpolate(f, [t(35), t(38) + 6], [-6.9, -3.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const walking = f >= t(35) && f < t(38) + 6;
      const fl = interpolate(f, [t(34), t(34) + 3, t(34) + 14], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade salaoFlash={fl} />
          {out && <>
            <Hum p={[10.2, 0.24, cz]}><P base={base} ch={CH.cida} p={[0, 0, 0]} expr="sorrisao" blink={blinkAt(f, 6)} pose={{walk: walking ? 0.8 : 0}}></P></Hum>
            <group position={[0, 0.24, 0]}><Cabelao x={10.2} z={cz} f={f} /></group>
          </>}
        </group>
        <Cam f={f} keys={[cc(S.salao[0], [9, 3.2, -6], 0, 6, 12), cc(t(35) - 2, [10.0, 1.6, -6], 5, 6, 6), cc(t(36) + 4, [10.2, 1.8, cz], 15, 4, 2.8, 34), cc(t(38), [10.2, 1.6, cz], 20, 6, 3.8, 34), cc(t(39) + 6, [10.2, 0.9, -4.9], 32, 22, 8.0, 38), cc(S.salao[1], [10.2, 0.8, -5.0], 40, 26, 8.8, 38)]} />
      </>;
    } else if (sc === 'moto') {
      const k = ice(FZ_MOTO);
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade />
          <Hum p={[9.6, 0.05, 1.5]}>
            <Moto p={[0, 0, 0]} c="#E5484D" />
            <P base={base} ch={CH.moto} p={[-0.3, 0.55, 0]} r={Math.PI / 2} blink={f < FZ_MOTO && f > t(44) - 6} talk={f < FZ_MOTO && speaking('n', 44, 46)}
              pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-1.2, 0, 0], armR: [-1.2, 0, 0]}}><Capacete /></P>
            <Gelo p={[0, -0.05, 0]} s={[3.6, 3.9, 1.6]} k={k} />
          </Hum>
        </group>
        <Cam f={f} keys={[cc(S.moto[0], [10.6, 2.6, 2.0], -55, 8, 9, 50), cc(FZ_MOTO, [9.6, 1.1, 1.5], -35, 6, 4.5), cc(S.moto[1], [9.6, 1.1, 1.5], -30, 8, 5)]} />
      </>;
    } else if (sc === 'pizza') {
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade />
          <Hum p={[-10.08, 0.3, -5.4]}>
            <P base={base} ch={CH.cli} p={[0, 0, 0]} expr="bravo" blink={blinkAt(f, 7)} pose={{armL: [0, 0, 0.6], armR: [0, 0, -0.6]}}>
              <Barba len={1.6} /><Teia p={[0.55, 2.0, 0.3]} s={0.35} />
            </P>
          </Hum>
          <Hum p={[-10.08, 0.24, -4.2]} r={Math.PI}>
            <P base={base} ch={CH.moto} p={[0, 0, 0]} expr="feliz" blink={blinkAt(f, 8)} pose={{armL: [-1.4, 0, -0.25], armR: [-1.4, 0, 0.25]}}>
              <Capacete />
              <group position={[0, 2.1, 1.15]}>
                <B p={[0, 0, 0]} s={[1.3, 0.3, 1.3]} c="#F3E2C0" round={0.04} />
                <Placa p={[-0.68, 0, 0]} r={[0, -Math.PI / 2, 0]} w={1.0} h={0.22} text="PIZZA" bg="#E5484D" fg="#FFFFFF" frame="#F3E2C0" />
                <Placa p={[0, 0.12, 0]} r={[-Math.PI / 2, 0, 0]} w={0.9} h={0.45} text="PIZZA" bg="#E5484D" fg="#FFFFFF" frame="#E9C48F" />
                <Teia p={[0.4, 0.25, 0.4]} s={0.35} r={[-Math.PI / 2, 0, 0]} />
              </group>
            </P>
          </Hum>
          <Hum p={[-6.8, 0.05, -1.6]}>
            <Moto p={[0, 0, 0]} c="#E5484D" />
            <B p={[0, 0.4, 0]} s={[2.6, 0.5, 1.2]} c="#BFEFFF" opacity={0.5} round={0.2} shadow={false} />
          </Hum>
        </group>
        <Cam f={f} keys={[cc(S.pizza[0], [-10.08, 1.2, -4.8], 65, 10, 6), cc(t(51) - 2, [-10.08, 1.4, -4.8], 78, 6, 4.4), cc(t(51) + 3, [-10.08, 2.0, -5.4], 60, 3, 2.0, 32), cc(S.pizza[1], [-10.08, 2.02, -5.4], 56, 2, 1.8, 32)]} />
      </>;
    } else if (sc === 'eu') {
      const crossed = f >= t(57);
      const wag = f >= t(59);
      scene = <>
        <Luz />
        <group scale={K}>
          <Cidade />
          <Hum p={[0, 0.05, 0.8]}>
            <P base={base} ch={CH.eu} p={[0, 0, 0]} oculos={crossed} expr={crossed ? 'confiante' : 'normal'} blink={blinkAt(f, 9)}
              pose={wag ? {armL: [-1.3, 0, -0.9], armR: [-0.4, 0, -2.5 + Math.sin(f / 2) * 0.3]} : crossed ? {armL: [-1.3, 0, -0.9], armR: [-1.3, 0, 0.9], head: [0, 0.15, 0]} : {}}></P>
          </Hum>
          <Hum p={[-1.9, 0.05, -0.9]} r={0.3}>
            <P base={base} ch={CH.viz} p={[0, 0, 0]} expr="grito" blink pose={{armL: [0, 0, 2.7], armR: [0, 0, -2.7]}}></P>
            <Gelo p={[0, 0, 0]} s={[2.1, 4.1, 1.4]} />
          </Hum>
          <Hum p={[2.0, 0.05, -0.7]} r={-0.3}>
            <P base={base} ch={CH.v1} p={[0, 0, 0]} expr="dor" pose={{armR: [-1.5, 0, 0]}}></P>
            <Gelo p={[0, 0, 0.5]} s={[2.4, 3.2, 2.2]} />
          </Hum>
          <Hum p={[-3.6, 0.24, -3.5]} r={0.2}>
            <P base={base} ch={CH.v3} p={[0, 0, 0]} expr="susto" pose={{armL: [-2.6, 0, -0.6], armR: [-2.6, 0, 0.6]}}></P>
            <Gelo p={[0, 0, 0]} s={[2.2, 3.5, 2.0]} />
          </Hum>
          <Hum p={[3.5, 0.24, -3.5]} r={-0.5}><P base={base} ch={CH.v2} p={[0, 0, 0]} expr="preocupado" pose={{armL: [-2.5, 0, -0.55], armR: [-2.5, 0, 0.55]}}></P></Hum>
          <Hum p={[-2.9, 0.05, 2.1]} r={0.6}><P base={base} ch={CH.cli} p={[0, 0, 0]} expr="nervoso" face={{sweat: 1, lookX: -0.5}} pose={{armL: [-1.1, 0, -0.5], armR: [-1.1, 0, 0.5], head: [0, -0.3, 0]}}></P></Hum>
        </group>
        <Cam f={f} keys={f < t(54) ? [cc(S.eu[0], [0, 1.1, -0.5], 0, 18, 9, 50), cc(t(54), [0, 1.2, -0.3], -3, 12, 7.5, 46)]
          : f < t(57) - 2 ? [cc(t(54), [-2.9, 1.68, 2.1], 62, 3, 2.2, 32), cc(t(57) - 2, [-2.9, 1.7, 2.1], 56, 2, 1.8, 32)]
          : [cc(t(57) - 2, [0, 1.68, 0.8], -6, 10, 2.6, 32), cc(t(59), [0, 1.71, 0.8], 0, 9, 2.0, 32), cc(S.eu[1], [0, 1.5, 0.8], 6, 4, 3.2, 34)]} />
      </>;
    } else if (sc === 'mae') {
      const sh = speaking('c');
      scene = <>
        <Luz inside sun={[6, 14, 10]} />
        <Quarto ring sleeper poster="GOL!" />
        <Cam warm f={f} keys={f < t(65) - 2 ? [ck(S.mae[0], [-1.6, 1.6, -2.8], 58, 24, 6.5), ck(t(65) - 2, [-1.0, 1.7, -2.2], 50, 18, 5.8)]
          : [ck(t(65) - 2, [2.2, 2.45, -0.6], -62, 3, 2.3, 32), ck(S.mae[1], [2.2, 2.47, -0.6], -58, 2, 1.8, 32)]} shake={shake} />
        <P base={base} ch={CH.euP} lie p={[-3.2, 1.5, -1.73]} expr="sono" blink></P>
        <P base={base} ch={CH.mae} p={[2.2, 0, -0.6]} r={-Math.PI / 2 + 0.35} expr="grito" talk={sh} blink={false}
          pose={f < t(65) ? {armL: [0, 0, 0.6], armR: [-1.6, 0, 0]} : {armL: [0, 0, 0.6], armR: [0, 0, -0.6], torso: [0.08, 0, 0]}}></P>
      </>;
    } else {
      const k = ice(FZ_FIM);
      const live = f < FZ_FIM;
      scene = <>
        <Luz inside sun={[6, 14, 10]} />
        <Quarto ring={live} sleeper poster="GOL!" />
        <Cam warm f={f} keys={[[S.fim[0], [-2.2, 4.4, -2.6], [-3.2, 1.75, -4.15], 40], [FZ_FIM, [-2.8, 3.6, -3.4], [-3.2, 1.8, -4.15], 38], [FZ_FIM + 6, [-2.4, 4.4, -2.6], [-3.2, 1.6, -3.9], 44], [CINCO_DURATION, [-2.1, 4.8, -2.2], [-3.2, 1.5, -3.7], 46]]} />
        <P base={base} ch={CH.euP} lie p={[-3.2, 1.5, -1.73]} expr={live ? 'sono' : 'choque'} blink={live} talk={live ? speaking('n', 69, 72) || (f >= t(72) && Math.floor(f / 3) % 2 === 0) : true}></P>
        <P base={base} ch={CH.mae} p={[2.2, 0, -0.6]} r={-Math.PI / 2 + 0.35} expr={live ? 'bravo' : 'choque'} pose={{armL: [0, 0, 0.6], armR: [0, 0, -0.6]}}></P>
        <Gelo p={[-3.2, 0.95, -2.6]} s={[3.3, 1.4, 5.3]} k={k} />
      </>;
    }
  }

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      <Audio src={staticFile('cinco/mix.wav')} />
      {base && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>{scene}</ThreeCanvas>}

      {/* overlays por cena */}
      <Stamp at={t(3)} until={S.rua[1]} x={540} y={250} text="PROIBIDO!" />
      <Ano at={t(13) - 2} until={S.viz[1]} from={2026} to={2031} dur={sec(0.9)} label="CONGELADO ATÉ" />
      <Bolha at={t(17)} until={FZ_JEF} x={110} y={330} />
      <Ano at={t(22) - 4} until={cut(23)} from={2026} to={2031} dur={sec(0.5)} label="ACORDOU EM" />
      {f < S.jef2[1] && <Big2 at={t(28)} top={300} size={130} color="#fff" shadow="#E5484D">AINDA PUT*</Big2>}
      <Bolha at={t(32)} until={t(35)} x={90} y={380} text={'SÓ MAIS 5\nMINUTINHOS...'} />
      <Bolha at={t(44)} until={FZ_MOTO + 6} x={380} y={380} tail="r" r={4} />
      <Ano at={t(51) - 4} until={S.pizza[1]} from={2024} to={2029} dur={sec(0.5)} label="PIZZA CHEGOU EM" />
      {f < S.eu[1] && <Big2 at={t(57)} top={260} size={150} color={P2.yellow} shadow={P2.magenta}>MENOS EU</Big2>}
      <Stamp at={FZ_FIM + 7} x={540} y={300} text="5 ANOS" size={160} r={-8} />

      {[FZ_VIZ, FZ_JEF, FZ_MOTO, FZ_FIM].map((a) => <Flash key={a} at={a} f={f} />)}
      <Captions />
      <Grain halftone={0.04} grain={0.06} />
    </AbsoluteFill>
  );
};
