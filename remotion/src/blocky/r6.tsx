import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {buildBodyUV, paintOutfit, Outfit} from './roupa';
import {buildHair, hairBump, HAIR, HairDef, headR, RA, NH, NV} from './cabelo2';

const hairCache = new Map<string, THREE.BufferGeometry>();
const hairGeo = (d: HairDef) => { const k = JSON.stringify(d); if (!hairCache.has(k)) hairCache.set(k, buildHair(d)); return hairCache.get(k)!; };

/** carrega o boneco do usuário (public/blocky/r6.glb) uma vez */
let cache: Promise<THREE.Group> | null = null;
const loadR6 = () => (cache ??= new Promise((res, rej) => new GLTFLoader().load(staticFile('blocky/r6.glb'), (g) => res(g.scene), undefined, rej)));
export const useR6 = () => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender('carregando boneco'));
  useEffect(() => { loadR6().then((s) => { setScene(s); continueRender(handle); }).catch((e) => { console.warn('R6LOAD fail', String(e)); continueRender(handle); }); }, [handle]);
  return scene;
};

/** acessório 3D (cabelo, chapéu) em public/: .glb/.gltf/.obj/.fbx — carregado uma vez */
const accCache = new Map<string, Promise<THREE.Object3D>>();
const loadAcc = async (path: string): Promise<THREE.Object3D> => {
  const url = staticFile(path), ext = path.split('.').pop()!.toLowerCase();
  if (ext === 'obj') { const {OBJLoader} = await import('three/examples/jsm/loaders/OBJLoader.js'); return new OBJLoader().loadAsync(url); }
  if (ext === 'fbx') { const {FBXLoader} = await import('three/examples/jsm/loaders/FBXLoader.js'); return new FBXLoader().loadAsync(url); }
  return (await new GLTFLoader().loadAsync(url)).scene;
};
export const useAcc = (paths: string[]) => {
  const [objs, setObjs] = useState<Record<string, THREE.Object3D>>({});
  const [handle] = useState(() => delayRender('carregando acessórios'));
  useEffect(() => {
    Promise.all(paths.map((p) => { if (!accCache.has(p)) accCache.set(p, loadAcc(p)); return accCache.get(p)!.then((o) => [p, o] as const).catch(() => [p, null] as const); }))
      .then((list) => { setObjs(Object.fromEntries(list.filter(([, o]) => o))); continueRender(handle); });
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps
  return objs;
};
/** como encaixar: w = largura final (cabeça = 0.66), top = quanto passa do topo (2.80), dz = frente/trás, ry = giro, color = pinta o cabelo */
export type Fit = {w?: number; top?: number; dz?: number; dy?: number; ry?: number; color?: string};
export type Acc = {obj: THREE.Object3D; fit?: Fit};

export type Expr = 'normal' | 'feliz' | 'bravo' | 'susto' | 'triste' | 'desconfiado' | 'dor' | 'grito' | 'nervoso' | 'preocupado' | 'sono' | 'confiante' | 'choque' | 'chorando' | 'sorrisao';
export type Look = {skin?: string; shirt?: string; pants?: string; sleeves?: boolean; shoes?: string};

/** rosto contínuo (pode interpolar entre expressões) */
export type Mouth = 'smile' | 'flat' | 'frown' | 'open' | 'wavy' | 'o' | 'grin' | 'smirk';
export type FaceP = {
  eyeOpen: number; // 0 fechado, 1 normal, 1.3 arregalado
  pupil: number; lookX: number; lookY: number; ring: number; // ring 0..1 = olho branco com anel (susto)
  browY: number; browTilt: number; browCurve: number; // tilt + = bravo (ponta de dentro desce), − = preocupado
  mouth: Mouth; mouthW: number; mouthOpen: number;
  blush: number; sweat: number; tear: number; anime?: number; glow?: string;
};
const F0: FaceP = {eyeOpen: 1, pupil: 1, lookX: 0, lookY: 0, ring: 0, browY: 0, browTilt: 0, browCurve: 0.2, mouth: 'smile', mouthW: 1, mouthOpen: 0, blush: 0, sweat: 0, tear: 0};
export const FACES: Record<Expr, Partial<FaceP>> = {
  normal: {mouth: 'smile', mouthW: 0.7},
  feliz: {mouth: 'smile', mouthW: 1.1, browY: 3, eyeOpen: 0.95},
  sorrisao: {mouth: 'grin', mouthW: 1.2, mouthOpen: 0.7, browY: 5, eyeOpen: 0.85, blush: 0.5},
  confiante: {mouth: 'smirk', mouthW: 1, browTilt: 3, browY: -1, eyeOpen: 0.75},
  bravo: {mouth: 'frown', mouthW: 0.8, browTilt: 11, browY: -4, eyeOpen: 0.8, browCurve: -0.1},
  susto: {mouth: 'o', mouthOpen: 0.6, browY: 10, eyeOpen: 1.25, ring: 1, pupil: 0.7, browCurve: 0.4},
  choque: {mouth: 'o', mouthOpen: 1, browY: 13, eyeOpen: 1.35, ring: 1, pupil: 0.55, browCurve: 0.5, sweat: 1},
  grito: {mouth: 'open', mouthOpen: 1, mouthW: 1.2, browTilt: 9, browY: -2, eyeOpen: 0.9},
  triste: {mouth: 'frown', mouthW: 0.9, browTilt: -9, browY: 3, eyeOpen: 0.85, lookY: 2},
  preocupado: {mouth: 'frown', mouthW: 0.6, browTilt: -11, browY: 5, eyeOpen: 1.05, pupil: 0.85},
  nervoso: {mouth: 'wavy', mouthW: 1, browTilt: -10, browY: 6, eyeOpen: 1.15, ring: 0.6, pupil: 0.75, sweat: 1},
  desconfiado: {mouth: 'flat', mouthW: 0.8, browTilt: 4, eyeOpen: 0.55, lookX: 5},
  dor: {mouth: 'wavy', eyeOpen: 0, browTilt: -8, browY: 2},
  sono: {mouth: 'flat', mouthW: 0.5, eyeOpen: 0.08, browY: -2, browTilt: -2},
  chorando: {mouth: 'frown', mouthW: 1, mouthOpen: 0.3, browTilt: -12, browY: 5, eyeOpen: 0.5, tear: 1},
};
export const faceOf = (e: Expr, over: Partial<FaceP> = {}): FaceP => ({...F0, ...FACES[e], ...over});
export const mixFace = (a: FaceP, b: FaceP, t: number): FaceP => {
  const k = Math.min(1, Math.max(0, t)), L = (x: number, y: number) => x + (y - x) * k;
  const o: any = {}; (Object.keys(F0) as (keyof FaceP)[]).forEach((key) => { o[key] = typeof a[key] === 'number' ? L(a[key] as number, b[key] as number) : k < 0.5 ? a[key] : b[key]; });
  return o as FaceP;
};

/** rosto desenhado no canvas na área da cara (textura vem invertida no eixo Y) */
const FACE = {cx: 369, cy: 612, s: 1};
const INK = '#1B1820';
const drawFace = (ctx: CanvasRenderingContext2D, skin: string, F: FaceP, oculos = false, talk = false, blink = false) => {
  ctx.fillStyle = skin; ctx.fillRect(0, 0, 1024, 1024);
  ctx.save();
  ctx.translate(FACE.cx, FACE.cy); ctx.scale(1.22, -1.22);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.fillStyle = INK;
  const open = blink ? 0 : F.eyeOpen;
  // bochechas
  if (F.blush > 0) { ctx.fillStyle = `rgba(255,110,120,${0.35 * F.blush})`; [-38, 38].forEach((x) => { ctx.beginPath(); ctx.ellipse(x, 10, 12, 7, 0, 0, 7); ctx.fill(); }); }
  const eye = (x: number) => {
    const ey = -12;
    if (F.anime && open >= 0.18) {
      // olho grande estilo anime: branco, íris, pupila, 2 brilhos, cílio de cima grosso
      const rx = 15.5, ry = 18.5 * Math.min(1.25, open);
      const lx = x + F.lookX * 0.7, ly = ey - F.lookY * 0.7;
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, 7); ctx.clip();
      const ir = (F.ring > 0.05 ? 8.5 : 12) * F.pupil;
      if (F.glow) { ctx.shadowColor = F.glow; ctx.shadowBlur = 14; }
      ctx.fillStyle = F.glow ?? '#5A3420'; ctx.beginPath(); ctx.arc(lx, ly + 1, ir, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = F.glow ? '#FFE0D8' : INK; ctx.beginPath(); ctx.arc(lx, ly + 1, ir * 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lx - ir * 0.38, ly - ir * 0.42, ir * 0.36, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(lx + ir * 0.4, ly + ir * 0.45, ir * 0.17, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 5.5; ctx.beginPath(); ctx.ellipse(x, ey, rx + 0.5, ry + 0.5, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      if (open < 0.95) { const cover = 2 * ry * (1 - open) * 0.85; ctx.fillStyle = skin; ctx.fillRect(x - rx - 3, ey - ry - 4, 2 * rx + 6, cover + 4); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x - rx - 1, ey - ry + cover); ctx.lineTo(x + rx + 1, ey - ry + cover); ctx.stroke(); }
      return;
    }
    if (open < 0.18) { // fechado: arco suave
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, ey - 6, 11, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); return;
    }
    const rx = 9.5, ry = 12.5 * Math.min(1.3, open);
    if (F.ring > 0.05) {
      // olho branco com contorno e pupila (susto/nervoso)
      const R = 12 + 3 * F.ring;
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, ey, R, R * Math.min(1.2, open), 0, 0, 7); ctx.fill();
      ctx.lineWidth = 3.2; ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + F.lookX * 0.6, ey - F.lookY * 0.6, 6.5 * F.pupil, 7.5 * F.pupil * Math.min(1, open), 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + F.lookX * 0.6 - 2, ey - F.lookY * 0.6 - 3, 2.2, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + F.lookX * 0.5, ey - F.lookY * 0.5, rx * F.pupil, ry * F.pupil, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + F.lookX * 0.5 - 3, ey - F.lookY * 0.5 - ry * 0.4, 3.2, 0, 7); ctx.fill();
      // pálpebra (meio fechado)
      if (open < 0.95) { ctx.fillStyle = skin; ctx.fillRect(x - 14, ey - 26, 28, 26 * (1 - open) * 0.9); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 11, ey - 26 + 26 * (1 - open) * 0.9); ctx.lineTo(x + 11, ey - 26 + 26 * (1 - open) * 0.9); ctx.stroke(); }
    }
  };
  eye(-23); eye(23);
  // lágrimas / suor
  if (F.tear > 0) { ctx.fillStyle = `rgba(110,190,255,${0.9 * F.tear})`; [-23, 23].forEach((x) => { ctx.beginPath(); ctx.moveTo(x - 4, 0); ctx.quadraticCurveTo(x - 6, 22, x, 26); ctx.quadraticCurveTo(x + 6, 22, x + 4, 0); ctx.fill(); }); }
  if (F.sweat > 0) { ctx.fillStyle = `rgba(140,205,255,${F.sweat})`; ctx.strokeStyle = `rgba(40,90,150,${F.sweat})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(48, -46); ctx.quadraticCurveTo(40, -30, 48, -24); ctx.quadraticCurveTo(56, -30, 48, -46); ctx.fill(); ctx.stroke(); ctx.strokeStyle = INK; }
  if (oculos) {
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(-46, -28, 40, 28, 8); ctx.roundRect(6, -28, 40, 28, 8); ctx.fill();
    ctx.fillRect(-8, -22, 16, 5);
    ctx.fillStyle = 'rgba(140,220,255,0.55)'; ctx.beginPath(); ctx.moveTo(-40, -24); ctx.lineTo(-28, -24); ctx.lineTo(-38, -8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -24); ctx.lineTo(24, -24); ctx.lineTo(14, -8); ctx.closePath(); ctx.fill();
  }
  // sobrancelhas: curva fina, ponta de dentro sobe/desce
  ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
  [-1, 1].forEach((sd) => {
    const x = sd * 23, y = -36 - F.browY;
    const inner = x - sd * 12, outer = x + sd * 12;
    const yi = y + F.browTilt * 0.5, yo = y - F.browTilt * 0.5;
    ctx.beginPath(); ctx.moveTo(inner, yi); ctx.quadraticCurveTo(x, (yi + yo) / 2 - 6 * F.browCurve, outer, yo); ctx.stroke();
  });
  // boca
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  const W = 14 * F.mouthW, my = 24;
  const talkOpen = talk ? 0.75 : 0;
  const op = Math.max(F.mouthOpen, talkOpen);
  ctx.beginPath();
  if (op > 0.15 && F.mouth !== 'wavy') {
    const h = 4 + 11 * op, w = F.mouth === 'o' ? 7 + 3 * op : W;
    ctx.fillStyle = '#4A1820'; ctx.beginPath();
    if (F.mouth === 'grin' || F.mouth === 'smile') { ctx.moveTo(-w, my - 2); ctx.quadraticCurveTo(0, my - 2 + h * 1.6, w, my - 2); ctx.closePath(); }
    else if (F.mouth === 'frown') { ctx.moveTo(-w, my + h * 0.6); ctx.quadraticCurveTo(0, my - h, w, my + h * 0.6); ctx.closePath(); }
    else ctx.ellipse(0, my + 2, w, h, 0, 0, 7);
    ctx.fill(); ctx.stroke();
    if (op > 0.4 && F.mouth !== 'o') { ctx.save(); ctx.clip(); ctx.fillStyle = '#E86F7E'; ctx.beginPath(); ctx.ellipse(0, my + h, w * 0.6, h * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
  } else if (F.mouth === 'smile' || F.mouth === 'grin') { ctx.moveTo(-W, my - 3); ctx.quadraticCurveTo(0, my + 9 * F.mouthW, W, my - 3); ctx.stroke(); }
  else if (F.mouth === 'frown') { ctx.moveTo(-W, my + 6); ctx.quadraticCurveTo(0, my - 6, W, my + 6); ctx.stroke(); }
  else if (F.mouth === 'flat') { ctx.moveTo(-W, my + 2); ctx.lineTo(W, my + 2); ctx.stroke(); }
  else if (F.mouth === 'smirk') { ctx.moveTo(-W * 0.8, my + 3); ctx.quadraticCurveTo(W * 0.3, my + 5, W, my - 4); ctx.stroke(); }
  else if (F.mouth === 'wavy') { ctx.moveTo(-W, my + 2); for (let i = 1; i <= 6; i++) ctx.lineTo(-W + (2 * W * i) / 6, my + 2 + (i % 2 ? -4 : 4)); ctx.stroke(); }
  else if (F.mouth === 'o') { ctx.fillStyle = '#4A1820'; ctx.ellipse(0, my + 2, 6, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else { ctx.moveTo(-W, my); ctx.quadraticCurveTo(0, my + 7, W, my); ctx.stroke(); }
  ctx.restore();
};

/** arredonda a cabeça (caixa → cilindro de cantos redondos), mesma forma que o cabelo usa */
const HC = new THREE.Vector3(0, 2.5, 0), HS = 0.599 / RA;
const roundHead = (g0: THREE.BufferGeometry) => {
  const g = g0.clone(); const P = g.attributes.position, N = g.attributes.normal;
  const F = (x: number, y: number, z: number) => Math.pow(Math.pow(Math.abs(x), NH) + Math.pow(Math.abs(z), NH), NV / NH) + Math.pow(Math.abs(y), NV);
  const v = new THREE.Vector3(), e = 1e-3;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).sub(HC).divideScalar(HS);
    const d = v.clone().normalize(); const r = headR(d); const q = d.multiplyScalar(r);
    const n = new THREE.Vector3(F(q.x + e, q.y, q.z) - F(q.x - e, q.y, q.z), F(q.x, q.y + e, q.z) - F(q.x, q.y - e, q.z), F(q.x, q.y, q.z + e) - F(q.x, q.y, q.z - e)).normalize();
    q.multiplyScalar(HS).add(HC); P.setXYZ(i, q.x, q.y, q.z); if (N) N.setXYZ(i, n.x, n.y, n.z);
  }
  P.needsUpdate = true; if (N) N.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
};

// índices de junta no skin: 1 tronco, 2 cabeça, 4 braço E, 6 braço D, 8 perna E, 10 perna D
const partOf = (j: number) => (j === 4 || j === 5 ? 'arm' : j === 6 || j === 7 ? 'arm' : j === 8 || j === 9 || j === 10 || j === 11 ? 'leg' : 'torso');

export type Pose = {
  walk?: number; // 0..1 intensidade da caminhada
  armL?: [number, number, number]; armR?: [number, number, number]; // rad no referencial do boneco: X- = levanta pra frente, Z = abre (E +, D -)
  legL?: [number, number, number]; legR?: [number, number, number];
  head?: [number, number, number]; torso?: [number, number, number];
};

/** boneco R6 do usuário com roupa por cor (vértices) e rosto próprio animável */
export const R6: React.FC<{base: THREE.Group | null; hair?: Acc | null; outfit?: Outfit; cabelo?: {style: string | HairDef; c: string}; face?: Partial<FaceP>; oculos?: boolean; talk?: boolean; children?: React.ReactNode; look?: Look; expr?: Expr; blink?: boolean; pose?: Pose; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number}> = ({
  base, hair = null, outfit, cabelo, face = {}, oculos = false, talk = false, children, look = {}, expr = 'normal', blink = false, pose = {}, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1,
}) => {
  const f = useCurrentFrame();
  const {shirt = '#2B9FE6', pants = '#2C3E66', sleeves = false} = look;
  const skin = outfit?.skin ?? look.skin ?? '#F2C14E';

  const rig = useMemo(() => {
    if (!base) return null;
    try {
    const root = skClone(base) as THREE.Group;
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1024;
    const tex = new THREE.CanvasTexture(canvas); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace;
    const bones: Record<string, THREE.Bone> = {};
    root.traverse((o: any) => {
      if (o.isBone) bones[o.name] = o;
      if (o.isSkinnedMesh) {
        o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
        if (o.material.name === 'Head1Mtl') {
          o.geometry = roundHead(o.geometry);
          o.material = new THREE.MeshStandardMaterial({map: tex, roughness: 0.5});
        } else if (outfit) {
          const g = o.geometry.clone(); o.geometry = g;
          const {uv} = buildBodyUV(o);
          g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
          o.material = new THREE.MeshStandardMaterial({map: paintOutfit(outfit), roughness: 0.82});
        } else {
          const g = o.geometry.clone(); const J = g.getAttribute('skinIndex'); const Wt = g.getAttribute('skinWeight');
          const col = new Float32Array(J.count * 3); const c = new THREE.Color();
          const cs = {torso: new THREE.Color(shirt), arm: new THREE.Color(sleeves ? shirt : skin), leg: new THREE.Color(pants)};
          for (let i = 0; i < J.count; i++) {
            let best = 0, bj = 0;
            for (let k = 0; k < 4; k++) { const w = Wt.getComponent(i, k); if (w > best) { best = w; bj = J.getComponent(i, k); } }
            c.copy(cs[partOf(bj)]); col.set([c.r, c.g, c.b], i * 3);
          }
          g.setAttribute('color', new THREE.BufferAttribute(col, 3)); o.geometry = g;
          o.material = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.55});
        }
      }
    });
    const rest: Record<string, THREE.Quaternion> = {};
    const par: Record<string, THREE.Quaternion> = {}; // orientação do pai no referencial do boneco
    root.updateMatrixWorld(true);
    Object.entries(bones).forEach(([n, b]) => {
      rest[n] = b.quaternion.clone();
      const q = new THREE.Quaternion(); b.parent?.getWorldQuaternion(q); par[n] = q;
    });
    // normaliza: boneco com 2.8 de altura
    root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root, true); const h = box.max.y - box.min.y;
    const s = 2.8 / h; root.scale.setScalar(s); root.position.y = -box.min.y * s;
    // cabelo/acessório preso no osso da cabeça (acompanha o giro), encaixe automático pela caixa
    if (hair) {
      const {w = 0.78, top = 0.1, dz = -0.02, dy = 0, ry = 0, color} = hair.fit ?? {};
      const acc = hair.obj.clone(true);
      acc.rotation.y = ry; acc.updateMatrixWorld(true);
      acc.traverse((o: any) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        if (color) o.material = new THREE.MeshStandardMaterial({color, roughness: 0.6});
      });
      const holder = new THREE.Group(); holder.add(acc);
      const bb = new THREE.Box3().setFromObject(holder, true), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
      const k = w / Math.max(sz.x, sz.z, 1e-6);
      root.updateMatrixWorld(true);
      const want = new THREE.Matrix4().compose(new THREE.Vector3(-ct.x * k, 2.8 + top + dy - bb.max.y * k, dz - ct.z * k), new THREE.Quaternion(), new THREE.Vector3(k, k, k));
      const head = bones['Head_01'];
      const local = head.matrixWorld.clone().invert().multiply(want);
      local.decompose(holder.position, holder.quaternion, holder.scale);
      head.add(holder);
    }
    if (cabelo) {
      const def = typeof cabelo.style === 'string' ? HAIR[cabelo.style] : cabelo.style;
      const geo = hairGeo(def);
      const bump = hairBump();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: cabelo.c, roughness: 0.48, metalness: 0.02, bumpMap: bump, bumpScale: 1.6}));
      mesh.castShadow = mesh.receiveShadow = true;
      const holder = new THREE.Group(); holder.add(mesh);
      root.updateMatrixWorld(true);
      const head = bones['Head_01'];
      head.matrixWorld.clone().invert().decompose(holder.position, holder.quaternion, holder.scale);
      head.add(holder);
    }
    return {root, bones, rest, par, canvas, tex};
    } catch (e) { (window as any).R6ERR = String(e) + ' ' + (e as any)?.stack; return null; }
  }, [base, skin, shirt, pants, sleeves, hair?.obj, JSON.stringify(hair?.fit ?? {}), JSON.stringify(outfit ?? null), JSON.stringify(cabelo ?? null)]);

  if (!rig) return null;
  // rosto
  const ctx = rig.canvas.getContext('2d')!;
  drawFace(ctx, skin, faceOf(expr, face), oculos, talk, blink); rig.tex.needsUpdate = true;
  // pose
  const sw = Math.sin(f / 4) * 0.75 * (pose.walk ?? 0);
  const set = (name: string, e?: [number, number, number]) => {
    const b = rig.bones[name]; if (!b) return;
    // rotação no referencial do boneco (X=frente/trás, Y=giro, Z=lado; braço E pra fora = +Z)
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(e ?? [0, 0, 0]), 'XZY'));
    const pq = rig.par[name]; const pqi = pq.clone().invert();
    b.quaternion.copy(pqi).multiply(q).multiply(pq).multiply(rig.rest[name]);
  };
  const add = (a?: [number, number, number], x = 0): [number, number, number] => [(a?.[0] ?? 0) + x, a?.[1] ?? 0, a?.[2] ?? 0];
  set('Left_Arm_02', add(pose.armL, sw)); set('Right_Arm_03', add(pose.armR, -sw));
  set('Left_Leg_04', add(pose.legL, -sw)); set('Right_Leg_05', add(pose.legR, sw));
  set('Head_01', pose.head); set('Torso_00', pose.torso);
  return <group position={position} rotation={rotation} scale={scale}><primitive object={rig.root} />{children}</group>;
};
