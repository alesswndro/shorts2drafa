import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Cabelo esculpido (malha lisa) para o boneco R6, no referencial do boneco.
 * Cabeça ≈ superelipsoide: centro (0, 2.47, 0), raio 0.335 (x/z ±0.33, y 2.14–2.80).
 * O cabelo é uma casca com espessura que abraça a cabeça, linha do cabelo suave,
 * franja em pontas, mechas (sulcos) e mechas longas opcionais.
 */
const C = new THREE.Vector3(0, 2.47, 0);
export const RA = 0.335, NH = 2.25, NV = 3.6;
export const headR = (d: THREE.Vector3) => {
  const h = Math.pow(Math.pow(Math.abs(d.x) / RA, NH) + Math.pow(Math.abs(d.z) / RA, NH), NV / NH) + Math.pow(Math.abs(d.y) / RA, NV);
  return Math.pow(h, -1 / NV);
};
const dir = (th: number, ph: number) => new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph));
/** elevação (rad) cuja superfície da cabeça fica na altura y */
const elevAt = (th: number, y: number) => {
  let lo = -1.5, hi = 1.5;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; const d = dir(th, m); const yy = C.y + d.y * headR(d); if (yy < y) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export type Lock = {from: [number, number]; /* θ (rad, 0 = frente, +π/2 = esquerda do boneco), altura y de saída */ len: number; out?: number; width?: number; curl?: number; fwd?: number};
export type HairDef = {
  front: number; side: number; back: number; // alturas da linha do cabelo (y)
  top?: number; // limite superior (careca: só faixa)
  thick: number; crown?: number; // espessura base e extra no topo
  ridges?: number; ridgeAmp?: number; // sulcos (mechas) ao redor
  bangs?: {n: number; len: number; sector?: number; tilt?: number}; // franja em pontas
  quiff?: number; // topete na frente
  lumps?: number; // volume irregular (cacheado / black power)
  locks?: Lock[];
  bun?: [number, number, number, number]; // x, y, z, raio
};

const ribbon = (pts: THREE.Vector3[], w0: number, t0: number, outward: (p: THREE.Vector3) => THREE.Vector3) => {
  const curve = new THREE.CatmullRomCurve3(pts);
  const S = 18, R = 8, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= S; i++) {
    const u = i / S, p = curve.getPoint(u), T = curve.getTangent(u).normalize();
    const O = outward(p); const B = new THREE.Vector3().crossVectors(T, O).normalize(); const N = new THREE.Vector3().crossVectors(B, T).normalize();
    const taper = Math.pow(1 - u, 0.8) * 0.85 + 0.15 * (1 - u);
    for (let j = 0; j < R; j++) {
      const a = (j / R) * Math.PI * 2;
      const q = p.clone().addScaledVector(B, Math.cos(a) * w0 * taper).addScaledVector(N, Math.sin(a) * t0 * taper);
      pos.push(q.x, q.y, q.z); uv.push(j / R, u * 2);
    }
  }
  for (let i = 0; i < S; i++) for (let j = 0; j < R; j++) {
    const a = i * R + j, b = i * R + ((j + 1) % R), c = (i + 1) * R + ((j + 1) % R), d = (i + 1) * R + j;
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
};

const blob = (cx: number, cy: number, cz: number, r: number, lumps = 0) => {
  const g = new THREE.SphereGeometry(r, 24, 16); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = v.clone().normalize();
    const k = 1 + lumps * (Math.sin(n.x * 9) * Math.sin(n.y * 8) * Math.sin(n.z * 7));
    v.multiplyScalar(k); p.setXYZ(i, v.x + cx, v.y + cy, v.z + cz);
  }
  g.computeVertexNormals(); return g;
};

export const buildHair = (h: HairDef): THREE.BufferGeometry => {
  const N = 144, M = 28, off = 0.012;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const hy = (th: number) => {
    const c = Math.cos(th);
    let y = h.side + (h.front - h.side) * Math.pow(Math.max(0, c), 1.6) + (h.back - h.side) * Math.pow(Math.max(0, -c), 1.6);
    if (h.bangs) {
      const sec = h.bangs.sector ?? 1.1, a = wrapA(th - (h.bangs.tilt ?? 0));
      if (Math.abs(a) < sec) {
        const k = ((a + sec) / (2 * sec)) * h.bangs.n; const fr = k - Math.floor(k);
        const tooth = 1 - Math.abs(fr * 2 - 1); // 0 nas bordas, 1 na ponta
        y -= h.bangs.len * Math.pow(tooth, 1.4) * smooth(sec, sec * 0.6, Math.abs(a));
      }
    }
    return y;
  };
  const rows: {lo: number; hi: number}[] = [];
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    rows.push({lo: elevAt(th, hy(th)), hi: h.top !== undefined ? elevAt(th, h.top) : Math.PI / 2 - 0.0001});
  }
  const thick = (th: number, s: number, ph: number) => {
    let t = h.thick * (0.55 + 0.45 * smooth(0, 0.35, s)) + (h.crown ?? 0) * Math.max(0, Math.sin(ph)) ** 2;
    if (h.ridges) t += (h.ridgeAmp ?? 0.02) * Math.pow(Math.abs(Math.sin(th * h.ridges * 0.5 + s * 1.3)), 0.6) * (0.3 + 0.7 * s);
    if (h.quiff) t += h.quiff * Math.pow(Math.max(0, Math.cos(th)), 1.4) * smooth(0.1, 0.6, s) * (1 - 0.6 * smooth(0.75, 1, s));
    if (h.lumps) t += h.lumps * (0.5 + 0.5 * Math.sin(th * 11 + Math.sin(s * 9) * 2) * Math.sin(s * 13 + th * 3));
    return t;
  };
  const layer = (outer: boolean) => {
    const base = pos.length / 3;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2, s = j / M, {lo, hi} = rows[i];
      const ph = lo + (hi - lo) * s; const d = dir(th, ph); const r0 = headR(d) + off;
      const r = outer ? r0 + thick(th, s, ph) : r0;
      const q = C.clone().addScaledVector(d, r);
      pos.push(q.x, q.y, q.z); uv.push((i / N) * 10, s * 2);
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const a = base + j * (N + 1) + i, b = a + 1, c = a + N + 2, dd = a + N + 1;
      if (outer) idx.push(a, b, dd, b, c, dd); else idx.push(a, dd, b, b, dd, c);
    }
    return base;
  };
  const oB = layer(true), iB = layer(false);
  const stitch = (j: number, flip: boolean) => {
    for (let i = 0; i < N; i++) {
      const a = oB + j * (N + 1) + i, b = a + 1, c = iB + j * (N + 1) + i + 1, d = iB + j * (N + 1) + i;
      if (flip) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
    }
  };
  stitch(0, false); if (h.top !== undefined) stitch(M, true);
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  // suaviza normais (casca) mesclando vértices iguais
  const parts: THREE.BufferGeometry[] = [mergeVerts(g)];
  for (const L of h.locks ?? []) {
    const [th, y] = L.from; const ph = elevAt(th, y); const d0 = dir(th, ph);
    const start = C.clone().addScaledVector(d0, headR(d0) + off + h.thick * 0.6);
    const outv = new THREE.Vector3(Math.sin(th), 0, Math.cos(th));
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 5; k++) {
      const u = k / 5;
      const p = start.clone().addScaledVector(outv, (L.out ?? 0.06) * Math.sin(u * Math.PI * 0.8) + 0.02 * u).add(new THREE.Vector3(0, -L.len * u, 0));
      if (L.fwd) p.z += L.fwd * u;
      if (L.curl) p.addScaledVector(new THREE.Vector3(Math.cos(th), 0, -Math.sin(th)), Math.sin(u * 9) * L.curl);
      pts.push(p);
    }
    parts.push(ribbon(pts, L.width ?? 0.07, 0.035, () => outv));
  }
  if (h.bun) parts.push(blob(h.bun[0], h.bun[1], h.bun[2], h.bun[3], 0.05));
  const all = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)).map((p) => { if (!p.attributes.uv) p.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.attributes.position.count * 2), 2)); return p; }), false)!;
  all.computeBoundingSphere();
  return all;
};

/** junta vértices coincidentes e recalcula normais lisas (sem perder a borda) */
const mergeVerts = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, n = new Float32Array(p.count * 3), key = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; (key.get(k) ?? key.set(k, []).get(k)!).push(i); }
  const gn = g.attributes.normal;
  key.forEach((ids) => {
    // agrupa só normais parecidas (mantém o vinco da borda)
    ids.forEach((i) => {
      const a = new THREE.Vector3().fromBufferAttribute(gn, i), s = new THREE.Vector3();
      ids.forEach((j) => { const b = new THREE.Vector3().fromBufferAttribute(gn, j); if (a.dot(b) > 0.5) s.add(b); });
      s.normalize(); n.set([s.x, s.y, s.z], i * 3);
    });
  });
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
};

/** textura de fios (relevo) */
let strandTex: THREE.CanvasTexture | null = null;
export const hairBump = () => {
  if (strandTex) return strandTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')!;
  x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const px = rnd() * 256, w = 1 + rnd() * 2.5, c = Math.round(80 + rnd() * 100);
    x.strokeStyle = `rgb(${c},${c},${c})`; x.lineWidth = w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + (rnd() - 0.5) * 20, 85, px + (rnd() - 0.5) * 20, 170, px + (rnd() - 0.5) * 10, 256); x.stroke();
  }
  strandTex = new THREE.CanvasTexture(cv); strandTex.wrapS = strandTex.wrapT = THREE.RepeatWrapping; return strandTex;
};

const P = Math.PI;
/** estilos prontos */
export const HAIR: Record<string, HairDef> = {
  franja: {front: 2.62, side: 2.5, back: 2.3, thick: 0.05, crown: 0.05, ridges: 22, ridgeAmp: 0.018, bangs: {n: 6, len: 0.1, sector: 1.25}},
  curto: {front: 2.7, side: 2.52, back: 2.33, thick: 0.04, crown: 0.04, ridges: 20, ridgeAmp: 0.015, bangs: {n: 4, len: 0.05, sector: 0.9, tilt: 0.3}},
  baguncado: {front: 2.68, side: 2.5, back: 2.32, thick: 0.05, crown: 0.07, ridges: 14, ridgeAmp: 0.05, bangs: {n: 5, len: 0.09, sector: 1.1}},
  topete: {front: 2.72, side: 2.48, back: 2.32, thick: 0.035, crown: 0.03, ridges: 18, ridgeAmp: 0.015, quiff: 0.09},
  raspado: {front: 2.72, side: 2.5, back: 2.3, thick: 0.018, ridges: 0},
  blackpower: {front: 2.66, side: 2.46, back: 2.3, thick: 0.17, crown: 0.12, lumps: 0.035},
  careca: {front: 2.64, side: 2.44, back: 2.3, top: 2.74, thick: 0.03, ridges: 16, ridgeAmp: 0.01},
  coque: {front: 2.68, side: 2.46, back: 2.28, thick: 0.035, crown: 0.02, ridges: 30, ridgeAmp: 0.012, bun: [0, 2.98, -0.16, 0.17]},
  longo: {front: 2.64, side: 2.42, back: 2.2, thick: 0.045, crown: 0.04, ridges: 20, ridgeAmp: 0.016, bangs: {n: 3, len: 0.12, sector: 0.9, tilt: 0.45},
    locks: [{from: [P / 2 + 0.2, 2.45], len: 0.75, out: 0.05, width: 0.09}, {from: [-P / 2 - 0.2, 2.45], len: 0.75, out: 0.05, width: 0.09},
      {from: [P / 2 + 0.7, 2.4], len: 0.85, width: 0.1}, {from: [-P / 2 - 0.7, 2.4], len: 0.85, width: 0.1}, {from: [P, 2.35], len: 0.9, width: 0.16}, {from: [P - 0.35, 2.35], len: 0.88, width: 0.12}, {from: [P + 0.35, 2.35], len: 0.88, width: 0.12}]},
  cacheado: {front: 2.66, side: 2.4, back: 2.2, thick: 0.08, crown: 0.06, lumps: 0.03, bangs: {n: 4, len: 0.07, sector: 1.0},
    locks: [{from: [P / 2 + 0.3, 2.42], len: 0.6, width: 0.1, curl: 0.03}, {from: [-P / 2 - 0.3, 2.42], len: 0.6, width: 0.1, curl: 0.03},
      {from: [P, 2.3], len: 0.7, width: 0.18, curl: 0.03}, {from: [P - 0.5, 2.32], len: 0.66, width: 0.13, curl: 0.03}, {from: [P + 0.5, 2.32], len: 0.66, width: 0.13, curl: 0.03}]},
};
