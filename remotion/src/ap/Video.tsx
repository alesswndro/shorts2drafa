// "O Brasil se recusa a largar ele": motor AP, formato adivinha o motor. Tempos de public/ap/align.json (narração 1,15×).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/ap/align.json';
import {Estudio} from '../rx7/Teste';
import {abre, Carro} from '../ea888/carros';
import {CARROS_AP, MotorNoCarroAP, useCarrosAP} from './carros';
import {AZUL, CORREIA_X, DECK, EIXO_COM, EstadoAP, MotorAP, PADRAO, XS} from './motor';

const FPS = 30, F = 'SF Pro RX7';
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const suave = Easing.bezier(0.6, 0, 0.2, 1);
export const AP_DURATION = Math.round(53.7 * FPS); // = DUR de tools/som_ap.mjs
export const T = {
  bloco: 6.75, quatro: 7.79, oito: 9.39, comando: 10.64, correia: 11.83, nada: 13.43, esperto: 14.6, turbo: 17.2, preparado: 19.83, mil: 21.36,
  foi: 22.19, injecao: 24.3, ford: 26.02, flores: 27.2, prazo: 29.08, morre: 31.45, cta: 32.63, ap: 36.35, motorDo: 37.84, agora: 43.26, fimVoz: 45.1, ronco: 45.1,
};
// carros: cada um entra 0,2 s antes do nome falado. −1 = motor no estúdio
const TROCA: [number, number][] = [[25.82, 0], [27.15, -1], [38.06, 1], [38.76, -1], [40.57, 2]];
const qual = (t: number) => {let q = -1; TROCA.forEach(([a, i]) => {if (t >= a) q = i;}); return q;};
const rampa = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], lim);
const suaveK = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, {...lim, easing: Easing.inOut(Easing.quad)});

// giro em câmera lenta (voltas/s): anda na explicação, sobe na hora dos mil cavalos, morre com a correia, pega no "AP" e acompanha as aceleradas do áudio
const RPS: [number, number][] = [[0, 0.75], [19, 0.75], [21.2, 2.4], [22, 2.4], [22.6, 0.75], [T.morre, 0.75], [32.05, 0.12], [32.4, 0], [T.ap - 0.95, 0], [T.ap - 0.8, 0.45], [T.ap, 0.5], [T.ap + 0.15, 1.7], [38, 1], [T.ronco, 1],
  [45.7, 3.2], [46.6, 4.8], [48.4, 6], [49.9, 6], [50.2, 4], [50.9, 3.8], [51.2, 2.2], [51.5, 4.4], [52.2, 4.4], [52.6, 1.3], [54, 1.1]];
const voltas = (t: number) => {let v = 0; for (let i = 1; i < RPS.length && t > RPS[i - 1][0]; i++) {const [a, x] = RPS[i - 1], [b, y] = RPS[i], f = Math.min(t, b), z = x + ((y - x) * (f - a)) / (b - a); v += ((x + z) / 2) * (f - a);} return v;};
const forca = (t: number) => (t < T.ronco ? 0 : interpolate(t, RPS.map((r) => r[0]), RPS.map((r) => r[1] / 6), lim));

const estado = (t: number): EstadoAP => ({
  ang: 2 * Math.PI * voltas(t),
  turbo: t < 20 ? rampa(t, T.turbo, 0.75) : 1 - rampa(t, 22.25, 0.8),
  giroTurbo: 2 * Math.PI * 5 * voltas(t),
  inj: rampa(t, T.injecao - 0.1, 0.55),
  spray: interpolate(t, [24.75, 25.05, 27, 27.1], [0, 1, 1, 0], lim),
  quente: interpolate(t, [18, 19.6, 21.3, 22.2, 22.9], [0, 0.35, 1, 1, 0], lim),
  gasta: interpolate(t, [27.1, 27.2, 36, 36.1], [0, 1, 1, 0], lim),
  blocoVidro: interpolate(t, [T.bloco - 0.1, T.bloco + 0.7, 11.2, 11.9], [0, 1, 1, 0], lim),
  cabVidro: interpolate(t, [T.oito - 0.7, T.oito - 0.1, 11.6, 12.3], [0, 1, 1, 0], lim),
});
// câmera: órbita (az 0 = lado das velas, −π/2 = frente/correia, −π = lado dos coletores)
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});
const kt = [0, 3.0, 5.4, 8.4, 10.2, 11.9, 13.0, 14.6, 17.0, 19.4, 22.2, 24.2, 25.8, 27.15, 28.9, 31.3, 33.2, 36.1, 38.0, 40.5];
const AZ = K(kt, [-1.05, -0.75, -0.35, -0.2, -0.42, -1.05, -1.22, -2.3, -2.6, -2.75, -2.5, -2.75, -2.9, -0.95, -0.6, -0.5, -0.8, -0.95, -0.6, -0.4]);
const EL = K(kt, [0.5, 0.4, 0.3, 0.22, 0.3, 0.2, 0.18, 0.24, 0.2, 0.2, 0.2, 0.6, 0.56, 0.24, 0.14, 0.14, 0.24, 0.24, 0.26, 0.26]);
const DI = K(kt, [1.15, 1.75, 2.3, 2.12, 1.95, 1.9, 1.9, 2.2, 2.1, 2.35, 2.5, 1.75, 1.65, 1.3, 0.78, 0.7, 2.3, 2.45, 2.3, 2.3]);
const AY = K(kt, [0.31, 0.23, 0.13, 0.15, 0.25, 0.2, 0.17, 0.13, 0.12, 0.2, 0.22, 0.27, 0.27, 0.22, 0.22, 0.22, 0.16, 0.18, 0.19, 0.17]);
const AX = K(kt, [-0.08, -0.02, 0, 0, -0.01, -0.12, -0.12, 0, -0.03, -0.06, -0.05, 0, 0, -0.2, CORREIA_X, CORREIA_X, 0, 0, 0, 0]);
const AZZ = K(kt, [0, 0, 0, 0, 0, 0, 0, 0, -0.06, -0.06, -0.06, -0.13, -0.13, 0.04, 0.075, 0.075, 0, 0, 0, 0]);
const cam = (t: number) => {
  const q = qual(t); let az: number, el: number, d: number, alvo: THREE.Vector3;
  if (q >= 0) { // carro: mira no motor; no ronco a câmera chega perto do cofre e treme junto
    const u = q === 0 ? t - 25.82 : t - 38.06, m = CARROS_AP[q].motor, k = suaveK(t, [T.agora, 47.5], [0, 1]);
    az = q === 2 ? interpolate(t, [40.57, 53.7], [0.5, -0.36]) : 0.62 - 0.12 * u; el = 0.21; d = q === 2 ? 13 - 3.4 * k : 14.5; alvo = V(0, 0.42 + 0.12 * k, m[2] - 1.25 + 0.75 * k);
    const f = forca(t) * 0.008; alvo.add(V(f * Math.sin(t * 97), f * Math.sin(t * 131), 0));
  } else {az = AZ(t) + 0.012 * Math.sin(t * 0.9); el = EL(t); d = DI(t); alvo = V(AX(t), AY(t), AZZ(t));}
  return {alvo, pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d))};
};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = 28; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {const k = new THREE.PerspectiveCamera(28, w / h, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];};

const CenaCarro: React.FC<{t: number; q: number; c: Carro}> = ({t, q, c}) => {
  const {scene} = useThree(), [x, y, z] = c.d.motor;
  abre(c, 1, [1.2, 1.5, 0.85][q]);
  scene.environmentRotation.set(0, 0.9, 0); scene.environmentIntensity = 0.7;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  return (
    <group key={c.d.arq}>
      <primitive object={c.vidro} dispose={null} />
      <MotorNoCarroAP d={c.d}><MotorAP e={PADRAO(estado(t).ang, {quente: 0.9 * forca(t)})} /></MotorNoCarroAP>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
      <pointLight position={[x + 0.6, y + 0.95, z + 0.6]} intensity={11} color="#ffe6c8" distance={2.6} /><pointLight position={[x - 0.6, y + 0.6, z + 0.9]} intensity={7} color="#dfeaff" distance={2.6} />
    </group>
  );
};
const CenaMotor: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree(), c = cam(t).pos.clone().setY(0).normalize();
  // abre quase no escuro (a luz corre pela tampa), apaga quando o motor morre, acende tudo no "AP"
  const luz = interpolate(t, [0, 0.6, 3.4, 5.4, T.morre, 32.5, T.ap - 0.05, T.ap + 0.3], [0.3, 0.4, 0.5, 1, 1, 0.3, 0.3, 1.3], lim);
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.7 * luz;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  const corre = interpolate(t, [0.1, 4.6], [-0.6, 0.6], lim), perto = interpolate(t, [27.2, 28.9, T.morre, 32.6], [0, 1, 1, 0], lim);
  return (
    <>
      <MotorAP e={estado(t)} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15 * luz * (1 - 0.6 * perto)} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.6 * luz} color="#dfeaff" distance={4} />
      <pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4 * Math.max(luz, 0.45)} color="#a8ccff" distance={4} />
      <pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3 * luz} color="#cfe0ff" distance={4} />
      <pointLight position={[corre, 0.62, 0.22]} intensity={1.5 * interpolate(t, [-0.4, 0, 4.4, 5.2], [0, 1, 1, 0], lim)} color="#fff1e0" distance={1.1} />
      <pointLight position={[CORREIA_X - 0.25, 0.4, 0.42]} intensity={0.55 * perto} color="#fff1e0" distance={1.3} />
    </>
  );
};
const Cena: React.FC<{t: number; carros: Carro[]}> = ({t, carros}) => {const q = qual(t); return q >= 0 ? <CenaCarro t={t} q={q} c={carros[q]} /> : <CenaMotor t={t} />;};

const BLOCOS = (() => {
  const ws = align.words, out: {a: number; b: number}[] = []; let a = 0;
  for (let i = 0; i < ws.length; i++) if (/[,.:…?!]$/.test(ws[i].w) || ws[i + 1]?.line !== ws[i].line || i - a + 1 >= 3) {out.push({a, b: i + 1}); a = i + 1;}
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
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const ROTULOS: Rot[] = [
  {em: 6.95, ate: 7.5, p: V(XS[1], 0.12, 0.08), texto: 'BLOCO DE FERRO', dx: -60, dy: -620},
  {em: T.quatro, ate: T.oito - 0.8, p: V(XS[2], DECK - 0.01, 0.03), texto: '4 CILINDROS EM LINHA', dx: 90, dy: -400},
  {em: T.oito, ate: T.comando - 0.35, p: V(XS[1] + 0.02, DECK + 0.055, 0.01), texto: '8 VÁLVULAS', dx: 60, dy: -430},
  {em: T.comando, ate: T.correia - 0.35, p: V(0.05, EIXO_COM, 0.01), texto: '1 COMANDO', dx: 110, dy: -330},
  {em: T.correia, ate: T.nada - 0.2, p: V(CORREIA_X, 0.25, 0.081), texto: 'CORREIA DENTADA', dx: 170, dy: -480},
  {em: 25.0, ate: 25.6, p: V(XS[1] + 0.02, DECK + 0.09, -0.11), texto: '1989 · INJEÇÃO ELETRÔNICA', dx: 60, dy: -480},
  {em: 29.1, ate: 31.2, p: V(CORREIA_X, 0.25, 0.084), texto: 'CORREIA GASTA', dx: 170, dy: -470},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const {width, height} = useVideoConfig();
  const a = interpolate(t, [r.em, r.em + 0.4], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.3], [1, 0], lim);
  if (a <= 0) return null;
  const [x, y] = naTela(r.p, t, width, height), y2 = y + r.dy, k = Math.min(1, a * 1.4), larg = r.texto.length * 27, x2 = Math.min(width - 64 - larg / 2, Math.max(64 + larg / 2, x + r.dx));
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={width} height={height}><path d={`M${x} ${y} L${x + (x2 - x) * k} ${y + (y2 - y) * k}`} stroke={AZUL} strokeWidth={2.5} fill="none" /><circle cx={x} cy={y} r={7} fill={AZUL} /></svg>
      <div style={{position: 'absolute', left: x2, top: y2 - 54, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: F, fontWeight: 500, fontSize: 36, letterSpacing: 3, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};

// contador 120 → 1.000+ cv, com o turbo empurrando
const Potencia: React.FC<{t: number}> = ({t}) => {
  const a = interpolate(t, [T.preparado - 0.1, T.preparado + 0.15, 22.0, 22.25], [0, 1, 1, 0], lim); if (a <= 0) return null;
  const k = interpolate(t, [19.95, T.mil], [0, 1], {...lim, easing: suave}), n = Math.round(120 + 880 * k), mais = interpolate(t, [T.mil, T.mil + 0.15], [0, 1], lim), R = 330, c = Math.PI * R;
  return (
    <div style={{position: 'absolute', top: '9%', width: '100%', height: 420, opacity: a, fontFamily: F, textAlign: 'center'}}>
      <svg width={1080} height={420} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${540 - R} 380 A${R} ${R} 0 0 1 ${540 + R} 380`} fill="none" stroke="#2a2f37" strokeWidth={6} />
        <path d={`M${540 - R} 380 A${R} ${R} 0 0 1 ${540 + R} 380`} fill="none" stroke="#FF5A36" strokeWidth={6} strokeDasharray={`${c * (n / 1080)} ${c}`} />
      </svg>
      <div style={{position: 'absolute', top: 120, width: '100%', fontWeight: 500, fontSize: 32, letterSpacing: 9, color: '#9AA3B2'}}>PREPARADO</div>
      <div style={{position: 'absolute', top: 180, width: '100%', fontWeight: 700, fontSize: 170, lineHeight: 1, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{n >= 1000 ? '1.000' : n}<span style={{position: 'absolute', color: '#FF5A36', opacity: mais, fontSize: 110, marginLeft: 2}}>+</span></div>
      <div style={{position: 'absolute', top: 362, width: '100%', fontWeight: 500, fontSize: 38, letterSpacing: 12, color: '#9AA3B2'}}>CV</div>
    </div>
  );
};
// nome do carro embaixo (ali a legenda sai: o nome é a legenda)
const NOMES: [number, number, string][] = [[25.82, 27.15, 'Ford Escort XR3'], [38.06, 38.76, 'Volkswagen Voyage'], [38.76, 39.52, 'Volkswagen Parati'], [39.52, 40.5, 'Volkswagen Santana'], [40.57, 41.3, 'Volkswagen Gol']];
const nomeEm = (t: number) => NOMES.find(([a, b]) => t >= a && t < b);
const Nome: React.FC<{t: number}> = ({t}) => {const n = nomeEm(t); return n ? <div style={{position: 'absolute', top: '69%', width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 500, fontSize: 42, letterSpacing: 9, color: '#dfe4ec'}}><span style={qual(t) < 0 ? {background: 'rgba(0,0,0,0.6)', borderRadius: 18, padding: '12px 26px'} : {}}>{n[2].toUpperCase()}</span></div> : null;};
const Topo: React.FC<{t: number}> = ({t}) => {
  const q = interpolate(t, [T.cta, T.cta + 0.3, T.ap - 0.35, T.ap - 0.1], [0, 1, 1, 0], lim), nome = interpolate(t, [T.ap, T.ap + 0.25, 37.75, 38], [0, 1, 1, 0], lim), fim = interpolate(t, [T.fimVoz + 0.2, T.fimVoz + 0.6], [0, 1], lim);
  return (
    <>
      {q > 0 && <div style={{position: 'absolute', top: '12%', width: '100%', textAlign: 'center', opacity: q, fontFamily: F, fontWeight: 700, fontSize: 76, color: '#fff'}}>Qual motor é esse?</div>}
      {nome > 0 && <div style={{position: 'absolute', top: '9%', width: '100%', textAlign: 'center', opacity: nome, fontFamily: F}}>
        <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 10, color: '#9AA3B2'}}>VOLKSWAGEN</div>
        <div style={{fontWeight: 700, fontSize: 250, color: '#FF5A36', lineHeight: 1.02}}>AP</div>
        <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 10, color: '#9AA3B2'}}>ALTA PERFORMANCE</div>
      </div>}
      {fim > 0 && <div style={{position: 'absolute', top: '9%', width: '100%', textAlign: 'center', opacity: fim * 0.85, fontFamily: F, fontWeight: 500, fontSize: 40, color: '#fff'}}>Comenta qual motor você quer ver</div>}
    </>
  );
};

export const APVideo: React.FC<{de?: number; som?: boolean}> = ({de = 0, som = true}) => {
  const t = de + useCurrentFrame() / FPS, {width, height} = useVideoConfig();
  const carros = useCarrosAP();
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carros && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} carros={carros} />
        <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      {ROTULOS.map((r) => <Rotulo key={r.texto} r={r} t={t} />)}
      <Potencia t={t} /><Topo t={t} /><Nome t={t} />
      {!nomeEm(t) && <Legenda t={t} />}
      <AbsoluteFill style={{background: '#050608', opacity: interpolate(t, [0, 0.1], [0.5, 0], lim)}} />
      {som && <Audio src={staticFile('ap/mix.wav')} startFrom={Math.round(de * FPS)} />}
    </AbsoluteFill>
  );
};
