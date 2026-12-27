// Teste de 5 s do 911: escuro, detalhes da traseira com a luz varrendo; em "atrás do eixo traseiro" a traseira vira vidro e o boxer aparece.
// O carro inteiro nunca aparece (formato "adivinha o carro").
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/p911/align.json';
import {Estudio} from '../rx7/Teste';
import {Boxer, EixoTraseiro} from './boxer';
import {Carro, EIXO, PM, useCarro911} from './carro';

const FPS = 30;
export const P911_TESTE_DURATION = 160; // até o fim de "E foi isso"
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const F = 'SF Pro RX7';
const suave = Easing.bezier(0.6, 0, 0.2, 1);

const C = {grade: 1.36, raiox: 2.62}; // cortes: "motor no lugar errado" / "atrás do eixo traseiro"

// ───────── câmera ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number};
export const cam = (t: number): Cam => {
  if (t < C.grade) {const k = t / C.grade; return {pos: V(3.35, 0.5 + 0.03 * k, -2.75 + 0.22 * k), alvo: V(0.85, 0.44, -1.3 + 0.04 * k), fov: 25};}
  if (t < C.raiox) {const k = (t - C.grade) / (C.raiox - C.grade); return {pos: V(-0.95 + 0.22 * k, 1.62 - 0.03 * k, -3.15 + 0.1 * k), alvo: V(-0.04 + 0.05 * k, 0.93, -1.6), fov: 25};}
  const u = t - C.raiox, b = interpolate(u, [0, 2.0], [0, 1], {...lim, easing: suave}), c = u / 2.7;
  const az = 0.62 + 0.2 * b + 0.05 * c, el = 0.42 + 0.16 * b, d = 5.0 + 0.65 * b - 0.2 * c;
  const alvo = V(0.12, 0.5, -1.6).lerp(V(0.02, 0.27, -1.38), b);
  return {pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, -Math.cos(az) * Math.cos(el) * d)), alvo, fov: 26};
};
const poe = (k: THREE.PerspectiveCamera, c: Cam) => {k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, cam(t)); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {
  const k = new THREE.PerspectiveCamera(30, w / h, 0.05, 60); poe(k, cam(t));
  const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

const Cena: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const {scene} = useThree();
  const rx = t >= C.raiox, u = t - C.raiox;
  // luz varrendo: o estúdio inteiro gira em volta do carro e os reflexos correm pela lataria
  if (t < C.grade) {const k = t / C.grade; scene.environmentRotation.set(0, -1.1 + 1.5 * k, 0); scene.environmentIntensity = interpolate(k, [0, 0.35, 1], [0.06, 0.45, 0.7]);}
  else if (!rx) {const k = (t - C.grade) / (C.raiox - C.grade); scene.environmentRotation.set(0.75 - 1.1 * k, 0.3, 0); scene.environmentIntensity = 0.55;}
  else {scene.environmentRotation.set(0, 0.2 + 0.12 * u, 0); scene.environmentIntensity = interpolate(u, [0, 0.5, 1.6], [0.16, 0.3, 0.9], lim);}
  if (scene.fog) {(scene.fog as THREE.Fog).near = 12; (scene.fog as THREE.Fog).far = 26;}
  const w = rx ? interpolate(u, [0.05, 1.3], [-2.4, -0.45], {...lim, easing: Easing.inOut(Easing.quad)}) : -10;
  c.corte.constant = -w; c.u.uW.value = w;
  c.u.uB.value = interpolate(w, [-2.4, -2.3, -0.95, -0.55], [0, 1, 1, 0], lim);
  c.u.uF.value = interpolate(u, [1.0, 2.2], [0.8, 0.34], lim); c.u.uE.value = rx ? 1 : 0;
  c.pinca.color.copy(c.pincaCor).multiplyScalar(rx ? 0.3 : 1);
  const ang = -t * 2 * Math.PI * 0.75; // câmera lenta: 45 rpm
  const dentro = rx && <><group position={PM}><Boxer ang={ang} /></group><group position={EIXO}><EixoTraseiro giro={0} /></group></>;
  const l = rx ? interpolate(u, [0.4, 1.7], [0, 1], lim) : 0;
  return (
    <>
      <primitive object={c.solido} />{rx && <primitive object={c.vidro} />}{dentro}
      {!rx && <><pointLight position={[2.1, 1.3, -2.6]} intensity={2.2} color="#dfeaff" distance={5} /><spotLight position={[2.9, 0.5, -2.3 + t * 0.9]} intensity={9} angle={0.35} penumbra={1} color="#fff1e0" distance={6} target-position={[0.8, 0.35, -1.2]} /></>}
      <group scale={[1, -1, 1]}><primitive object={c.solidoR} />{rx && <primitive object={c.vidroR} />}{dentro}</group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} position={[0, 0.001, 0]}><planeGeometry args={[60, 60]} /><meshLambertMaterial color="#07080a" transparent opacity={rx ? 0.982 : 0.955} /></mesh>
      {rx && <>
        <pointLight position={[0.7, 1.15, -2.5]} intensity={3.4 * l} color="#ffe2c0" distance={4} />
        {[1, -1].map((s) => <pointLight key={s} position={[s * 1.5, 0.9, -1.9]} intensity={2.4 * l} color="#dfeaff" distance={2.2} />)}
        <pointLight position={[-0.9, 0.9, -1.9]} intensity={1.6 * l} color="#a8ccff" distance={3} />
      </>}
    </>
  );
};

// ───────── legenda e indicações ─────────
const INI = [0, 3, 6, 9, 11, 13];
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words;
  let i = -1; while (i + 1 < INI.length && t >= ws[INI[i + 1]].start - 0.03) i++;
  if (i < 0) return null;
  const a = INI[i], b = INI[i + 1] ?? 16;
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - ws[a].start + 0.03, [0, 0.12], [0, 1], lim)}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b).map((x) => x.w).join(' ')}</div>
    </div>
  );
};
const AZUL = '#7FB2FF';
const LinhaEixo: React.FC<{t: number}> = ({t}) => {
  const {width, height} = useVideoConfig();
  const a = interpolate(t, [3.46, 4.0], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}); // junto de "eixo"
  if (a <= 0) return null;
  const P = (x: number) => naTela(V(x, EIXO.y, EIXO.z), t, width, height);
  const [x0, y0] = P(-1.12 * a), [x1, y1] = P(1.12 * a), [lx, ly] = P(-1.12), o = interpolate(a, [0.6, 1], [0, 1], lim);
  return (
    <AbsoluteFill>
      <svg width={width} height={height}>
        <path d={`M${x0} ${y0} L${x1} ${y1}`} stroke={AZUL} strokeWidth={3} strokeDasharray="22 9 4 9" />
        <path d={`M${lx} ${ly} L${lx} ${ly - 150 * o}`} stroke={AZUL} strokeWidth={2.5} /><circle cx={lx} cy={ly} r={7 * a} fill={AZUL} />
      </svg>
      <div style={{position: 'absolute', left: lx + 60, top: ly - 208, transform: 'translateX(-100%)', whiteSpace: 'nowrap', opacity: o, fontFamily: F, fontWeight: 500, fontSize: 38, letterSpacing: 3, color: '#fff'}}>EIXO TRASEIRO</div>
    </AbsoluteFill>
  );
};

export const P911Teste: React.FC<{som?: boolean}> = ({som = true}) => {
  const t = useCurrentFrame() / FPS, {width, height} = useVideoConfig(), carro = useCarro911();
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carro && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} c={carro} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      <LinhaEixo t={t} />
      <Legenda t={t} />
      <AbsoluteFill style={{background: '#050608', opacity: interpolate(t, [0, 0.2], [0.85, 0], lim)}} />
      {som && <Audio src={staticFile('p911/mix-teste.wav')} />}
    </AbsoluteFill>
  );
};
