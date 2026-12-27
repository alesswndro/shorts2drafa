// Porsche 911 (992): o motor no lugar "errado". Vídeo inteiro (nicho carros, vídeo 2, "adivinha o carro"). Tempos = segundos da narração real.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/p911/align.json';
import {Estudio} from '../rx7/Teste';
import {Boxer, cinematica, CILINDROS, EixoTraseiro} from './boxer';
import {Carro, EIXO, EIXO_D, PM, useCarro911} from './carro';
import {cam as camTeste} from './Teste';

const FPS = 30;
export const P911_DURATION = Math.round(54.4 * FPS); // a fala acaba em 52,2; o ronco sobe sozinho até o corte no pico
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sobe = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {...lim, easing: Easing.out(Easing.cubic)});
const vai = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...lim, easing: Easing.inOut(Easing.cubic)});
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const F = 'SF Pro RX7', AZUL = '#7FB2FF', LARANJA = '#FF5A36';

// cortes
const C = {grade: 1.36, raiox: 2.62, boxer: 6.93, baixo: 14.74, num: 19.77, peso: 25.17, curva: 28.8, viuva: 31.95, capo: 35.99, pista: 38.46, cta: 42.48, revela: 46.46, fim: 50.15};
const em = (t: number, a: number, b: number) => t >= a && t < b;

// ───────── movimento do carro ─────────
const ARRANCA = 27.45; // "ele sai que nem foguete"
const anda = (t: number) => 3.6 * Math.max(0, t - ARRANCA) ** 2;
const RC = 17, VEL = 5.2; // curva: raio e velocidade (câmera lenta)
const tet = (t: number) => (VEL * (t - C.curva)) / RC;
// escorregada da traseira: vai, volta pro outro lado e escapa de vez, como um pêndulo
const beta = (t: number) => t < C.viuva
  ? interpolate(t, [30.0, 30.85, 31.75, 32.3], [0, 0.44, -0.2, 0.1], {...lim, easing: Easing.inOut(Easing.sin)})
  : interpolate(t, [C.viuva, 34.0, 36.2], [0.12, 0.62, 0.98], {...lim, easing: Easing.inOut(Easing.sin)});
const frente = (t: number) => V(RC * (1 - Math.cos(tet(t))), 0, RC * Math.sin(tet(t))); // eixo dianteiro, em cima da linha
const matCarro = (t: number) => {
  const m = new THREE.Matrix4();
  if (em(t, C.peso, C.curva)) {
    const a = vai(t, ARRANCA - 0.05, ARRANCA + 0.3) * 0.022; // traseira agacha na arrancada
    return m.makeTranslation(0, 0, anda(t)).multiply(new THREE.Matrix4().makeTranslation(0, 0, EIXO.z)).multiply(new THREE.Matrix4().makeRotationX(-a)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -EIXO.z));
  }
  if (em(t, C.curva, C.capo)) {const p = frente(t); return m.makeTranslation(p.x, 0, p.z).multiply(new THREE.Matrix4().makeRotationY(tet(t) + beta(t))).multiply(new THREE.Matrix4().makeTranslation(0, 0, -EIXO_D.z));}
  if (em(t, C.revela, C.fim)) return m.makeRotationY(0.34 * (t - C.revela)); // gira no estúdio
  return m;
};
const noCarro = (p: THREE.Vector3, t: number) => p.clone().applyMatrix4(matCarro(t));

// ───────── câmera de cada plano ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number; cima?: THREE.Vector3};
/** órbita: az = 0 olha de trás do carro, π/2 do lado esquerdo, π de frente */
const orb = (alvo: THREE.Vector3, az: number, el: number, d: number, fov = 26): Cam => ({pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, -Math.cos(az) * Math.cos(el) * d)), alvo, fov});
const cam = (t: number): Cam => {
  if (t < C.boxer) return camTeste(t);
  if (t < C.baixo) { // 3/4 → de cima ("três de cada lado") → de trás, baixando ("punhos")
    const a = vai(t, 7.7, 9.2), b = vai(t, 11.9, 13.4), k = (t - C.boxer) / (C.baixo - C.boxer);
    return orb(V(PM.x, PM.y - 0.09 * (1 - a), PM.z - 0.02 - 0.07 * a), mix(mix(0.86, 0.0, a), -0.3, b), mix(mix(0.6, 1.3, a), 0.72, b), mix(mix(3.5, 3.75, a), 3.35, b) - 0.12 * k);
  }
  if (t < C.num) {const k = vai(t, C.baixo, C.num); return orb(V(0, 0.5, -1.4), mix(0.62, 0.2, k), mix(0.3, 0.05, k), mix(7.2, 8.0, k));}
  if (t < C.peso) {const k = vai(t, C.num, C.num + 2.4), c = (t - C.num) / (C.peso - C.num); return orb(V(PM.x, PM.y - 0.06, PM.z - 0.06), mix(-0.75, 0.55, k) + 0.12 * c, mix(0.5, 0.36, k), mix(3.9, 3.75, k));}
  if (t < C.curva) {const k = (t - C.peso) / (C.curva - C.peso); return orb(V(0.1, 0.68, -1.3 + anda(t) * 0.78), 0.98 + 0.1 * k, 0.2, 7.3 + 0.8 * vai(t, ARRANCA, C.curva));}
  if (t < C.viuva) {
    const p = noCarro(V(0, 0, -0.35), t).lerp(frente(t), 0.4), g = tet(t);
    p.add(V(-Math.sin(g), 0, -Math.cos(g)).multiplyScalar(1.15)); return {pos: V(p.x, 16.5, p.z), alvo: V(p.x, 0, p.z), fov: 27, cima: V(Math.sin(g), 0, Math.cos(g))};
  }
  if (t < C.capo) {const p = noCarro(V(0, 0.42, -1.1), t), k = (t - C.viuva) / (C.capo - C.viuva); return orb(p, 0.62 - tet(t) - 0.25 * k, 0.2 + 0.05 * k, 6.7 - 0.5 * k);}
  if (t < C.pista) {const k = vai(t, C.capo, C.pista + 0.6); return orb(V(-0.03, 0.6, 1.46), Math.PI - 0.46 + 0.2 * k, 0.86 - 0.08 * k, 3.7 + 0.1 * k);}
  if (t < C.cta) {const k = (t - C.pista) / (C.cta - C.pista); return orb(V(0.1, 0.1, 0.45), 2.72 - 0.2 * k, 0.86, 15.2, 26);}
  if (t < C.fim) return orb(V(0, 0.55, 0), Math.PI - 0.72, 0.09, 15.6 - 0.08 * (t - C.cta), 26);
  const k = t - C.fim, tr = interpolate(t, [52.3, 54.4], [0, 0.011], lim);
  const c = orb(V(0, 0.55, -0.15), 0.78 - 0.1 * k, 0.1, 16.3 - 0.85 * k, 26); c.pos.add(V(tr * Math.sin(t * 97), tr * Math.sin(t * 131), 0)); return c;
};
const poe = (k: THREE.PerspectiveCamera, c: Cam) => {k.fov = c.fov; k.near = 0.05; k.far = 60; k.up.copy(c.cima ?? V(0, 1, 0)); k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, cam(t)); return null;};
const tela = (t: number) => {const k = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 60); poe(k, cam(t)); return (p: THREE.Vector3) => {const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920] as [number, number];};};

// ───────── porta-malas: cuba forrada por baixo do capô ─────────
const CUBA = {x: 0.4, z0: 1.13, z1: 1.87, y: 0.3};
const usaCuba = (c: Carro) => useMemo(() => {
  const r = c.solido.clone(true); r.updateMatrixWorld(true);
  const capo = r.getObjectByName('Capo')!, chapa: THREE.Mesh[] = []; capo.traverse((o) => {if ((o as THREE.Mesh).isMesh) chapa.push(o as THREE.Mesh);});
  const alt = (x: number, z: number) => {const h = new THREE.Raycaster(V(x, 3, z), V(0, -1, 0)).intersectObjects(chapa)[0]; return (h ? h.point.y : 0.6) - 0.035;};
  // contorno arredondado da boca
  const q = 0.11, f = new THREE.Shape(), X = CUBA.x, a = CUBA.z0, b = CUBA.z1;
  f.moveTo(-X + q, a); f.lineTo(X - q, a); f.quadraticCurveTo(X, a, X, a + q); f.lineTo(X * 0.86, b - q); f.quadraticCurveTo(X * 0.84, b, X * 0.84 - q, b); f.lineTo(-X * 0.84 + q, b); f.quadraticCurveTo(-X * 0.84, b, -X * 0.86, b - q); f.lineTo(-X, a + q); f.quadraticCurveTo(-X, a, -X + q, a);
  const pts = f.getSpacedPoints(120).slice(0, -1), n = pts.length, pos: number[] = [], idx: number[] = [];
  pts.forEach((p) => pos.push(p.x, alt(p.x, p.y), p.y, p.x * 0.94, CUBA.y, 1.4 + (p.y - 1.4) * 0.95));
  for (let i = 0; i < n; i++) {const j = (i + 1) % n; idx.push(i * 2, i * 2 + 1, j * 2, j * 2, i * 2 + 1, j * 2 + 1);}
  const parede = new THREE.BufferGeometry(); parede.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); parede.setIndex(idx); parede.computeVertexNormals();
  const fundo = new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x * 0.94, 1.4 + (p.y - 1.4) * 0.95)))).rotateX(Math.PI / 2).translate(0, CUBA.y, 0);
  const borracha = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(p.x, alt(p.x, p.y) + 0.006, p.y)), true), 300, 0.011, 10, true);
  const fio = (k: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => k ? V(p.x, alt(p.x, p.y), p.y) : V(p.x * 0.94, CUBA.y, 1.4 + (p.y - 1.4) * 0.95)), true), 300, 0.006, 6, true);
  // moldura plástica: a própria chapa do capô, mais baixa e furada na boca; e o forro, colado por baixo da tampa
  const plast = new THREE.MeshStandardMaterial({color: '#08090a', roughness: 0.6, side: THREE.DoubleSide});
  plast.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n float kz=clamp((vM.z-${a.toFixed(3)})/${(b - a).toFixed(3)},0.,1.); vec2 hb=vec2(${X.toFixed(3)}*mix(1.,.85,kz),${((b - a) / 2).toFixed(3)}), dq=abs(vec2(vM.x,vM.z-${((a + b) / 2).toFixed(3)}))-hb+.1; if(length(max(dq,0.))+min(max(dq.x,dq.y),0.)-.1<0.) discard;`);
  };
  const base = new THREE.Group(); chapa.forEach((m) => {const g = new THREE.Mesh(m.geometry, plast); g.applyMatrix4(m.matrixWorld); g.position.y -= 0.032; base.add(g);});
  const forro = new THREE.MeshStandardMaterial({color: '#141518', roughness: 0.95, side: THREE.DoubleSide});
  chapa.forEach((m) => {const g = new THREE.Mesh(m.geometry, forro); g.applyMatrix4(m.matrixWorld); g.position.y -= 0.014; r.add(g); g.updateMatrixWorld(true); capo.attach(g);});
  return {carro: r, capo, base, parede, fundo, borracha, fios: [fio(0), fio(1)]};
}, [c]);
type Cuba = ReturnType<typeof usaCuba>;

/** põe um objeto pronto na cena e tira antes do desmonte: com <primitive>, o R3F esvazia o modelo ao trocar de cena */
const Obj: React.FC<{o: THREE.Object3D}> = ({o}) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {const p = g.current!; p.add(o); return () => {p.remove(o);};}, [o]);
  return <group ref={g} />;
};

const Piso: React.FC<{o?: number}> = ({o = 0.965}) => <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} position={[0, 0.001, 0]}><planeGeometry args={[140, 140]} /><meshLambertMaterial color="#07080a" transparent opacity={o} /></mesh>;

// ───────── cenas ─────────
const Cena: React.FC<{t: number; c: Carro; b: Cuba}> = ({t, c, b}) => {
  const {scene} = useThree(), n = scene.fog as THREE.Fog | null, u = c.u;
  const env = (i: number, x = 0, y = 0) => {scene.environmentIntensity = i; scene.environmentRotation.set(x, y, 0);};
  if (n) {n.near = 24; n.far = 46;}
  const vidro = (w: number, forca: number, some: number) => {c.corte.constant = -w; u.uW.value = w; u.uB.value = 0; u.uF.value = forca; u.uS.value = some; u.uE.value = some;};
  const inteiro = () => {c.corte.constant = 20; u.uW.value = -20; u.uE.value = 0; u.uB.value = 0;};
  c.pinca.color.copy(c.pincaCor).multiplyScalar(em(t, C.raiox, C.capo) || em(t, C.pista, C.cta) ? 0.3 : 1);
  c.luzes.emissiveIntensity = 1;
  const ang = -t * 2 * Math.PI * 0.75;
  // rodas: giram de verdade na arrancada e na curva
  const gr = em(t, C.peso, C.curva) ? anda(t) / 0.345 + 5 * Math.max(0, t - ARRANCA) : em(t, C.curva, C.capo) ? (VEL * (t - C.curva)) / 0.345 : 0;
  [c.solido, c.solidoR].forEach((r) => [1, -1].forEach((s) => {
    r.getObjectByName('Roda_T' + s)!.rotation.set(gr * (beta(t) && em(t, C.curva, C.capo) ? 1.5 : 1), 0, 0);
    r.getObjectByName('Roda_D' + s)!.rotation.set(gr, em(t, C.curva, C.capo) ? -beta(t) * 0.75 + 0.06 : 0, 0, 'YXZ');
  }));
  const motor = <><group position={PM}><Boxer ang={ang} giroTurbo={t * 22} /></group><group position={EIXO}><EixoTraseiro giro={gr} /></group></>;
  const M = matCarro(t);
  const naPista = (o = 0.982) => (
    <>
      <group matrixAutoUpdate={false} matrix={M}><Obj o={c.solido} /><Obj o={c.vidro} />{motor}</group>
      <group scale={[1, -1, 1]}><group matrixAutoUpdate={false} matrix={M}><Obj o={c.solidoR} />{motor}</group></group>
      <Piso o={o} />
    </>
  );
  const luzMotor = (k = 1) => {const p = (x: number, y: number, z: number) => noCarro(V(x, y, z), t); return (
    <>
      <pointLight position={p(0.7, 1.15, -2.5)} intensity={3.4 * k} color="#ffe2c0" distance={4} />
      <pointLight position={p(-0.9, 0.9, -1.9)} intensity={1.6 * k} color="#a8ccff" distance={3} />
      {[1, -1].map((s) => <pointLight key={s} position={p(s * 1.5, 0.9, -1.9)} intensity={2.4 * k} color="#dfeaff" distance={2.2} />)}
    </>);};

  if (t < C.boxer) { // igual ao teste aprovado
    const rx = t >= C.raiox, v = t - C.raiox;
    if (t < C.grade) {const k = t / C.grade; env(interpolate(k, [0, 0.35, 1], [0.06, 0.45, 0.7]), 0, -1.1 + 1.5 * k);}
    else if (!rx) {const k = (t - C.grade) / (C.raiox - C.grade); env(0.55, 0.75 - 1.1 * k, 0.3);}
    else env(interpolate(v, [0, 0.5, 1.6], [0.16, 0.3, 0.9], lim), 0, 0.2 + 0.12 * v);
    const w = rx ? interpolate(v, [0.05, 1.3], [-2.4, -0.45], {...lim, easing: Easing.inOut(Easing.quad)}) : -10;
    vidro(w, interpolate(v, [1.0, 2.2], [0.8, 0.34], lim), 1); u.uB.value = interpolate(w, [-2.4, -2.3, -0.95, -0.55], [0, 1, 1, 0], lim); u.uE.value = rx ? 1 : 0;
    if (rx) return <>{naPista()}{luzMotor(interpolate(v, [0.4, 1.7], [0, 1], lim))}</>;
    return (
      <>
        <Obj o={c.solido} /><group scale={[1, -1, 1]}><Obj o={c.solidoR} /></group><Piso o={0.955} />
        <pointLight position={[2.1, 1.3, -2.6]} intensity={2.2} color="#dfeaff" distance={5} />
        <spotLight position={[2.9, 0.5, -2.3 + t * 0.9]} intensity={9} angle={0.35} penumbra={1} color="#fff1e0" distance={6} target-position={[0.8, 0.35, -1.2]} />
      </>
    );
  }
  if (t < C.baixo || em(t, C.num, C.peso)) { // motor sozinho no estúdio
    env(0.95, 0, 0.3 + 0.05 * t);
    const cheio = em(t, C.num, C.peso) ? sobe(t, 20.41, 1.4) : 0;
    return (
      <>
        <group position={PM}><Boxer ang={ang} giroTurbo={t * 14 + Math.max(0, t - 20.3) ** 2 * 9} /></group>
        <pointLight position={[0.7, 1.25, -2.6]} intensity={3} color="#ffe6c8" distance={4} />
        <pointLight position={[-0.9, 0.9, -1.8]} intensity={1.8} color="#a8ccff" distance={3} />
        {[1, -1].map((s) => <pointLight key={s} position={[s * 0.34, 0.2, -2.12]} intensity={0.05 * cheio} color="#ff7a30" distance={0.9} />)}
      </>
    );
  }
  if (t < C.num) {env(0.8, 0, 0.5); vidro(1000, 0.62, 1); return <>{naPista(0.975)}{luzMotor(1)}</>;}
  if (t < C.curva) {env(0.75, 0, 0.4); vidro(1000, 0.5, 0); return <>{naPista(0.975)}{luzMotor(1)}<Faixas /></>;}
  if (t < C.capo) {
    env(0.7, 0, tet(t)); vidro(1000, t < C.viuva ? 0.75 : 0.45, 0);
    const turbo = sobe(t, 32.39, 0.8) * (t >= C.viuva ? 1 : 0); // "a versão Turbo antiga"
    return <>{naPista(0.978)}{luzMotor(1)}<Pista />{[1, -1].map((s) => <pointLight key={s} position={noCarro(V(s * 0.34, 0.24, -2.1), t)} intensity={0.22 * turbo} color="#ff5a20" distance={1.3} />)}</>;
  }
  if (t < C.pista) { // capô abre: porta-malas vazio
    inteiro(); env(0.13, 0, -0.35 + 0.1 * (t - C.capo));
    b.capo.rotation.x = -0.98 * interpolate(t, [36.75, 38.15], [0, 1], {...lim, easing: Easing.bezier(0.45, 0, 0.15, 1)});
    const a = sobe(t, 36.9, 1.0), tapete = <meshStandardMaterial color="#2b2d32" roughness={0.97} side={THREE.DoubleSide} />;
    return (
      <>
        <Obj o={b.carro} />
        <Obj o={b.base} /><mesh geometry={b.parede}>{tapete}</mesh><mesh geometry={b.fundo}>{tapete}</mesh>
        <mesh geometry={b.borracha}><meshStandardMaterial color="#08090a" roughness={0.5} /></mesh>
        <Piso />
        <pointLight position={[0.05, 0.95, 1.5]} intensity={1.7 * a} color="#fff0da" distance={2.2} />
        <pointLight position={[-1.5, 1.7, 1.3]} intensity={2.2} color="#dfeaff" distance={2.6} />
      </>
    );
  }
  if (t < C.cta) { // pista final: motor atrás, porta-malas na frente
    env(0.8, 0, 0.6); vidro(1000, 0.62, 0);
    return (
      <>
        {naPista(0.98)}{luzMotor(1)}
        {b.fios.map((f, i) => <mesh key={i} geometry={f}><meshBasicMaterial color={AZUL} toneMapped={false} /></mesh>)}
        <mesh geometry={b.parede} renderOrder={6}><meshBasicMaterial color={AZUL} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        <mesh geometry={b.fundo} renderOrder={6}><meshBasicMaterial color={AZUL} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </>
    );
  }
  inteiro();
  if (t < C.revela) { // só a sombra, com um fio de luz correndo
    env(interpolate(t, [C.cta, C.cta + 0.6, 45.9, C.revela], [0, 0.011, 0.011, 0.005], lim), 0, -0.9 + 0.35 * (t - C.cta));
    c.luzes.emissiveIntensity = 0;
    return <><Obj o={c.solido} /><Piso /></>;
  }
  // revelação: a luz acende junto com a partida; o motor pega em "911"
  const acende = interpolate(t, [C.revela, C.revela + 0.12, C.revela + 0.2, C.revela + 0.34, 47.1], [0.02, 0.4, 0.18, 0.75, 1], lim);
  env(acende, 0, -0.25 + 0.05 * (t - C.revela)); c.luzes.emissiveIntensity = 1 + 3 * acende;
  return (
    <>
      <group matrixAutoUpdate={false} matrix={M}><Obj o={c.revelado} /></group>
      <group scale={[1, -1, 1]}><group matrixAutoUpdate={false} matrix={M}><Obj o={c.reveladoR} /></group></group>
      <Piso o={0.95} />
      <pointLight position={[3.5, 2.6, t < C.fim ? 5 : -5]} intensity={26 * acende} color="#fff1e0" distance={12} />
      <pointLight position={[-4, 2, t < C.fim ? 4 : -4]} intensity={12 * acende} color="#cfe0ff" distance={11} />
    </>
  );
};
// referências no chão, bem discretas, pra dar noção de velocidade
const Faixas = () => <>{Array.from({length: 26}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[1.7, 0.004, -8 + i * 1.6]} renderOrder={3}><planeGeometry args={[0.07, 0.8]} /><meshBasicMaterial color="#59616c" /></mesh>)}</>;
const Pista = () => (
  <group position={[RC, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    {[-1.75, 1.75].map((d) => <mesh key={d} renderOrder={3}><ringGeometry args={[RC + d - 0.018, RC + d + 0.018, 400, 1]} /><meshBasicMaterial color="#4d545e" side={THREE.DoubleSide} /></mesh>)}
  </group>
);

// ───────── legenda (2 a 4 palavras) ─────────
const INI = [0, 3, 6, 9, 11, 13, 16, 19, 21, 24, 27, 31, 33, 36, 39, 41, 43, 47, 50, 53, 56, 59, 61, 63, 67, 69, 71, 74, 77, 80, 83, 85, 87, 91, 93, 96, 98, 100, 103, 106, 108, 110, 113, 116, 118, 121, 122, 126, 129, 133, 135, 138, 141, 143, 145, 147, 150];
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words;
  let i = -1; while (i + 1 < INI.length && t >= ws[INI[i + 1]].start - 0.03) i++;
  if (i < 0 || t > 52.4) return null;
  const a = INI[i], b = INI[i + 1] ?? ws.length;
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - ws[a].start + 0.03, [0, 0.12], [0, 1], lim)}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b).map((x) => x.w).join(' ')}</div>
    </div>
  );
};

// ───────── indicações técnicas (linha fina, texto pequeno) ─────────
const rotulo: React.CSSProperties = {position: 'absolute', whiteSpace: 'nowrap', fontFamily: F, fontWeight: 500, fontSize: 38, letterSpacing: 3, color: '#fff'};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const Marca: React.FC<{t: number; de: number; p: THREE.Vector3; dy: number; txt: string; lado?: -1 | 0 | 1}> = ({t, de, p, dy, txt, lado = 0}) => {
  const a = sobe(t, de, 0.45); if (a <= 0) return null;
  const [x, y] = tela(t)(p);
  return <><Svg><circle cx={x} cy={y} r={7 * a} fill={AZUL} /><path d={`M${x} ${y} L${x} ${y + dy * a}`} stroke={AZUL} strokeWidth={2.5} /></Svg>
    <div style={{...rotulo, left: x, top: y + dy + (dy < 0 ? -58 : 10), transform: `translateX(${lado === 0 ? '-50%' : lado < 0 ? '-85%' : '-15%'})`, opacity: a}}>{txt}</div></>;
};
const MarcaLado: React.FC<{t: number; de: number; p: THREE.Vector3; x: number; y: number; txt: string}> = ({t, de, p, x: X, y: Y, txt}) => {
  const a = sobe(t, de, 0.45); if (a <= 0) return null;
  const [x, y] = tela(t)(p);
  return <><Svg><circle cx={x} cy={y} r={7 * a} fill={AZUL} /><path d={`M${x} ${y} L${mix(x, X, a)} ${mix(y, Y, a)}`} stroke={AZUL} strokeWidth={2.5} /></Svg><div style={{...rotulo, left: X + 14, top: Y - 24, opacity: a}}>{txt}</div></>;
};
const seta = (x: number, y: number, dx: number, dy: number, cor: string, o = 1, key?: React.Key) => {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, X = x + dx, Y = y + dy, h = 20;
  return <g key={key} opacity={o} stroke={cor} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={`M${x} ${y} L${X} ${Y}`} /><path d={`M${X - ux * h - uy * h * 0.65} ${Y - uy * h + ux * h * 0.65} L${X} ${Y} L${X - ux * h + uy * h * 0.65} ${Y - uy * h - ux * h * 0.65}`} /></g>;
};
const Grafismos: React.FC<{t: number}> = ({t}) => {
  const P = tela(t);
  if (em(t, C.raiox, C.boxer)) {
    const a = sobe(t, 3.46, 0.54); if (a <= 0) return null;
    const [x0, y0] = P(V(-1.12 * a, EIXO.y, EIXO.z)), [x1, y1] = P(V(1.12 * a, EIXO.y, EIXO.z)), [lx, ly] = P(V(-1.12, EIXO.y, EIXO.z)), o = interpolate(a, [0.6, 1], [0, 1], lim);
    return <><Svg><path d={`M${x0} ${y0} L${x1} ${y1}`} stroke={AZUL} strokeWidth={3} strokeDasharray="22 9 4 9" /><path d={`M${lx} ${ly} L${lx} ${ly - 150 * o}`} stroke={AZUL} strokeWidth={2.5} /><circle cx={lx} cy={ly} r={7 * a} fill={AZUL} /></Svg>
      <div style={{...rotulo, left: lx + 60, top: ly - 208, transform: 'translateX(-100%)', opacity: o}}>EIXO TRASEIRO</div></>;
  }
  if (em(t, C.boxer, C.baixo)) {
    const a = sobe(t, 9.13, 0.45), some = interpolate(t, [10.4, 14.2, 14.6], [1, 1, 0], lim), ang = -t * 2 * Math.PI * 0.75, dt = 0.02, fl = sobe(t, 10.57, 0.4);
    return (
      <>
        {a > 0 && <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: a * some, transform: `translateY(${(1 - a) * 18}px)`, fontFamily: F, color: '#fff'}}>
          <div style={{fontWeight: 700, fontSize: 124, lineHeight: 1, letterSpacing: -2}}>3 + 3</div><div style={{...rotulo, position: 'static', marginTop: 14, color: '#9AA3B2'}}>CILINDROS OPOSTOS</div></div>}
        {fl > 0 && <Svg>{CILINDROS.map(({s, i, z}) => {
          const q = cinematica(s, i, ang).px, v = (cinematica(s, i, ang - dt * 4.71).px - q) / dt, [x, y] = P(V(PM.x + q, PM.y + 0.075, PM.z + z)), [X] = P(V(PM.x + q + Math.sign(v) * 0.07, PM.y + 0.075, PM.z + z));
          return seta(x - (X - x) / 2, y, X - x, 0, '#fff', fl * some * Math.min(1, Math.abs(v) / 0.11), `${s}${i}`);
        })}</Svg>}
      </>
    );
  }
  if (em(t, C.baixo, C.num)) {
    const a = sobe(t, 17.06, 0.6); if (a <= 0) return null;
    const [x0, y0] = P(V(1.02 * a, 0.46, PM.z)), [x1, y1] = P(V(-1.02 * a, 0.46, PM.z)), [cx, cy] = P(V(0, 0.46, PM.z)), b = sobe(t, 17.59, 0.5);
    return <><Svg><path d={`M${x0} ${y0} L${x1} ${y1}`} stroke={AZUL} strokeWidth={3} strokeDasharray="22 9 4 9" /><circle cx={cx} cy={cy} r={11 * a} fill="none" stroke={AZUL} strokeWidth={3} /><circle cx={cx} cy={cy} r={4 * a} fill={AZUL} />
      <path d={`M${cx} ${cy - 11} L${cx} ${cy - 330 * b}`} stroke={AZUL} strokeWidth={2.5} /></Svg>
      <div style={{...rotulo, left: cx, top: cy - 390, transform: 'translateX(-50%)', opacity: b}}>CENTRO DE GRAVIDADE BAIXO</div></>;
  }
  if (em(t, C.num, C.peso)) {
    const it: [number, string, string][] = [[19.77, '3.0', 'litros'], [20.41, '2', 'turbos'], [22.5, '450+', 'cv']];
    return <div style={{position: 'absolute', top: 210, left: 70, right: 70, display: 'flex', justifyContent: 'space-between'}}>{it.map(([de, n, l]) => {const a = sobe(t, de, 0.45); return (
      <div key={n} style={{width: 290, opacity: a, transform: `translateY(${(1 - a) * 18}px)`, fontFamily: F, fontWeight: 700, color: '#fff'}}>
        <div style={{height: 2.5, width: 290 * a, background: '#fff', opacity: 0.6, marginBottom: 18}} /><div style={{fontSize: 124, lineHeight: 1, letterSpacing: -3}}>{n}</div><div style={{fontSize: 46, opacity: 0.75, marginTop: 6}}>{l}</div>
      </div>);})}</div>;
  }
  if (em(t, C.peso, C.curva)) {
    const a = sobe(t, 25.54, 0.55), o = interpolate(t, [27.3, 27.6], [1, 0], lim); if (a * o <= 0) return null;
    return <><Svg>{[1, -1].map((s) => {const [x, y] = P(noCarro(V(s * 0.78, 1.55, EIXO.z), t)), [, Y] = P(noCarro(V(s * 0.78, 0.76, EIXO.z), t)); return seta(x, y, 0, (Y - y) * a, AZUL, o, s);})}</Svg>
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', opacity: a * o, fontFamily: F, color: '#fff'}}><div style={{fontWeight: 700, fontSize: 124, lineHeight: 1, letterSpacing: -3}}>~62%</div><div style={{...rotulo, position: 'static', marginTop: 14, color: '#9AA3B2'}}>DO PESO ATRÁS</div></div></>;
  }
  if (em(t, C.curva, C.viuva)) {
    const linha = (f: (x: number) => THREE.Vector3, a: number, b: number) => Array.from({length: 60}, (_, i) => P(f(mix(a, b, i / 59)))).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const [ex, ey] = P(frente(t)), [mx, my] = P(noCarro(V(0, 0.4, PM.z), t)), a = sobe(t, 29.0, 0.6), p = sobe(t, 30.0, 0.4), tras = (x: number) => noCarro(V(0, 0, EIXO.z), x);
    const arco = Array.from({length: 40}, (_, i) => {const q = tet(t) + mix(-0.5, 0.5, i / 39), r = EIXO_D.z - PM.z + 0.95, f = frente(t); return P(V(f.x - Math.sin(q) * r, 0, f.z - Math.cos(q) * r));}).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return <Svg><path d={linha(frente, t - 1.2, t + 2.2)} stroke={AZUL} strokeWidth={3} strokeDasharray="22 12" fill="none" opacity={a * 0.9} />
      {t > 30 && <path d={linha(tras, 29.9, t)} stroke={LARANJA} strokeWidth={5} fill="none" strokeLinecap="round" />}
      <path d={arco} stroke="#fff" strokeWidth={2.5} fill="none" opacity={0.45 * p} />
      <path d={`M${ex} ${ey} L${mx} ${my}`} stroke="#fff" strokeWidth={3} opacity={p} /><circle cx={ex} cy={ey} r={9 * p} fill="#fff" /><circle cx={mx} cy={my} r={58 * p} stroke={LARANJA} strokeWidth={4} fill="none" /></Svg>;
  }
  if (em(t, C.viuva, C.capo)) {
    const a = sobe(t, 34.32, 0.5); if (a <= 0) return null;
    return <div style={{position: 'absolute', top: 240, width: '100%', textAlign: 'center', opacity: a, fontFamily: F, color: '#fff'}}><div style={{...rotulo, position: 'static', color: '#9AA3B2'}}>APELIDO DA TURBO ANTIGA</div><div style={{fontWeight: 700, fontSize: 84, letterSpacing: -2, marginTop: 14}}>“Fazedora de viúva”</div></div>;
  }
  if (em(t, C.pista, C.cta)) return <><Marca t={t} de={38.75} p={V(0, 0.45, PM.z)} dy={-300} txt="MOTOR" /><MarcaLado t={t} de={39.31} p={V(0, 0.6, 1.4)} x={690} y={1215} txt="PORTA-MALAS" /></>;
  if (em(t, C.cta, C.revela)) return <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 104, letterSpacing: -3, color: '#fff', opacity: sobe(t, C.cta + 0.1, 0.5) * interpolate(t, [46.2, C.revela], [1, 0], lim)}}>Qual carro é esse?</div>;
  if (em(t, C.revela, C.fim)) {const a = sobe(t, 46.95, 0.5); return <div style={{...rotulo, top: 400, width: '100%', textAlign: 'center', fontSize: 46, letterSpacing: 5, opacity: a}}>PORSCHE 911 · 992<div style={{height: 2.5, width: 180 * a, background: LARANJA, margin: '22px auto 0'}} /></div>;}
  if (t >= C.fim) return <div style={{...rotulo, top: 330, width: '100%', textAlign: 'center', letterSpacing: 0, fontSize: 44, opacity: 0.8 * sobe(t, 51.6, 0.5)}}>Comenta qual carro você quer ver</div>;
  return null;
};

const Palco: React.FC<{t: number; c: Carro}> = ({t, c}) => {const b = usaCuba(c); return <Cena t={t} c={c} b={b} />;};
export const P911: React.FC<{som?: boolean}> = ({som = true}) => {
  const t = useCurrentFrame() / FPS, {width, height} = useVideoConfig(), carro = useCarro911();
  const [fonte, setFonte] = useState(false), [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); setFonte(true); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carro && fonte && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Palco t={t} c={carro} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      <Grafismos t={t} />
      <Legenda t={t} />
      {som && <Audio src={staticFile('p911/mix.wav')} />}
    </AbsoluteFill>
  );
};
