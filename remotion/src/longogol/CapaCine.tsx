// Capa "cinema": Gol inteiro pintado, numa garagem à noite, capô aberto e o motor a ar aceso. Luz e sombra nascem na mesma cena.
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, DepthOfField, EffectComposer} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from '../ap/carros';
import {MotorAr} from './motorAr';

const LAR = '#FF5A36';
const tela = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void, srgb = true) => {const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;};
const acaso = (s: number) => () => {s = (s * 16807) % 2147483647; return s / 2147483647;};
const manchas = (g: CanvasRenderingContext2D, w: number, h: number, base: string, n: number, r0: number, a: number, s: number) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = acaso(s);
  for (let i = 0; i < n; i++) {const x = r() * w, y = r() * h, q = r0 * (0.2 + r()), c = r() > 0.5 ? 255 : 0, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${c},${c},${c},${a * r()})`); k.addColorStop(1, `rgba(${c},${c},${c},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2);}
  for (let i = 0; i < n * 30; i++) {const c = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${c},${c},${c},${0.07 * r()})`; g.fillRect(r() * w, r() * h, 2, 2);}
};
/** separa o capô (peça solta da lataria) do resto */
const separa = (gol: Carro, cor: string) => {
  const raiz = gol.solido.clone(true), capo = new THREE.Group(), tira: THREE.Object3D[] = []; raiz.updateMatrixWorld(true);
  const mats = new Map<THREE.Material, THREE.Material>();
  raiz.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
    const mt = m.material as THREE.MeshPhysicalMaterial;
    if (/Engine|White_Plastic|Yellow_Plastic|Dark_Iron|Rubber/.test(mt.name)) {tira.push(m); return;}
    if (mt.transparent) m.castShadow = false;
    if (mt.isMeshPhysicalMaterial && mt.clearcoat === 1 && mt.metalness === 0.55) {
      if (!mats.has(mt)) mats.set(mt, new THREE.MeshPhysicalMaterial({color: cor, metalness: 0.12, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide}));
      m.material = mats.get(mt)!;
      const g = m.geometry, p = g.attributes.position, I = g.index!, ids = new Map<string, number>(), par: number[] = [], mp: number[] = [], P: THREE.Vector3[] = [];
      const f = (a: number) => {while (par[a] !== a) {par[a] = par[par[a]]; a = par[a];} return a;};
      for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P.push(v); const k = v.toArray().map((n) => Math.round(n * 2000)).join(); if (!ids.has(k)) {ids.set(k, par.length); par.push(par.length);} mp.push(ids.get(k)!);}
      for (let i = 0; i < I.count; i += 3) {const a = f(mp[I.getX(i)]); par[f(mp[I.getX(i + 1)])] = a; par[f(mp[I.getX(i + 2)])] = a;}
      const cx = new Map<number, THREE.Box3>(); P.forEach((v, i) => {const q = f(mp[i]); if (!cx.has(q)) cx.set(q, new THREE.Box3()); cx.get(q)!.expandByPoint(v);});
      const eh = new Set([...cx].filter(([, b]) => b.min.z > 0.7 && b.max.z > 1.8 && b.min.y > 0.7).map(([q]) => q)), A: number[] = [], B: number[] = [];
      for (let i = 0; i < I.count; i++) (eh.has(f(mp[I.getX(i)])) ? B : A).push(I.getX(i));
      if (B.length) {const ga = g.clone(), gb = g.clone(); ga.setIndex(A); gb.setIndex(B); gb.applyMatrix4(m.matrixWorld); m.geometry = ga; const c = new THREE.Mesh(gb, m.material); c.castShadow = c.receiveShadow = true; capo.add(c); const q = gb.clone().translate(0, -0.012, 0), dn = new THREE.Mesh(q, new THREE.MeshStandardMaterial({color: '#2a1512', roughness: 0.75, side: THREE.DoubleSide})); dn.castShadow = false; dn.receiveShadow = true; capo.add(dn);}
    }
  });
  tira.forEach((o) => o.removeFromParent()); return {raiz, capo};
};
const Garagem: React.FC = () => {
  const {gl, scene} = useThree();
  const t = useMemo(() => {
    const chao = tela(2048, 2048, (g) => {manchas(g, 2048, 2048, '#7a5d4a', 240, 260, 0.2, 7); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) {g.beginPath(); g.moveTo(i * 512, 0); g.lineTo(i * 512, 2048); g.moveTo(0, i * 512); g.lineTo(2048, i * 512); g.stroke();}});
    const rug = tela(1024, 1024, (g) => manchas(g, 1024, 1024, '#8a8a8a', 160, 170, 0.5, 11), false);
    const par = tela(2048, 1024, (g) => {manchas(g, 2048, 1024, '#5f7f86', 200, 200, 0.16, 3); g.fillStyle = 'rgba(14,38,46,.75)'; g.fillRect(0, 700, 2048, 324); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; for (let y = 0; y < 700; y += 24) for (let x = (y / 24) % 2 ? 0 : 27; x < 2048; x += 54) g.strokeRect(x, y, 54, 24);});
    const fum = tela(256, 256, (g) => {const r = acaso(5); for (let i = 0; i < 60; i++) {const a = r() * 6.28, d = r() * 62, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, q = 22 + r() * 40, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(255,255,255,.07)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256);}});
    for (const x of [chao, rug]) {x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(3, 3);}
    const s = new THREE.Scene(); s.background = new THREE.Color('#04070a');
    const luz = (x: number, y: number, z: number, w: number, h: number, i: number, c: string) => {const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0.5, 0); s.add(m);};
    luz(-1.3, 3.6, 0, 0.35, 6, 11, '#dff6ff'); luz(1.5, 3.6, 0, 0.35, 6, 9, '#dff6ff'); luz(7, 1.8, -1, 6, 1.4, 2.6, '#37c6e6'); luz(-7, 1.8, 2, 6, 1.2, 1.6, '#ff9a55'); luz(3, 2.5, 8, 6, 0.5, 3, '#ffe9d2'); luz(0, 2, -9, 9, 1.5, 2, '#37c6e6');
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(s, 0.01).texture; scene.background = new THREE.Color('#05090c'); scene.fog = new THREE.Fog('#0b2a33', 9, 22); scene.environmentIntensity = 0.75;
    return {chao, rug, par, fum};
  }, [gl, scene]);
  const caixas = useMemo(() => {const r = acaso(21), c = ['#a63a22', '#c48a2c', '#3c7f8d', '#b9b2a2', '#254e5a', '#7c2c1c']; return [0.95, 1.55, 2.15].flatMap((y) => Array.from({length: 11}, (_, i) => ({x: -6.1 + i * 0.37, y, h: 0.16 + r() * 0.28, w: 0.2 + r() * 0.13, c: c[Math.floor(r() * 6)]})));}, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 24]} /><meshLambertMaterial map={t.chao} /></mesh>
      <mesh position={[0, 2.2, -5.2]} receiveShadow><planeGeometry args={[18, 4.6]} /><meshStandardMaterial map={t.par} roughness={0.9} /></mesh>
      <mesh position={[-7, 2.2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[14, 4.6]} /><meshStandardMaterial map={t.par} roughness={0.9} /></mesh>
      {[0.93, 1.53, 2.13].map((y) => <mesh key={y} position={[-4.3, y - 0.03, -4.9]}><boxGeometry args={[4.4, 0.05, 0.5]} /><meshStandardMaterial color="#1b2023" metalness={0.6} roughness={0.5} /></mesh>)}
      {caixas.map((c, i) => <mesh key={i} position={[c.x, c.y + c.h / 2 - 0.02, -4.9]}><boxGeometry args={[c.w, c.h, 0.3]} /><meshStandardMaterial color={c.c} roughness={0.6} /></mesh>)}
      {/* lâmpadas */}
      {[-4.6, -0.6, 3.4].map((x) => <mesh key={x} position={[x, 3.35, -4.6]}><boxGeometry args={[2, 0.06, 0.1]} /><meshBasicMaterial color={new THREE.Color('#bff3ff').multiplyScalar(3)} /></mesh>)}
      {[-4.6, -0.6, 3.4].map((x) => <pointLight key={x} position={[x, 2.9, -4.2]} intensity={7} color="#3fd0ee" distance={7} />)}
      {[[0.05, 1.25, 1.35, 1, 0.3], [-0.12, 1.6, 1.15, 1.3, 0.22], [0.1, 2, 0.95, 1.7, 0.14]].map(([x, y, z, k, o], i) => <sprite key={i} position={[x, y, z]} scale={[k, k, 1]} renderOrder={9}><spriteMaterial map={t.fum} color="#ffb48a" opacity={o} transparent depthWrite={false} rotation={i} /></sprite>)}
    </>
  );
};
type C = {az: number; el: number; d: number; alvo: [number, number, number]; fov: number};
const Cena: React.FC<{gol: Carro; c: C; cor: string; ang: number}> = ({gol, c, cor, ang}) => {
  const {camera} = useThree(), k = camera as THREE.PerspectiveCamera, a = new THREE.Vector3(...c.alvo), {raiz, capo} = useMemo(() => separa(gol, cor), [gol, cor]);
  k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.set(a.x + Math.sin(c.az) * Math.cos(c.el) * c.d, a.y + Math.sin(c.el) * c.d, a.z + Math.cos(c.az) * Math.cos(c.el) * c.d); k.lookAt(a); k.updateProjectionMatrix(); k.updateMatrixWorld(); abre(gol, 0);
  const alvo = useMemo(() => {const o = new THREE.Object3D(); o.position.set(0, 0.4, 0.5); o.updateMatrixWorld(); return o;}, []);
  return (
    <>
      <Garagem />
      <primitive object={raiz} dispose={null} />
      <group position={[0, 0.93, 0.8]} rotation={[-ang, 0, 0]}><group position={[0, -0.93, -0.8]}><primitive object={capo} dispose={null} /></group></group>
      <mesh position={[0.5, 1.13, 1.37]} rotation={[-0.3, 0, 0.06]}><cylinderGeometry args={[0.006, 0.006, 0.78]} /><meshStandardMaterial color="#888" metalness={0.8} roughness={0.4} /></mesh>
      <MotorNoCarroAP d={gol.d}><group scale={1.45} position={[0, 0.16, 0]}><MotorAr e={{ang: 0.6, vidro: 0, capa: 0, ar: 0, quente: 0.9, vento: 0}} /></group></MotorNoCarroAP>
      {/* o motor acende o cofre, o capô e o chão da frente */}
      <pointLight position={[0, 0.88, 1.35]} intensity={2.6} color="#ff8a3c" distance={4} decay={1.8} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.004} /><pointLight position={[0.35, 0.95, 1.6]} intensity={2.2} color="#ffd9b0" distance={1.4} />
      <pointLight position={[0, 0.3, 2.15]} intensity={2.4} color="#ff5a1e" distance={2.6} />
      <primitive object={alvo} /><spotLight position={[3.4, 3.6, 4.2]} target={alvo} intensity={120} angle={0.5} penumbra={0.9} color="#fff0de" castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0006} shadow-normalBias={0.01} />
      <pointLight position={[2.6, 1.7, -3]} intensity={26} color="#35cdf0" distance={7} /><pointLight position={[-3, 1.5, -1.5]} intensity={20} color="#35cdf0" distance={7} />
    </>
  );
};
export const CapaGolCine: React.FC<{cor?: string; ang?: number; l1?: string; l2?: string; c?: C}> = ({cor = '#c3160d', ang = 0.95, l1, l2, c = {az: 0.62, el: 0.15, d: 5.9, alvo: [-0.72, 0.93, 0.75], fov: 29}}) => {
  useSF(); const {width: w, height: h} = useVideoConfig(), cs = useCarrosAP();
  return (
    <AbsoluteFill style={{background: '#05090c'}}>
      {cs && <ThreeCanvas width={w} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.4}}><Cena gol={cs[2]} c={c} cor={cor} ang={ang} /><EffectComposer multisampling={8}><DepthOfField target={[0.4, 0.7, 0.6]} worldFocusRange={6.5} bokehScale={10} height={1080} /><Bloom intensity={0.45} luminanceThreshold={0.9} luminanceSmoothing={0.3} mipmapBlur /></EffectComposer></ThreeCanvas>}
      {l1 && <Titulo l1={l1} l2={l2 ?? ''} />}
    </AbsoluteFill>
  );
};
const Titulo: React.FC<{l1: string; l2: string}> = ({l1, l2}) => <div style={{position: 'absolute', left: 64, top: 60, fontFamily: SF, fontWeight: 700, whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(0,0,0,.7)'}}>
  <div style={{fontSize: 132, lineHeight: 0.98, letterSpacing: -4, color: '#fff', WebkitTextStroke: '5px #fff'}}>{l1}</div><div style={{fontSize: 184, lineHeight: 0.96, letterSpacing: -6, color: LAR, WebkitTextStroke: `8px ${LAR}`}}>{l2}</div></div>;

// ── foto inteira, sem trocar o fundo: o texto fica na parede, atrás do carro
const CARRO92 = '330,549 400,533 500,522 620,517 760,519 900,524 1040,535 1160,556 1200,580 1260,630 1330,692 1370,692 1372,735 1392,752 1480,765 1620,795 1760,825 1838,850 1843,965 1865,976 1858,1014 1832,1052 1795,1092 1660,1117 1650,1150 1600,1172 1450,1165 1380,1130 1275,1125 1240,1180 1190,1215 1120,1219 1060,1190 1020,1150 1000,1106 760,1112 640,1108 620,1085 400,1040 370,1050 330,1110 270,1140 210,1139 170,1090 150,1010 145,994 112,980 66,930 47,880 62,870 57,775 75,770 86,692 192,636';
export const CapaGolRua: React.FC<{texto?: boolean}> = ({texto = true}) => {
  useSF(); const y0 = -152, foto = <image href={staticFile('longogol/fotos/gol-gl-1992.jpg')} y={y0} width={1920} height={1440} />;
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: SF, fontWeight: 700}}>
      <svg width={1920} height={1080} style={{position: 'absolute', isolation: 'isolate'}}>
        <defs>
          <filter id="sv"><feGaussianBlur stdDeviation={1.3} /></filter><filter id="lz"><feGaussianBlur stdDeviation={60} /></filter>
          <mask id="car" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><polygon points={CARRO92} transform={`translate(0 ${y0})`} fill="#fff" filter="url(#sv)" /></mask>
          <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stopColor="#fff" /><stop offset=".84" stopColor="#333" /></linearGradient><mask id="pa" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><rect width={1920} height={1080} fill="url(#pg)" /></mask><linearGradient id="gp" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#0c5f70" /><stop offset=".6" stopColor="#1ba3b4" /><stop offset="1" stopColor="#35b9c2" /></linearGradient>
          <linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9550" stopOpacity="0" /><stop offset=".72" stopColor="#ff9550" stopOpacity="0" /><stop offset=".8" stopColor="#ff9550" stopOpacity=".75" /><stop offset="1" stopColor="#8a4020" stopOpacity=".9" /></linearGradient>
        </defs>
        <g style={{filter: 'contrast(1.08) brightness(1.3)'}}>{foto}</g>
        <rect width={1920} height={1080} mask="url(#pa)" fill="url(#gp)" style={{mixBlendMode: 'multiply'}} opacity={0.88} />
        <rect width={1920} height={1080} fill="url(#ch)" style={{mixBlendMode: 'overlay'}} />
        {texto && <g fontFamily={SF} fontWeight={700} style={{filter: 'drop-shadow(0 8px 22px rgba(0,0,0,.6))'}}>
          <text x={960} y={104} textAnchor="middle" fontSize={112} letterSpacing={2} fill="#fff" stroke="#fff" strokeWidth={4}>NASCEU</text>
          <text x={960} y={396} textAnchor="middle" fontSize={362} letterSpacing={-8} fill={LAR} stroke={LAR} strokeWidth={12} textLength={1760} lengthAdjust="spacingAndGlyphs">ERRADO</text>
        </g>}
        <g mask="url(#car)"><g style={{filter: 'contrast(1.22) brightness(1.16) saturate(1.75) sepia(.1)'}}>{foto}</g></g>
        <rect x={1620} y={1012 + y0} width={113} height={70} rx={4} fill="#c9c9c4" transform="rotate(-1.5 1676 850)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 80% at 52% 55%, transparent 68%, rgba(0,6,10,.45))'}} />
    </AbsoluteFill>
  );
};
