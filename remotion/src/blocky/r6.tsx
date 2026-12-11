import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/examples/jsm/utils/SkeletonUtils.js';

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

export type Expr = 'normal' | 'feliz' | 'bravo' | 'susto' | 'triste' | 'desconfiado' | 'dor' | 'grito';
export type Look = {skin?: string; shirt?: string; pants?: string; sleeves?: boolean; shoes?: string};

/** rosto desenhado no canvas na área da cara (textura vem invertida no eixo Y) */
const FACE = {cx: 369, cy: 612, s: 1};
const drawFace = (ctx: CanvasRenderingContext2D, skin: string, expr: Expr, blink: boolean, oculos = false, talk = false) => {
  ctx.fillStyle = skin; ctx.fillRect(0, 0, 1024, 1024);
  ctx.save();
  ctx.translate(FACE.cx, FACE.cy); ctx.scale(1, -1);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#17131F'; ctx.fillStyle = '#17131F';
  const eye = (x: number) => {
    if (blink || expr === 'dor') { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 14, -12); ctx.lineTo(x + 14, -12); ctx.stroke(); return; }
    const big = expr === 'susto' || expr === 'grito';
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, -12, big ? 17 : 14, big ? 22 : 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#17131F'; ctx.beginPath(); ctx.ellipse(x + (expr === 'desconfiado' ? 6 : 2), -10, big ? 6 : 8, big ? 8 : 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 1, -15, 3, 0, Math.PI * 2); ctx.fill();
  };
  eye(-24); eye(24);
  if (oculos) {
    ctx.fillStyle = '#17131F';
    ctx.beginPath(); ctx.roundRect(-46, -30, 40, 30, 8); ctx.roundRect(6, -30, 40, 30, 8); ctx.fill();
    ctx.fillRect(-8, -24, 16, 5);
    ctx.fillStyle = 'rgba(140,220,255,0.6)'; ctx.beginPath(); ctx.moveTo(-40, -26); ctx.lineTo(-28, -26); ctx.lineTo(-38, -10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(24, -26); ctx.lineTo(14, -10); ctx.closePath(); ctx.fill();
  }
  // sobrancelhas
  ctx.lineWidth = 7;
  const brow = (x: number, dir: number) => {
    const t = expr === 'bravo' ? 9 : expr === 'triste' ? -9 : expr === 'desconfiado' ? (dir < 0 ? 6 : -2) : expr === 'susto' || expr === 'grito' ? 0 : 0;
    const y = expr === 'susto' || expr === 'grito' ? -48 : -38;
    ctx.beginPath(); ctx.moveTo(x - 13, y - t * dir * 0.5 - (dir < 0 ? t : 0) * 0); ctx.lineTo(x + 13, y + t * dir * 0.5); ctx.stroke();
  };
  brow(-24, 1); brow(24, -1);
  // boca
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (talk) { ctx.fillStyle = '#5A1E2A'; ctx.ellipse(0, 26, 12, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (expr === 'feliz') { ctx.arc(0, 18, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  else if (expr === 'triste' || expr === 'dor') { ctx.arc(0, 38, 15, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else if (expr === 'susto') { ctx.fillStyle = '#5A1E2A'; ctx.ellipse(0, 26, 9, 12, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (expr === 'grito') { ctx.fillStyle = '#5A1E2A'; ctx.ellipse(0, 28, 17, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else if (expr === 'bravo') { ctx.moveTo(-14, 30); ctx.lineTo(14, 30); ctx.stroke(); }
  else if (expr === 'desconfiado') { ctx.moveTo(-12, 30); ctx.lineTo(14, 25); ctx.stroke(); }
  else { ctx.arc(0, 20, 13, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
  ctx.restore();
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
export const R6: React.FC<{base: THREE.Group | null; hair?: Acc | null; oculos?: boolean; talk?: boolean; children?: React.ReactNode; look?: Look; expr?: Expr; blink?: boolean; pose?: Pose; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number}> = ({
  base, hair = null, oculos = false, talk = false, children, look = {}, expr = 'normal', blink = false, pose = {}, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1,
}) => {
  const f = useCurrentFrame();
  const {skin = '#F2C14E', shirt = '#2B9FE6', pants = '#2C3E66', sleeves = false} = look;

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
          o.material = new THREE.MeshStandardMaterial({map: tex, roughness: 0.5});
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
    return {root, bones, rest, par, canvas, tex};
    } catch (e) { (window as any).R6ERR = String(e) + ' ' + (e as any)?.stack; return null; }
  }, [base, skin, shirt, pants, sleeves, hair?.obj, JSON.stringify(hair?.fit ?? {})]);

  if (!rig) return null;
  // rosto
  const ctx = rig.canvas.getContext('2d')!;
  drawFace(ctx, skin, expr, blink, oculos, talk); rig.tex.needsUpdate = true;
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
