// "O Brasil se recusa a largar ele": motor AP, formato adivinha o motor. Tempos de public/ap/align.json (narração 1,15×).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/ap/align.json';
import {Estudio} from '../rx7/Teste';
import {AZUL, CORREIA_X, DECK, EIXO_COM, EstadoAP, MotorAP, XS} from './motor';

const FPS = 30, F = 'SF Pro RX7';
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const suave = Easing.bezier(0.6, 0, 0.2, 1);
export const T = {bloco: 6.75, quatro: 7.79, oito: 9.39, comando: 10.64, correia: 11.83, nada: 13.43, esperto: 14.6};

const estado = (t: number): EstadoAP => ({
  ang: t * 2 * Math.PI * 0.75, turbo: 0, inj: 1, quente: 0, gasta: 0,
  blocoVidro: interpolate(t, [T.bloco - 0.1, T.bloco + 0.7, 11.2, 11.9], [0, 1, 1, 0], lim),
  cabVidro: interpolate(t, [T.oito - 0.7, T.oito - 0.1, 11.6, 12.3], [0, 1, 1, 0], lim),
});
// câmera: órbita (az 0 = lado das velas, −π/2 = frente/correia, −π = lado dos coletores)
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});
const kt = [5.4, 8.4, 10.2, 11.9, 13.0, 14.6];
const AZ = K(kt, [-0.35, -0.2, -0.42, -1.05, -1.22, -2.3]), EL = K(kt, [0.3, 0.22, 0.3, 0.2, 0.18, 0.24]), DI = K(kt, [2.3, 2.12, 1.95, 1.9, 1.9, 2.2]);
const AY = K(kt, [0.13, 0.15, 0.25, 0.2, 0.17, 0.13]), AX = K(kt, [0, 0, -0.01, -0.12, -0.12, 0]);
const cam = (t: number) => {
  const az = AZ(t) - 0.015 * (t - 5.4), el = EL(t), d = DI(t), alvo = V(AX(t), AY(t), 0);
  return {alvo, pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d))};
};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = 28; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {const k = new THREE.PerspectiveCamera(28, w / h, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];};

const Cena: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree(), c = cam(t).pos.clone().setY(0).normalize();
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.7;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  return (
    <>
      <MotorAP e={estado(t)} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.6} color="#dfeaff" distance={4} />
      <pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4} color="#a8ccff" distance={4} />
      <pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3} color="#cfe0ff" distance={4} />
    </>
  );
};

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
  {em: T.quatro, ate: T.oito - 0.8, p: V(XS[2], DECK - 0.01, 0.03), texto: '4 CILINDROS EM LINHA', dx: 90, dy: -400},
  {em: T.oito, ate: T.comando - 0.35, p: V(XS[1] + 0.02, DECK + 0.055, 0.01), texto: '8 VÁLVULAS', dx: 60, dy: -430},
  {em: T.comando, ate: T.correia - 0.35, p: V(0.05, EIXO_COM, 0.01), texto: '1 COMANDO', dx: 110, dy: -330},
  {em: T.correia, ate: T.nada - 0.2, p: V(CORREIA_X, 0.25, 0.081), texto: 'CORREIA DENTADA', dx: 170, dy: -480},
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

export const APVideo: React.FC<{de?: number; som?: boolean}> = ({de = 0, som = true}) => {
  const t = de + useCurrentFrame() / FPS, {width, height} = useVideoConfig();
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} />
        <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>
      {ROTULOS.map((r) => <Rotulo key={r.texto} r={r} t={t} />)}
      <Legenda t={t} />
      {/* som provisório do teste: voz + marcha lenta baixinha; o vídeo final usa o mix do tools/som_ap.mjs */}
      {som && <><Audio src={staticFile('ap/voz.mp3')} startFrom={Math.round(de * FPS)} /><Audio src={staticFile('ap/sons/ap-marcha-lenta-2.wav')} volume={0.035} /></>}
    </AbsoluteFill>
  );
};
