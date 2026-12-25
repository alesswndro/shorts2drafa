// Teste de 5 s do RX-7: estúdio escuro, carro prata, raio-x varrendo da frente pra trás e câmera chegando no rotor.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import align from '../../public/rx7/align.json';
import {Motor, Z_ROTOR} from './motor';

const FPS = 30;
export const T0 = 5.98; // segundo da narração onde o teste começa
export const RX7_TESTE_DURATION = 152;
const seg = (s: number) => s - T0;
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const PM: [number, number, number] = [0, 0.45, 1.1]; // centro do motor

// ───────── câmera ─────────
export const suave = Easing.bezier(0.6, 0, 0.2, 1);
export const cam = (t: number) => {
  const a = interpolate(t, [0, 2.6], [0, 1], lim);
  const b = interpolate(t, [2.1, 4.1], [0, 1], {...lim, easing: suave});
  const c = interpolate(t, [4.1, 6.8], [0, 1.6], lim);
  const ang = 0.5 - 0.1 * a - 0.12 * b - 0.05 * c, d = 12.2 - 1.3 * a;
  const longe = new THREE.Vector3(Math.sin(ang) * d, 1.35 - 0.1 * a, Math.cos(ang) * d);
  const dp = 1.95 - 0.12 * c;
  const perto = new THREE.Vector3(PM[0] + Math.sin(ang) * dp, PM[1] + 0.2, PM[2] + Math.cos(ang) * dp);
  const alvo = new THREE.Vector3(0.05, 0.3, 0.2).lerp(new THREE.Vector3(PM[0] - 0.055, PM[1] - 0.03, PM[2]), b);
  return {pos: longe.lerp(perto, b), alvo, fov: 30};
};
const Camera: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const c = cam(t), k = camera as THREE.PerspectiveCamera;
  k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();
  return null;
};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {
  const c = cam(t), k = new THREE.PerspectiveCamera(c.fov, w / h, 0.05, 60);
  k.position.copy(c.pos); k.lookAt(c.alvo); k.updateMatrixWorld();
  const v = p.clone().project(k);
  return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

// ───────── estúdio: softboxes compridos que desenham a lataria ─────────
export const Estudio: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    gl.localClippingEnabled = true;
    const s = new THREE.Scene();
    s.background = new THREE.Color('#06070a');
    const luz = (x: number, y: number, z: number, w: number, h: number, i: number, cor = '#ffffff') => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(cor).multiplyScalar(i), side: THREE.DoubleSide}));
      m.position.set(x, y, z); m.lookAt(0, 0.4, 0); s.add(m);
    };
    luz(0, 6, 0, 2.2, 9, 7); luz(-7, 2.6, 1, 9, 0.9, 9, '#dfeaff'); luz(7, 2.4, 2, 7, 0.7, 6, '#fff1e0'); luz(1.5, 3, 9, 5, 0.6, 5); luz(0, 3, -9, 7, 0.8, 8, '#cfe0ff');
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(s, 0.015).texture;
    scene.background = new THREE.Color('#050608');
    scene.fog = new THREE.Fog('#050608', 11, 24);
  }, [gl, scene]);
  return null;
};

// ───────── carro ─────────
type U = {uW: {value: number}; uF: {value: number}};
const matVidro = (u: U, forca: number) => new THREE.ShaderMaterial({
  uniforms: {...u, uK: {value: forca}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP=w.xyz; vec3 n=mat3(modelMatrix)*normal; vN=n/max(length(n),1e-6); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uW,uF,uK; varying vec3 vN; varying vec3 vP;
    void main(){ if(vP.z<uW) discard;
      vec3 V=normalize(cameraPosition-vP), N=vN/max(length(vN),1e-4); // sem NaN: um pixel inválido apaga o quadro inteiro no bloom
      float f=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.6);
      vec3 r=reflect(-V,N*sign(dot(V,N)));
      float brilho=smoothstep(.93,.995,r.y)*.10;
      float borda=exp(-max(vP.z-uW,0.)*26.)*step(-2.25,uW);
      vec3 c=vec3(.50,.68,.88)*(f*.5+.010+brilho)*uK*uF + vec3(.75,.88,1.)*borda*.55*uK;
      gl_FragColor=vec4(c,1.); }`,
});

export const useCarro = () => {
  const [cena, setCena] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender('rx7-fd.glb', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    new GLTFLoader().load(staticFile('rx7/rx7-fd.glb'), (g) => {setCena(g.scene as THREE.Group); continueRender(h);}, undefined, (e) => {throw e;});
  }, [h]);
  return useMemo(() => {
    if (!cena) return null;
    const corte = new THREE.Plane(new THREE.Vector3(0, 0, -1), 10); // mantém z < constant
    const u: U = {uW: {value: 10}, uF: {value: 1}};
    const comum = {clippingPlanes: [corte]};
    const F = THREE.MeshPhysicalMaterial;
    const mats: Record<string, THREE.Material> = {
      Car_body: new F({...comum, color: '#a9afb6', metalness: 0.88, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04}),
      Glasswindow: new F({...comum, color: '#0a0d10', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1}),
      Black_Parts: new F({...comum, color: '#0b0c0d', roughness: 0.35}),
      Chrome_Parts: new F({...comum, color: '#cfd3d6', metalness: 1, roughness: 0.12}),
      Headlight_textures: new F({...comum, color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.25, clearcoat: 1}),
      Pure_Black: new F({...comum, color: '#030303', roughness: 0.9}),
      intercooler: new F({...comum, color: '#777b80', metalness: 1, roughness: 0.35}),
    };
    const k: Record<string, number> = {Car_body: 1, Glasswindow: 0.5, Black_Parts: 0.22, Chrome_Parts: 0.5, Headlight_textures: 0.4, Pure_Black: 0.12, intercooler: 0.6};
    const vidros = Object.fromEntries(Object.entries(k).map(([n, f]) => [n, matVidro(u, f)]));
    const solido = cena.clone(true), vidro = cena.clone(true), rodas: THREE.Object3D[] = [];
    solido.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const n = (m.material as THREE.Material).name;
      if (n === 'wheel') {
        const w = (m.material as THREE.MeshStandardMaterial).clone();
        // tira o amarelo (letreiro do pneu e pinça) da textura
        w.onBeforeCompile = (s) => {s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          float sat=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018),smoothstep(.04,.16,sat));`);};
        m.material = w;
      } else m.material = mats[n];
    });
    vidro.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const n = (m.material as THREE.Material).name;
      if (n === 'wheel') rodas.push(m); else {m.material = vidros[n]; m.renderOrder = 5;}
    });
    rodas.forEach((r) => r.removeFromParent());
    return {solido, vidro, solidoR: solido.clone(true), vidroR: vidro.clone(true), corte, u};
  }, [cena]);
};

export const S = 0.39; // unidades do GLB → metros
export const Posto: React.FC<{obj: THREE.Object3D}> = ({obj}) => <group scale={S} position={[0, -1.77 * S, -3.14 * S]}><primitive object={obj} /></group>;

export const Farois: React.FC<{a: number}> = ({a}) => (
  <>{[-1, 1].map((x) => (
    <group key={x} position={[x * 0.62, 0.515, 1.965]}>
      <mesh scale={[1.5, 0.75, 0.6]}><sphereGeometry args={[0.03, 20, 14]} /><meshBasicMaterial color={new THREE.Color('#fff2dc').multiplyScalar(4 * a)} toneMapped={false} /></mesh>
      <pointLight color="#ffe9c8" intensity={1.6 * a} distance={3} position={[0, 0, 0.25]} />
    </group>
  ))}</>
);

export type Carro = NonNullable<ReturnType<typeof useCarro>>;
const Cena: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const {scene} = useThree();
  const nevoa = scene.fog as THREE.Fog | null;
  const k = interpolate(t, [2.4, 3.8], [0, 1], lim);
  if (nevoa) {nevoa.near = 13 - 10.9 * k; nevoa.far = 26 - 21.5 * k;}
  const w = interpolate(t, [0.75, 2.15], [2.3, -2.4], {...lim, easing: Easing.inOut(Easing.quad)});
  c.corte.constant = w; c.u.uW.value = w;
  c.u.uF.value = interpolate(t, [2.3, 3.7], [0.9, 0.13], lim);
  const ang = -(t * 2 * Math.PI * 0.8);
  const motor = <group position={PM}><Motor ang={ang} /></group>;
  const farol = interpolate(w, [1.9, 2.1], [0, 1], lim);
  return (
    <>
      <Posto obj={c.solido} /><Posto obj={c.vidro} />
      {t > 0.6 && motor}
      {farol > 0 && <Farois a={farol} />}
      {/* reflexo no piso: cópia espelhada sob um chão quase opaco */}
      <group scale={[1, -1, 1]}><Posto obj={c.solidoR} /><Posto obj={c.vidroR} />{t > 0.6 && motor}</group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} position={[0, 0.001, 0]}><planeGeometry args={[60, 60]} /><meshLambertMaterial color="#07080a" transparent opacity={0.945} /></mesh>
      <pointLight position={[0.3, 0.8, 1.95]} intensity={interpolate(t, [1.4, 3.2], [0.3, 3.2], lim)} color="#ffe2c0" distance={4} />
      <pointLight position={[-0.7, 0.5, 1.6]} intensity={interpolate(t, [1.8, 3.4], [0, 0.9], lim)} color="#a8ccff" distance={3} />
    </>
  );
};

// ───────── legenda e indicação técnica ─────────
const LEG: [number, number][] = [[15, 18], [19, 21], [22, 25], [26, 28], [29, 30]];
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words;
  const i = LEG.findIndex(([a], k) => t >= seg(ws[a].start) - 0.03 && (k === LEG.length - 1 || t < seg(ws[LEG[k + 1][0]].start) - 0.03));
  if (i < 0) return null;
  const [a, b] = LEG[i];
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - seg(ws[a].start) + 0.03, [0, 0.12], [0, 1], lim)}}>
      <div style={{fontFamily: 'SF Pro RX7', fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b + 1).map((x) => x.w).join(' ')}</div>
    </div>
  );
};
const Indicacao: React.FC<{t: number}> = ({t}) => {
  const {width, height} = useVideoConfig();
  const a = interpolate(t, [seg(9.92), seg(9.92) + 0.35], [0, 1], {...lim, easing: Easing.out(Easing.cubic)});
  if (a <= 0) return null;
  const [x, y] = naTela(new THREE.Vector3(PM[0] + 0.05, PM[1] + 0.062, PM[2] + Z_ROTOR[0] + 0.05), t, width, height);
  const X = 850, Y = 480;
  return (
    <AbsoluteFill>
      <svg width={width} height={height}><circle cx={x} cy={y} r={7 * a} fill="#fff" /><path d={`M${x} ${y} L${x + (X - x) * a} ${y + (Y - y) * a}`} stroke="#fff" strokeWidth={2.5} /></svg>
      <div style={{position: 'absolute', left: X - 20, top: Y - 74, opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: 'SF Pro RX7', fontWeight: 700, fontSize: 50, color: '#fff'}}>Rotor</div>
    </AbsoluteFill>
  );
};

export const Rx7Teste: React.FC<{som?: boolean}> = ({som = true}) => {
  const t = useCurrentFrame() / FPS;
  const {width, height} = useVideoConfig();
  const carro = useCarro();
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    new FontFace('SF Pro RX7', `url(${staticFile('rx7/SFProDisplay-Bold.otf')})`, {weight: '700'}).load().then((f) => {document.fonts.add(f); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carro && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} c={carro} />
        <EffectComposer multisampling={8}><Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      <Indicacao t={t} />
      <Legenda t={t} />
      {som && <Audio src={staticFile('rx7/mix.wav')} />}
    </AbsoluteFill>
  );
};
