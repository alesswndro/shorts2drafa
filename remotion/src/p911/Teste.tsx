// Teste de 5 s do 911: escuro, detalhes da traseira com a luz varrendo; em "atrás do eixo traseiro" a traseira vira vidro e o boxer aparece.
// O carro inteiro nunca aparece (formato "adivinha o carro").
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import align from '../../public/p911/align.json';
import {Estudio} from '../rx7/Teste';
import {Boxer, EixoTraseiro} from './boxer';

const FPS = 30;
export const P911_TESTE_DURATION = 160; // até o fim de "E foi isso"
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const F = 'SF Pro RX7';
const suave = Easing.bezier(0.6, 0, 0.2, 1);

export const EIXO = V(0, 0.354, -1.203); // centro das rodas de trás
export const PM = V(0, 0.36, -1.63); // centro do motor: inteiro atrás do eixo
const C = {grade: 1.36, raiox: 2.62}; // cortes: "motor no lugar errado" / "atrás do eixo traseiro"

// ───────── câmera ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number};
const cam = (t: number): Cam => {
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

// ───────── carro ─────────
type U = Record<'uW' | 'uF' | 'uB' | 'uE', {value: number}>;
// vidro do RX-7, com a varredura ao contrário: vira vidro o que está atrás (z < uW) e some no escuro perto da cabine
const matVidro = (u: U, forca: number) => new THREE.ShaderMaterial({
  uniforms: {...u, uK: {value: forca}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP=w.xyz; vec3 n=mat3(modelMatrix)*normal; vN=n/max(length(n),1e-6); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uW,uF,uB,uK; varying vec3 vN; varying vec3 vP;
    void main(){ if(vP.z>uW) discard;
      vec3 V=normalize(cameraPosition-vP), N=vN/max(length(vN),1e-4);
      float f=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.6);
      vec3 r=reflect(-V,N*sign(dot(V,N)));
      float brilho=smoothstep(.93,.995,r.y)*.10;
      float borda=exp(-max(uW-vP.z,0.)*26.)*uB;
      float some=1.-smoothstep(-1.05,-.5,vP.z);
      vec3 c=vec3(.50,.68,.88)*(f*.5+.010+brilho)*uK*uF*some + vec3(.75,.88,1.)*borda*.55*uK;
      gl_FragColor=vec4(c,1.); }`,
});

// tira as ilhas de triângulos do letreiro traseiro (marca e versão), que entregariam o carro antes da revelação
const semLetreiro = (m: THREE.Mesh) => {
  const g = m.geometry.clone(), p = g.attributes.position, ix = g.index!.array, v = V(0, 0, 0), pai: number[] = [], chave = new Map<string, number>(), pts: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) {
    const q = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).clone(), k = q.toArray().map((x) => Math.round(x * 1e5)).join(); pts.push(q);
    if (!chave.has(k)) chave.set(k, i); pai.push(chave.get(k)!);
  }
  const raiz = (i: number) => {while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i;};
  for (let i = 0; i < ix.length; i += 3) {pai[raiz(ix[i + 1])] = raiz(ix[i]); pai[raiz(ix[i + 2])] = raiz(ix[i]);}
  const cx = new Map<number, THREE.Box3>();
  pts.forEach((q, i) => {const k = raiz(i); if (!cx.has(k)) cx.set(k, new THREE.Box3()); cx.get(k)!.expandByPoint(q);});
  const letra = (i: number) => {const b = cx.get(raiz(i))!; return b.min.x > -0.27 && b.max.x < 0.27 && b.min.y > 0.68 && b.max.y < 0.77 && b.max.z < -1.94;};
  const fica: number[] = []; for (let i = 0; i < ix.length; i += 3) if (!letra(ix[i])) fica.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setIndex(fica); m.geometry = g;
};
const RODA = /Wheel1B|BL_RIM|CALIP|vwhl/;
export const useCarro911 = () => {
  const [cena, setCena] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender('911-992.glb', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    new GLTFLoader().load(staticFile('p911/911-992.glb'), (g) => {
      const r = g.scene as THREE.Group; r.updateMatrixWorld(true);
      let b = new THREE.Box3().setFromObject(r); r.scale.multiplyScalar(4.52 / (b.max.z - b.min.z)); r.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(r); r.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
      const raiz = new THREE.Group(); raiz.add(r); raiz.updateMatrixWorld(true);
      raiz.updateMatrixWorld(true); raiz.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh && /RearBumper00_vstd2_RES0RES0/.test(m.name)) semLetreiro(m);});
      setCena(raiz); continueRender(h);
    }, undefined, (e) => {throw e;});
  }, [h]);
  return useMemo(() => {
    if (!cena) return null;
    const corte = new THREE.Plane(V(0, 0, 1), 10); // mantém z > −constant
    const u: U = {uW: {value: -10}, uF: {value: 1}, uB: {value: 0}, uE: {value: 0}};
    // a parte da frente do carro mergulha no escuro (uE = 1): a silhueta não entrega o modelo
    const escurece = (m: THREE.Material, roda: boolean) => {
      m.onBeforeCompile = (s) => {
        s.uniforms.uE = u.uE; s.uniforms.uW = u.uW;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZm;').replace('#include <project_vertex>', '#include <project_vertex>\nvZm=(modelMatrix*vec4(transformed,1.)).z;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZm; uniform float uE,uW;').replace('#include <opaque_fragment>', `outgoingLight*=mix(1.,${roda ? '1.-smoothstep(-.9,-.5,vZm)' : '(1.-smoothstep(uW+.05,uW+.75,vZm))*(1.-smoothstep(-.9,-.5,vZm))'},uE);\n#include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => (roda ? 'roda' : 'lata');
      return m;
    };
    const feito = new Map<string, THREE.Material>(), P = THREE.MeshPhysicalMaterial;
    const solidoDe = (o: THREE.MeshStandardMaterial) => {
      if (feito.has(o.name)) return feito.get(o.name)!;
      let m: THREE.Material;
      if (o.name.startsWith('car_vpnt')) m = new P({color: '#f2b200', metalness: 0.0, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide});
      else if (o.name.startsWith('car_vgla')) m = new P({color: '#07090b', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1, side: THREE.DoubleSide});
      else m = o.clone();
      if (!RODA.test(o.name)) m.clippingPlanes = [corte];
      feito.set(o.name, escurece(m, RODA.test(o.name))); return m;
    };
    const k = (n: string) => n.startsWith('car_vpnt') ? 1 : n.startsWith('car_vgla') ? 0.45 : n.startsWith('car_vlgt') ? 0.4 : n.includes('Interior') ? 0.1 : n.includes('Engine') ? 0.12 : n.startsWith('standardSurface') ? 0.15 : 0.22;
    const vid = new Map<number, THREE.Material>();
    const solido = cena.clone(true), vidro = cena.clone(true), fora: THREE.Object3D[] = [];
    solido.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) m.material = solidoDe(m.material as THREE.MeshStandardMaterial);});
    vidro.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const n = (m.material as THREE.Material).name;
      if (RODA.test(n)) {fora.push(m); return;}
      const f = k(n); if (!vid.has(f)) vid.set(f, matVidro(u, f)); m.material = vid.get(f)!; m.renderOrder = 5;
    });
    fora.forEach((o) => o.removeFromParent());
    solido.updateMatrixWorld(true);
    const cubo = new THREE.Raycaster(V(2, EIXO.y, EIXO.z), V(-1, 0, 0)).intersectObject(solido, true)[0].point.x; // face do cubo da roda
    return {solido, vidro, solidoR: solido.clone(true), vidroR: vidro.clone(true), corte, u, cubo, pinca: feito.get('CALIP_COLOR') as THREE.MeshStandardMaterial, pincaCor: (feito.get('CALIP_COLOR') as THREE.MeshStandardMaterial).color.clone()};
  }, [cena]);
};

type Carro = NonNullable<ReturnType<typeof useCarro911>>;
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
      {/* tampa lisa no cubo: esconde o brasão */}
      {[1, -1].map((s) => <mesh key={s} position={[s * (c.cubo + 0.003), EIXO.y, EIXO.z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.036, 0.038, 0.008, 48]} /><meshPhysicalMaterial color="#0b0c0d" roughness={0.35} metalness={0.5} clearcoat={0.6} /></mesh>)}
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
