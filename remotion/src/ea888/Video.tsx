// "Você montou um EA888": o motor é montado peça por peça no estúdio escuro, sem dizer qual é.
// Tempos tirados de public/ea888/align.json (narração acelerada 1,15×).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/ea888/align.json';
import {Estudio} from '../rx7/Teste';
import {AZUL, DECK, EA888, Estado, TOPO_CAB, XS} from './motor';

const FPS = 30;
export const EA888_DURATION = Math.round(48.4 * FPS);
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const F = 'SF Pro RX7';
const suave = Easing.bezier(0.6, 0, 0.2, 1);
const Y0 = 0; // altura do virabrequim no mundo

// marcos da fala
export const T = {
  bloco: 5.57, quatro: 7.2, vira: 9.39, pistoes: 11.03, cab: 12.8, valv: 14.12, coman: 15.58, corrente: 16.7,
  esperto: 17.5, coletor: 19.03, agua: 21.9, inj: 22.96, turbo: 25.11, litros: 25.85, cta: 26.89, parabens: 30.38, nome: 31.72,
  carros: 33.25, cento: 38.92, agora: 42.64, fimVoz: 45.36,
};
const rampa = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], lim);

// ───────── estado do motor no tempo ─────────
const giro = (t: number) => { // ângulo do virabrequim: parado até os pistões entrarem, depois 45 rpm (câmera lenta)
  const w = (2 * Math.PI * 45) / 60, a = T.pistoes + 0.6, r = 1.2;
  if (t < a) return 0;
  const u = t - a; return u < r ? (w * u * u) / (2 * r) : w * (r / 2 + (u - r));
};
export const estado = (t: number): Estado => ({
  ang: giro(t),
  bloco: 1,
  vira: Math.max(1e-4, rampa(t, T.vira - 0.15, 0.75)),
  pistoes: Math.max(1e-4, rampa(t, T.pistoes - 0.2, 0.75)),
  cab: Math.max(1e-4, rampa(t, T.cab - 0.2, 0.75)),
  coman: Math.max(1e-4, rampa(t, T.coman - 0.25, 0.7)),
  corrente: rampa(t, T.corrente - 0.25, 0.9),
  inj: Math.max(1e-4, rampa(t, T.inj - 0.1, 0.7)),
  turbo: Math.max(1e-4, rampa(t, T.turbo - 0.4, 0.75)),
  blocoVidro: interpolate(t, [T.vira - 0.6, T.vira - 0.1, T.cta - 0.4, T.cta + 0.3], [0, 1, 1, 0.15], lim),
  cabVidro: interpolate(t, [T.esperto, T.esperto + 0.9, T.inj - 0.2, T.inj + 0.5], [0, 1, 1, 0], lim),
  quente: interpolate(t, [T.coletor, T.coletor + 0.8, T.inj - 0.2, T.inj + 0.4], [0, 1, 1, 0], lim),
});
// vista explodida flutuando de leve antes de montar
const flutua = (t: number) => 0.012 * Math.sin(t * 1.6) * (1 - rampa(t, T.bloco, 1));

// ───────── câmera: órbita em volta do motor (az = 0 → olhando do lado do escape, +Z) ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number};
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});
const kt = [0, 5.2, 9.0, 12.4, 15.0, 17.3, 19.0, 22.7, 26.4, 30.2, 33.0];
const AZ = K(kt, [0.95, 0.8, 0.62, 0.42, -0.35, -0.75, 0.22, 0.3, 0.62, 0.9, 1.1]);
const EL = K(kt, [0.3, 0.32, 0.3, 0.36, 0.34, 0.26, 0.38, 0.3, 0.24, 0.22, 0.22]);
const DI = K(kt, [3.6, 3.4, 2.35, 2.2, 2.0, 1.6, 1.3, 1.6, 1.9, 1.75, 1.75]);
const AY = K(kt, [0.32, 0.3, 0.12, 0.16, 0.2, 0.18, 0.27, 0.22, 0.13, 0.13, 0.13]);
const AZZ = K(kt, [0, 0, 0, 0, 0, 0, 0.06, 0.0, 0, 0, 0]);
export const cam = (t: number): Cam => {
  const az = AZ(t) + 0.012 * t, el = EL(t), d = DI(t), alvo = V(0, Y0 + AY(t), AZZ(t));
  return {pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d)), alvo, fov: 28};
};
const poe = (k: THREE.PerspectiveCamera, c: Cam) => {k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, cam(t)); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {
  const k = new THREE.PerspectiveCamera(30, w / h, 0.05, 60); poe(k, cam(t));
  const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

const Cena: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree();
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0);
  // começa quase no escuro; a luz abre conforme o motor fica pronto; na revelação acende tudo
  scene.environmentIntensity = interpolate(t, [0, 1.2, T.cta, T.cta + 0.6, T.parabens, T.parabens + 0.5], [0.08, 0.55, 0.65, 0.3, 0.3, 0.85], lim);
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  const e = estado(t), destaque = interpolate(t, [T.bloco - 0.1, T.bloco + 0.4, T.bloco + 2.2], [0, 1, 0.35], lim);
  return (
    <>
      <group position={[0, Y0 + flutua(t), 0]}><EA888 e={e} /></group>
      <spotLight position={[0.6, 2.4, 1.3]} intensity={14} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[-1.4, 0.6, -0.9]} intensity={3} color="#a8ccff" distance={4} />
      <pointLight position={[1.3, 0.3, -1.2]} intensity={2.2} color="#dfeaff" distance={4} />
      <pointLight position={[0.2, DECK + 0.4, 0.8]} intensity={4 * destaque} color="#ffffff" distance={1.6} />
    </>
  );
};

// ───────── legenda: 2–3 palavras, quebra na pontuação ─────────
const BLOCOS = (() => {
  const ws = align.words, out: {a: number; b: number}[] = [];
  let a = 0;
  for (let i = 0; i < ws.length; i++) {
    const n = i - a + 1, fim = /[,.:…?!]$/.test(ws[i].w) || ws[i + 1]?.line !== ws[i].line;
    if (fim || n >= 3) {out.push({a, b: i + 1}); a = i + 1;}
  }
  return out;
})();
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words, k = BLOCOS.findIndex((x, i) => t >= ws[x.a].start - 0.03 && (i === BLOCOS.length - 1 || t < ws[BLOCOS[i + 1].a].start - 0.03));
  if (k < 0 || t > ws[ws.length - 1].end + 0.3) return null;
  const {a, b} = BLOCOS[k];
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - ws[a].start + 0.03, [0, 0.1], [0, 1], lim)}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b).map((x) => x.w).join(' ')}</div>
    </div>
  );
};

// ───────── indicações: linha fina saindo de um ponto do motor + texto pequeno ─────────
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const ROTULOS: Rot[] = [
  {em: T.quatro, ate: T.vira - 0.3, p: V(XS[3], DECK, 0), texto: '4 CILINDROS EM LINHA', dx: 120, dy: -230},
  {em: T.valv, ate: T.coman + 1.6, p: V(XS[0] - 0.017, DECK + 0.05, 0.017), texto: '16 VÁLVULAS', dx: -110, dy: -260},
  {em: T.coman, ate: T.corrente + 0.9, p: V(0, TOPO_CAB - 0.02, 0.055), texto: 'DUPLO COMANDO', dx: 140, dy: -200},
  {em: T.coletor, ate: T.agua - 0.2, p: V(0, DECK + 0.055, 0.095), texto: 'COLETOR DENTRO DO CABEÇOTE', dx: -40, dy: -330},
  {em: T.agua, ate: T.inj - 0.2, p: V(XS[2], DECK + 0.093, 0.09), texto: 'ÁGUA EM VOLTA', dx: 60, dy: -290},
  {em: T.inj + 0.15, ate: T.turbo - 0.4, p: V(XS[1], DECK + 0.02, -0.13), texto: 'INJEÇÃO DIRETA', dx: -60, dy: -280},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const {width, height} = useVideoConfig();
  const a = interpolate(t, [r.em, r.em + 0.45], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.3], [1, 0], lim);
  if (a <= 0) return null;
  const [x, y] = naTela(r.p.clone().add(V(0, Y0, 0)), t, width, height), x2 = x + r.dx, y2 = y + r.dy, k = Math.min(1, a * 1.4);
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={width} height={height}>
        <path d={`M${x} ${y} L${x + (x2 - x) * k} ${y + (y2 - y) * k}`} stroke={AZUL} strokeWidth={2.5} fill="none" />
        <circle cx={x} cy={y} r={7} fill={AZUL} />
      </svg>
      <div style={{position: 'absolute', left: x2, top: y2 - 54, transform: `translateX(${r.dx < 0 ? '-80%' : '-20%'})`, whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: F, fontWeight: 500, fontSize: 36, letterSpacing: 3, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};
const Numero: React.FC<{t: number}> = ({t}) => {
  const a = interpolate(t, [T.litros, T.litros + 0.35], [0, 1], lim) * interpolate(t, [T.cta - 0.3, T.cta], [1, 0], lim);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', top: '15%', width: '100%', textAlign: 'center', opacity: a, fontFamily: F, color: '#fff'}}>
      <div style={{fontWeight: 700, fontSize: 180, lineHeight: 1}}>2.0</div>
      <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 10, color: '#9AA3B2', marginTop: 10}}>TURBO · 1984 CM³</div>
    </div>
  );
};
const Topo: React.FC<{t: number}> = ({t}) => {
  const qual = interpolate(t, [T.cta, T.cta + 0.3, T.parabens - 0.2, T.parabens], [0, 1, 1, 0], lim);
  const nome = interpolate(t, [T.nome, T.nome + 0.3, T.carros - 0.3, T.carros], [0, 1, 1, 0], lim);
  const fim = interpolate(t, [T.fimVoz + 0.2, T.fimVoz + 0.6], [0, 1], lim);
  return (
    <>
      {qual > 0 && <div style={{position: 'absolute', top: '12%', width: '100%', textAlign: 'center', opacity: qual, fontFamily: F, fontWeight: 700, fontSize: 76, color: '#fff'}}>Qual motor é esse?</div>}
      {nome > 0 && <div style={{position: 'absolute', top: '12%', width: '100%', textAlign: 'center', opacity: nome, fontFamily: F}}>
        <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 10, color: '#9AA3B2'}}>GRUPO VOLKSWAGEN · 2.0 TSI</div>
        <div style={{fontWeight: 700, fontSize: 170, color: '#FF5A36', lineHeight: 1.05}}>EA888</div>
      </div>}
      {fim > 0 && <div style={{position: 'absolute', top: '9%', width: '100%', textAlign: 'center', opacity: fim * 0.85, fontFamily: F, fontWeight: 500, fontSize: 40, color: '#fff'}}>Comenta qual motor você quer ver montado</div>}
    </>
  );
};

export const EA888Video: React.FC<{de?: number; som?: boolean}> = ({de = 0, som = true}) => {
  const t = de + useCurrentFrame() / FPS, {width, height} = useVideoConfig();
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} />
        <EffectComposer multisampling={8}><Bloom intensity={0.6} luminanceThreshold={0.8} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>
      {ROTULOS.map((r) => <Rotulo key={r.texto} r={r} t={t} />)}
      <Numero t={t} /><Topo t={t} />
      <Legenda t={t} />
      <AbsoluteFill style={{background: '#050608', opacity: interpolate(t, [0, 0.25], [1, 0], lim)}} />
      {som && <Audio src={staticFile('ea888/mix.wav')} startFrom={Math.round(de * FPS)} />}
    </AbsoluteFill>
  );
};
