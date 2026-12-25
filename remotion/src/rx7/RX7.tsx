// RX-7: o motor sem pistão. Vídeo inteiro (nicho carros, vídeo 1). Tempos = segundos da narração real.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/rx7/align.json';
import {cam as camTeste, Carro, Estudio, Farois, PM, Posto, S, T0, useCarro} from './Teste';
import {E, faseDe, FASES, Motor, posLado, R, W, Z_ROTOR} from './motor';

const FPS = 30;
export const RX7_DURATION = Math.round(47.4 * FPS); // a narração acaba em 46,2; o ronco grita sozinho até o corte
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sobe = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {...lim, easing: Easing.out(Easing.cubic)});
const vai = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...lim, easing: Easing.inOut(Easing.cubic)});
const F = 'SF Pro RX7';

// cortes
export const C = {farol: 2.52, capo: 4.12, raiox: T0, corte: 12.76, fases: 17.2, dois: 23.0, apice: 30.27, mala: 39.0, fim: 43.95};

// ───────── giro: φ é a posição do lado 0 do rotor; o eixo gira 3x mais rápido ─────────
const phi = (t: number) => {
  if (t < 17.2) return 90 - 96 * (t - 17.2);
  if (t < 20.5) return interpolate(t, [17.2, 18.16, 18.84, 19.84, 20.5], [90, 0, -90, -180, -270]); // cada fase na sua palavra
  if (t < 23) return -270 - 148 * (t - 20.5);
  return -640 - 96 * (t - 23);
};
const suaviza = (f: (t: number) => number, t: number) => {let s = 0; for (let i = -4; i <= 4; i++) s += f(t + i * 0.035); return s / 9;};
const angDe = (t: number) => 3 * (suaviza(phi, t) - 60) * Math.PI / 180;
// no close da vedação o rotor quase para
const angApice = (t: number) => 3 * (8 - 5.5 * (t - C.apice)) * Math.PI / 180;
const pontaApice = (t: number, dr = 0) => { // ponta 0, já com a carcaça na vertical (x,y) → (−y,x)
  const g = angApice(t), a = g / 3, x = E * Math.cos(g) + (R + dr) * Math.cos(a), y = E * Math.sin(g) + (R + dr) * Math.sin(a);
  return V(PM[0] - y, PM[1] + x, PM[2] + Z_ROTOR[0] + W / 2);
};
// instantes das três explosões contadas em "uma volta do rotor, três explosões"
const EXPL = [20.905, 21.716, 22.527];

// ───────── câmera de cada plano ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number};
const cam = (t: number): Cam => {
  if (t < C.farol) {const k = t / C.farol; return {pos: V(0.15 + 0.75 * k, 0.8 - 0.05 * k, 9.4 - 1.5 * k), alvo: V(0, 0.35, 0.6), fov: 30};}
  if (t < C.capo) {const k = (t - C.farol) / (C.capo - C.farol); return {pos: V(1.75 - 0.28 * k, 0.62, 3.9 - 0.12 * k), alvo: V(0.52, 0.5, 1.75), fov: 30};}
  if (t < C.raiox) {const k = (t - C.capo) / (C.raiox - C.capo); return {pos: V(-1.5 + 0.35 * k, 1.75 - 0.12 * k, 5.6 - 0.9 * k), alvo: V(0, 0.6, 1.0), fov: 30};}
  if (t < C.corte) return camTeste(t - T0);
  if (t < C.fases) {
    const k = (t - C.corte) / (C.fases - C.corte), b = vai(t, C.corte, C.fases), g = 0.5 * (1 - b);
    return {pos: V(PM[0] + Math.sin(g) * 1.75, PM[1] + 0.05 * (1 - b), PM[2] + Math.cos(g) * (1.6 + 0.12 * k)), alvo: V(PM[0], PM[1] - 0.055, PM[2] + 0.05), fov: 30};
  }
  if (t < C.dois) {const k = (t - C.fases) / (C.dois - C.fases); return {pos: V(PM[0], PM[1], PM[2] + 1.72 - 0.06 * k), alvo: V(PM[0], PM[1] - 0.055, PM[2] + 0.05), fov: 30};}
  if (t < C.apice) {
    const b = vai(t, C.dois, C.dois + 2.2), k = (t - C.dois) / (C.apice - C.dois), g = -0.62 * b - 0.22 * k, d = 1.66 + 0.62 * b;
    return {pos: V(PM[0] + Math.sin(g) * d, PM[1] + 0.3 * b, PM[2] + Math.cos(g) * d), alvo: V(PM[0] - 0.075 * b, PM[1] - 0.055 + 0.015 * b, PM[2] + 0.05 - 0.05 * b), fov: 30};
  }
  if (t < C.mala) {
    const k = vai(t, C.apice, C.apice + 3.6), p = pontaApice(t), d = 0.62 - 0.33 * k;
    return {pos: p.clone().add(V(0.1 * d / 0.3, 0.07 * d / 0.3, d)), alvo: p.clone().add(V(0, -0.028 * d / 0.3, -0.02)), fov: 30};
  }
  if (t < C.fim) {const k = vai(t, C.mala + 0.2, C.fim); return {pos: V(1.9 - 1.25 * k, 1.75 + 0.25 * k, -6.6 + 2.75 * k), alvo: V(0, 0.55 + 0.2 * k, -1.2 + 0.45 * k), fov: 30};}
  const k = t - C.fim, g = 0.95 - 0.27 * k, tr = interpolate(t, [45.4, 47.3], [0, 0.012], lim);
  return {pos: V(Math.sin(g) * (13.6 - 1.2 * k) + tr * Math.sin(t * 97), 0.75 + tr * Math.sin(t * 131), Math.cos(g) * (13.6 - 1.2 * k)), alvo: V(0, 0.62, 0), fov: 30};
};
const poe = (k: THREE.PerspectiveCamera, c: Cam) => {k.fov = c.fov; k.near = 0.04; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, cam(t)); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {
  const k = new THREE.PerspectiveCamera(30, w / h, 0.04, 60); poe(k, cam(t));
  const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

// ───────── planos com o carro ─────────
const Piso = () => <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} position={[0, 0.001, 0]}><planeGeometry args={[60, 60]} /><meshLambertMaterial color="#07080a" transparent opacity={0.955} /></mesh>;
const CarroCena: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const u = t - T0, rx = t >= C.raiox && t < C.corte;
  const w = rx ? interpolate(u, [0.75, 2.15], [2.3, -2.4], {...lim, easing: Easing.inOut(Easing.quad)}) : 10;
  c.corte.constant = w; c.u.uW.value = w; c.u.uF.value = rx ? interpolate(u, [2.3, 3.7], [0.9, 0.13], lim) : 1;
  const motor = rx && u > 0.6 && <group position={PM}><Motor ang={angDe(t)} /></group>;
  const farol = rx ? interpolate(w, [1.9, 2.1], [0, 1], lim) : t < 1 ? 0.75 + 0.25 * sobe(t, 0.1, 0.5) : 1;
  return (
    <>
      <Posto obj={c.solido} />{rx && <Posto obj={c.vidro} />}{motor}
      {farol > 0 && <Farois a={farol} />}
      <group scale={[1, -1, 1]}><Posto obj={c.solidoR} />{rx && <Posto obj={c.vidroR} />}{motor}</group>
      <Piso />
      {rx && <>
        <pointLight position={[0.3, 0.8, 1.95]} intensity={interpolate(u, [1.4, 3.2], [0.3, 3.2], lim)} color="#ffe2c0" distance={4} />
        <pointLight position={[-0.7, 0.5, 1.6]} intensity={interpolate(u, [1.8, 3.4], [0, 0.9], lim)} color="#a8ccff" distance={3} />
      </>}
    </>
  );
};

// ───────── motor sozinho no estúdio ─────────
const MotorCena: React.FC<{t: number}> = ({t}) => {
  const fr = Math.exp(-Math.max(0, t - (EXPL.filter((e) => e <= t).pop() ?? -9)) * 6);
  let el: React.ReactNode;
  if (t < C.fases) {
    const a = sobe(t, 13.88, 0.5) * 0.85; // "cada lado do triângulo": acende um lado só
    el = <Motor ang={angDe(t)} atras={0} turbos={0} fundo camaras={[a, 0, 0]} neutra={1} />;
  } else if (t < C.dois) {
    const o = sobe(t, 20.45, 0.4) * 0.85;
    el = <Motor ang={angDe(t)} atras={0} turbos={0} fundo camaras={[0.88, o, o]} neutra={interpolate(t, [17.2, 17.45], [1, 0], lim)} />;
  } else if (t < C.apice) {
    const s = interpolate(t, [C.dois, C.dois + 0.5], [0.85, 0], lim);
    el = <Motor ang={angDe(t)} atras={Math.max(0.001, sobe(t, 23.3, 0.9))} turbos={sobe(t, 26.0, 0.9)} camaras={[s, s, s]} giroTurbo={-(t * 9 + Math.pow(Math.max(0, t - 26), 2) * 7)} />;
  } else el = <Motor ang={angApice(t)} atras={0} turbos={0} fundo gasto={interpolate(t, [34.9, 35.9], [0, 1], lim) * interpolate(t, [37.9, 38.7], [1, 0.45], lim)} />;
  return (
    <>
      <group position={PM}>{el}</group>
      <pointLight position={[0.45, 0.95, 2.0]} intensity={3} color="#ffe6c8" distance={4} />
      <pointLight position={[-0.7, 0.4, 1.9]} intensity={1.6} color="#a8ccff" distance={3} />
      {t >= C.fases && t < C.dois && <pointLight position={[PM[0] + 0.1, PM[1] - 0.06, PM[2] + 0.2]} intensity={fr * 0.5} color="#ff7a30" distance={0.8} />}
      {t >= C.apice && <Apice t={t} />}
    </>
  );
};

// vedação: brilho do atrito, bico e gota de óleo, película na pista
const Apice: React.FC<{t: number}> = ({t}) => {
  const p = pontaApice(t), zc = p.z - 0.018;
  const g = angApice(t) / 3, fora = V(-Math.sin(g), Math.cos(g), 0); // direção da ponta, no mundo
  const bico = p.clone().addScaledVector(fora, 0.021); bico.z = zc;
  const q = interpolate(t, [36.45, 36.95], [0, 1], {...lim, easing: Easing.in(Easing.quad)}), some = interpolate(t, [36.95, 37.15], [1, 0], lim);
  const cresce = interpolate(t, [36.0, 36.45], [0, 1], lim);
  const gota = bico.clone().addScaledVector(fora, -0.006 - q * 0.0135);
  const filme = interpolate(t, [36.95, 38.4], [0, 1], {...lim, easing: Easing.out(Easing.quad)});
  const pista = useMemo(() => {
    if (filme <= 0) return null;
    const pts = Array.from({length: 24}, (_, i) => {const a = g + (i / 23 - 0.5) * 0.62 * filme; return V(PM[0] - (E * Math.sin(3 * a) + (R - 0.0006) * Math.sin(a)), PM[1] + E * Math.cos(3 * a) + (R - 0.0006) * Math.cos(a), zc);});
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0011 + 0.0005 * filme, 8);
  }, [filme, g, zc]);
  const oleo = <meshPhysicalMaterial color="#e39a17" roughness={0.06} metalness={0.1} clearcoat={1} emissive="#a85e00" emissiveIntensity={0.22} />;
  return (
    <>
      {t > 35.7 && <mesh position={bico.clone().addScaledVector(fora, 0.012 * (1 - sobe(t, 35.7, 0.3)) + 0.004)} rotation={[0, 0, g]}><cylinderGeometry args={[0.0032, 0.0018, 0.02, 20]} /><meshStandardMaterial color="#d6dbe0" metalness={1} roughness={0.25} /></mesh>}
      {cresce > 0 && some > 0 && <mesh position={gota} rotation={[0, 0, g]} scale={[some * cresce, some * cresce * (1 + 0.5 * q), some * cresce]}><sphereGeometry args={[0.0034, 24, 18]} />{oleo}</mesh>}
      {pista && <mesh geometry={pista}>{oleo}</mesh>}
    </>
  );
};

// ───────── porta-malas ─────────
const Garrafa: React.FC = () => {
  const g = useMemo(() => {
    const s = new THREE.Shape(), w = 0.055, h = 0.2, r = 0.012;
    s.moveTo(-w + r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h * 0.78); s.quadraticCurveTo(w, h * 0.9, w * 0.35, h); s.lineTo(-w * 0.35, h); s.quadraticCurveTo(-w, h * 0.9, -w, h * 0.78); s.lineTo(-w, r); s.quadraticCurveTo(-w, 0, -w + r, 0);
    const e = new THREE.ExtrudeGeometry(s, {depth: 0.042, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 5, curveSegments: 16}); e.translate(0, 0.008, -0.021);
    const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d')!;
    x.fillStyle = '#f3efe6'; x.fillRect(0, 0, 512, 640); x.fillStyle = '#c8321f'; x.fillRect(0, 0, 512, 150); x.fillStyle = '#15171a'; x.textAlign = 'center';
    x.font = `700 150px "${F}"`; x.fillText('ÓLEO', 256, 335); x.font = `700 210px "${F}"`; x.fillText('1 L', 256, 560);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    return {e, tx};
  }, []);
  return (
    <group>
      <mesh geometry={g.e}><meshPhysicalMaterial color="#e0a021" roughness={0.3} clearcoat={0.6} emissive="#6b4300" emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 0.222, 0]}><cylinderGeometry args={[0.017, 0.017, 0.028, 32]} /><meshStandardMaterial color="#c8321f" roughness={0.4} /></mesh>
      <mesh position={[0, 0.088, -0.0325]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.092, 0.115]} /><meshStandardMaterial map={g.tx} roughness={0.5} /></mesh>
    </group>
  );
};
const EIXO = V(0, 4.93, 1.25); // dobradiça da tampa, nas unidades do modelo
const Mala: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const m = useMemo(() => {
    const raiz = c.solido.clone(true); raiz.updateMatrixWorld(true);
    const pivo = new THREE.Group(); pivo.position.copy(EIXO); raiz.add(pivo); raiz.updateMatrixWorld(true);
    const tampa: THREE.Object3D[] = [], fora: THREE.Object3D[] = [], chao: THREE.Mesh[] = [];
    const tapete = new THREE.MeshStandardMaterial({color: '#1b1c20', roughness: 0.95, side: THREE.DoubleSide});
    raiz.traverse((o) => {
      const h = o as THREE.Mesh; if (!h.isMesh) return;
      const n = h.name.replace(/[.\s/]/g, '');
      if (/^(Plane005|Plane008|Plane015|Cube_Car|CubeCar)/.test(n)) tampa.push(h);
      else if (/^Cube005/.test(n)) fora.push(h);
      else if (/^Cube003/.test(n)) {h.material = tapete; chao.push(h);}
    });
    tampa.forEach((o) => pivo.attach(o)); fora.forEach((o) => o.removeFromParent());
    raiz.updateMatrixWorld(true);
    const hit = new THREE.Raycaster(V(0, 4.8, -0.35), V(0, -1, 0)).intersectObjects(chao)[0];
    return {raiz, pivo, y: hit ? hit.point.y : 3.9, ok: tampa.length};
  }, [c]);
  if (m.ok !== 4) throw new Error('tampa: peças encontradas = ' + m.ok);
  const a = interpolate(t, [39.25, 41.0], [0, 1], {...lim, easing: Easing.bezier(0.45, 0, 0.15, 1)});
  m.pivo.rotation.x = a * 0.95;
  return (
    <>
      <Posto obj={m.raiz} />
      <group position={[0.02, (m.y - 1.77) * S, (-0.35 - 3.14) * S]} rotation={[0, -0.25, 0]} scale={1.35}><Garrafa /></group>
      <Piso />
      <pointLight position={[0.25, 1.35, -1.75]} intensity={a * 1.7} color="#fff0da" distance={3} />
      <pointLight position={[-1.6, 1.2, -4]} intensity={2.2} color="#bcd4ff" distance={7} />
    </>
  );
};

const Cena: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const {scene} = useThree();
  scene.environmentIntensity = t >= C.mala && t < C.fim ? 0.5 : 1;
  const n = scene.fog as THREE.Fog | null;
  if (n) {const k = t >= C.raiox && t < C.corte ? interpolate(t - T0, [2.4, 3.8], [0, 1], lim) : 0; n.near = 13 - 10.9 * k; n.far = 26 - 21.5 * k;}
  if (t >= C.corte && t < C.mala) return <MotorCena t={t} />;
  if (t >= C.mala && t < C.fim) {c.corte.constant = 10; return <Mala t={t} c={c} />;}
  return <CarroCena t={t} c={c} />;
};

// ───────── legenda (2 a 4 palavras) ─────────
const INI = [0, 3, 6, 7, 10, 12, 15, 19, 22, 26, 29, 31, 33, 36, 40, 44, 46, 49, 50, 51, 52, 54, 58, 60, 63, 65, 68, 70, 73, 74, 78, 82, 84, 87, 89, 91, 92, 95, 97, 99, 102, 104, 108, 111, 115, 117, 119, 121, 122];
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words;
  let i = -1; while (i + 1 < INI.length && t >= ws[INI[i + 1]].start - 0.03) i++;
  if (i < 0 || t > 46.5) return null;
  const a = INI[i], b = INI[i + 1] ?? ws.length;
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - ws[a].start + 0.03, [0, 0.12], [0, 1], lim)}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b).map((x) => x.w).join(' ')}</div>
    </div>
  );
};

// ───────── indicações técnicas ─────────
const Indica: React.FC<{t: number; de: number; ate: number; p: THREE.Vector3; x: number; y: number; txt: string; cor?: string; tam?: number}> = ({t, de, ate, p, x, y, txt, cor = '#fff', tam = 50}) => {
  const {width, height} = useVideoConfig();
  if (t < de || t >= ate) return null;
  const a = sobe(t, de, 0.35), [px, py] = naTela(p, t, width, height), acima = y < py;
  return (
    <AbsoluteFill>
      <svg width={width} height={height}><circle cx={px} cy={py} r={7 * a} fill={cor} /><path d={`M${px} ${py} L${px + (x - px) * a} ${py + (y - py) * a}`} stroke={cor} strokeWidth={2.5} fill="none" /></svg>
      <div style={{position: 'absolute', left: x, top: acima ? y - tam * 1.45 : y + 8, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: interpolate(a, [0.5, 1], [0, 1], lim), fontFamily: F, fontWeight: 700, fontSize: tam, color: '#fff'}}>{txt}</div>
    </AbsoluteFill>
  );
};
const Fases: React.FC<{t: number}> = ({t}) => {
  if (t < C.fases || t >= C.dois) return null;
  const z = PM[2] + Z_ROTOR[0] + W / 2, r = R + 0.004;
  const lugar: [number, number, number, number, number][] = [[-0.62, 0.62, 200, 330, 17.24], [0.62, 0.62, 860, 330, 18.16], [0.62, -0.62, 880, 1190, 18.84], [-0.62, -0.62, 190, 1190, 19.84]];
  const atual = faseDe(posLado(angDe(t), 0)).i;
  return <>{lugar.map(([x, y, X, Y, de], i) => (
    <div key={i} style={{opacity: t < 20.5 && atual !== i ? 0.45 : 1}}><Indica t={t} de={de} ate={C.dois} p={V(PM[0] + x * r * 0.98, PM[1] + y * r * 1.25, z)} x={X} y={Y} txt={FASES[i].nome} cor={FASES[i].cor} tam={48} /></div>
  ))}</>;
};
const Contador: React.FC<{t: number}> = ({t}) => {
  if (t < 20.52 || t >= C.dois) return null;
  const n = EXPL.filter((e) => e <= t).length, a = sobe(t, 20.52, 0.35);
  return (
    <div style={{position: 'absolute', top: 128, width: '100%', textAlign: 'center', opacity: a, fontFamily: F, fontWeight: 700, color: '#fff', fontSize: 54}}>
      1 volta do rotor = <span style={{color: '#ff7a3a', fontVariantNumeric: 'tabular-nums'}}>{n}</span> {n === 1 ? 'explosão' : 'explosões'}
    </div>
  );
};
const Numeros: React.FC<{t: number}> = ({t}) => {
  if (t < C.dois || t >= C.apice) return null;
  const it: [number, string, string][] = [[24.8, '1.3', 'litro'], [26.3, '2', 'turbos'], [28.38, '280', 'cv']];
  return (
    <div style={{position: 'absolute', top: 190, left: 70, right: 70, display: 'flex', justifyContent: 'space-between'}}>
      {it.map(([de, n, l]) => {const a = sobe(t, de, 0.45); return (
        <div key={n} style={{width: 290, opacity: a, transform: `translateY(${(1 - a) * 18}px)`, fontFamily: F, fontWeight: 700, color: '#fff'}}>
          <div style={{height: 2.5, width: 290 * a, background: '#fff', opacity: 0.6, marginBottom: 18}} />
          <div style={{fontSize: 124, lineHeight: 1, letterSpacing: -3}}>{n}</div><div style={{fontSize: 46, opacity: 0.75, marginTop: 6}}>{l}</div>
        </div>);})}
    </div>
  );
};
const giros = (t: number) => interpolate(t, [43.95, 44.95, 45.2, 47.2], [1, 1.1, 2.2, 8.3], lim);
const ContaGiros: React.FC<{t: number}> = ({t}) => {
  if (t < C.fim) return null;
  const v = giros(t), a = sobe(t, C.fim + 0.1, 0.5), A = (k: number) => ((-210 + (k / 9) * 240) * Math.PI) / 180, P = (k: number, r: number) => [Math.cos(A(k)) * r, Math.sin(A(k)) * r];
  const [nx, ny] = P(v, 176), arco = (k0: number, k1: number, r: number) => {const [x0, y0] = P(k0, r), [x1, y1] = P(k1, r); return `M${x0} ${y0} A${r} ${r} 0 ${((k1 - k0) / 9) * 240 > 180 ? 1 : 0} 1 ${x1} ${y1}`;};
  return (
    <svg width={1080} height={620} viewBox="-540 -330 1080 620" style={{position: 'absolute', top: 60, left: 0, opacity: a}}>
      <path d={arco(0, 9, 235)} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={5} fill="none" /><path d={arco(8, 9, 235)} stroke="#ff3b2a" strokeWidth={9} fill="none" />
      <path d={arco(0, Math.max(0.05, v), 235)} stroke={v >= 8 ? '#ff3b2a' : '#fff'} strokeWidth={9} fill="none" />
      {Array.from({length: 19}, (_, i) => {const k = i / 2, [x0, y0] = P(k, i % 2 ? 212 : 202), [x1, y1] = P(k, 225); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={k >= 8 ? '#ff5a48' : '#fff'} strokeWidth={i % 2 ? 2 : 4} />;})}
      {Array.from({length: 10}, (_, k) => {const [x, y] = P(k, 172); return <text key={k} x={x} y={y + 13} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={36} fill={k >= 8 ? '#ff5a48' : '#fff'}>{k}</text>;})}
      <line x1={-nx * 0.14} y1={-ny * 0.14} x2={nx} y2={ny} stroke="#ff7a3a" strokeWidth={8} strokeLinecap="round" /><circle r={17} fill="#e8ebee" />
      <text y={118} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={30} fill="#fff" opacity={0.7}>x1000 rpm</text>
    </svg>
  );
};

export const RX7: React.FC<{som?: boolean}> = ({som = true}) => {
  const t = useCurrentFrame() / FPS, {width, height} = useVideoConfig(), carro = useCarro();
  const [fonte, setFonte] = useState(false);
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    new FontFace(F, `url(${staticFile('rx7/SFProDisplay-Bold.otf')})`, {weight: '700'}).load().then((f) => {document.fonts.add(f); setFonte(true); continueRender(h);});
  }, [h]);
  const ap = pontaApice(Math.max(t, C.apice));
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carro && fonte && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} c={carro} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      <Indica t={t} de={9.92} ate={C.corte} p={V(PM[0] + 0.05, PM[1] + 0.062, PM[2] + Z_ROTOR[0] + W / 2)} x={850} y={480} txt="Rotor" />
      <Fases t={t} /><Contador t={t} /><Numeros t={t} />
      <Indica t={t} de={33.84} ate={36.6} p={ap} x={300} y={290} txt="Vedação de ápice" />
      <Indica t={t} de={36.7} ate={C.mala} p={ap.clone().add(V(0, 0.003, -0.018))} x={300} y={290} txt="Óleo do motor" cor="#f0ae35" />
      <ContaGiros t={t} />
      <Legenda t={t} />
      {som && <Audio src={staticFile('rx7/mix.wav')} />}
    </AbsoluteFill>
  );
};

// ───────── capas ─────────
const CapaCena: React.FC<{c: Carro; h: number}> = ({c, h}) => {
  const {camera, scene} = useThree();
  poe(camera as THREE.PerspectiveCamera, {pos: V(3.1, 1.5, 7.4), alvo: V(0.02, h > 1500 ? 0.62 : 0.72, 0.35), fov: h > 1500 ? 31 : 24.5});
  if (scene.fog) {(scene.fog as THREE.Fog).near = 20; (scene.fog as THREE.Fog).far = 40;}
  c.corte.constant = -0.15; c.u.uW.value = -0.15; c.u.uF.value = 0.55;
  const m = <group position={[PM[0], PM[1] + 0.06, PM[2]]} scale={1.5}><Motor ang={-2.2} /></group>;
  return (
    <>
      <Posto obj={c.solido} /><Posto obj={c.vidro} />{m}
      <group scale={[1, -1, 1]}><Posto obj={c.solidoR} /><Posto obj={c.vidroR} />{m}</group><Piso />
      <pointLight position={[0.9, 1.1, 2.4]} intensity={5} color="#ffe2c0" distance={5} /><pointLight position={[-0.9, 0.6, 2]} intensity={2} color="#a8ccff" distance={4} />
    </>
  );
};
export const CoverRX7: React.FC<{h: number}> = ({h}) => {
  const c = useCarro(), [ok, setOk] = useState(false), [d] = useState(() => delayRender('SF Pro capa'));
  useEffect(() => {new FontFace(F, `url(${staticFile('rx7/SFProDisplay-Bold.otf')})`, {weight: '700'}).load().then((f) => {document.fonts.add(f); setOk(true); continueRender(d);});}, [d]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {c && ok && <ThreeCanvas width={1080} height={h} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15}}>
        <Estudio /><CapaCena c={c} h={h} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.5} /></EffectComposer>
      </ThreeCanvas>}
      <div style={{position: 'absolute', top: h > 1500 ? 330 : 120, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 700, color: '#fff', lineHeight: 0.98, letterSpacing: -4}}>
        <div style={{fontSize: 92, letterSpacing: -1, opacity: 0.85, marginBottom: 14}}>RX-7: motor</div><div style={{fontSize: 176}}>sem pistão</div>
      </div>
    </AbsoluteFill>
  );
};
