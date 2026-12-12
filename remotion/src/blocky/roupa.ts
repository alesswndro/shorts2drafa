import * as THREE from 'three';

/**
 * Roupa estampada para o corpo R6: gera UV próprio (atlas 6 faces × 5 partes) e pinta a roupa num canvas.
 * Partes: 0 tronco, 1 braço E, 2 braço D, 3 perna E, 4 perna D. Faces: 0 frente, 1 costas, 2 lado direito(-x), 3 lado esquerdo(+x), 4 topo, 5 baixo.
 */
export const partIndex = (j: number) => (j === 4 || j === 5 ? 1 : j === 6 || j === 7 ? 2 : j === 8 || j === 9 ? 3 : j === 10 || j === 11 ? 4 : 0);
const COLS = 6, ROWS = 5, PAD = 0.004;
export const cell = (part: number, face: number) => ({x: face / COLS, y: part / ROWS, w: 1 / COLS, h: 1 / ROWS});

/** recalcula UV do corpo no atlas (precisa do esqueleto na pose de repouso) */
export const buildBodyUV = (mesh: THREE.SkinnedMesh) => {
  const g = mesh.geometry, P = g.attributes.position, Nn = g.attributes.normal, J = g.attributes.skinIndex, Wt = g.attributes.skinWeight;
  mesh.updateMatrixWorld(true); mesh.skeleton.update();
  const n = P.count, wp: THREE.Vector3[] = [], wn: THREE.Vector3[] = [], part: number[] = [];
  const sk = mesh.skeleton;
  for (let i = 0; i < n; i++) {
    let best = 0, bj = 0;
    for (let k = 0; k < 4; k++) { const w = Wt.getComponent(i, k); if (w > best) { best = w; bj = J.getComponent(i, k); } }
    part.push(partIndex(bj));
    const v = new THREE.Vector3(); mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); wp.push(v);
    const bm = new THREE.Matrix4().multiplyMatrices(sk.bones[bj].matrixWorld, sk.boneInverses[bj]);
    const m = new THREE.Matrix4().copy(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(bm).multiply(mesh.bindMatrix);
    wn.push(new THREE.Vector3().fromBufferAttribute(Nn, i).applyMatrix3(new THREE.Matrix3().setFromMatrix4(m)).normalize());
  }
  const boxes = [0, 1, 2, 3, 4].map((p) => { const b = new THREE.Box3(); wp.forEach((v, i) => part[i] === p && b.expandByPoint(v)); return b; });
  const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const b = boxes[part[i]], s = b.getSize(new THREE.Vector3()), v = wp[i], N = wn[i];
    const ax = Math.abs(N.x), ay = Math.abs(N.y), az = Math.abs(N.z);
    const fx = (v.x - b.min.x) / s.x, fy = (b.max.y - v.y) / s.y, fz = (v.z - b.min.z) / s.z;
    let face: number, u: number, w: number;
    if (az >= ax && az >= ay) { face = N.z > 0 ? 0 : 1; u = N.z > 0 ? fx : 1 - fx; w = fy; }
    else if (ax >= ay) { face = N.x < 0 ? 2 : 3; u = N.x < 0 ? fz : 1 - fz; w = fy; }
    else { face = N.y > 0 ? 4 : 5; u = fx; w = fz; }
    const c = cell(part[i], face);
    uv[i * 2] = c.x + PAD + Math.min(1, Math.max(0, u)) * (c.w - 2 * PAD);
    uv[i * 2 + 1] = c.y + PAD + Math.min(1, Math.max(0, w)) * (c.h - 2 * PAD);
  }
  return {uv, sizes: boxes.map((b) => b.getSize(new THREE.Vector3()))};
};

// ---------- roupas ----------
export type Top = {kind: 'camiseta' | 'listrada' | 'moletom' | 'jaqueta' | 'social' | 'xadrez' | 'pijama' | 'regata' | 'vestido'; c: string; c2?: string; c3?: string; long?: boolean; tie?: string; logo?: string};
export type Bottom = {kind: 'jeans' | 'calca' | 'bermuda' | 'saia' | 'pijama'; c: string; shoes?: string};
export type Outfit = {skin: string; top: Top; bottom: Bottom};

let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };
const fabric = (x: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, a = 0.07) => {
  for (let i = 0; i < (W * H) / 40; i++) { x.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.fillRect(X + rnd() * W, Y + rnd() * H, 1.5, 1.5); }
};

export const paintOutfit = (o: Outfit, S = 1024) => {
  seed = 3;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  x.fillStyle = o.skin; x.fillRect(0, 0, S, S);
  const R = (part: number, face: number) => { const c = cell(part, face); return {X: c.x * S, Y: c.y * S, W: c.w * S, H: c.h * S}; };
  const {top: t, bottom: b} = o;
  const isFront = (f: number) => f === 0;
  // ----- tronco
  for (let f = 0; f < 6; f++) {
    const {X, Y, W, H} = R(0, f);
    x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    x.fillStyle = t.c; x.fillRect(X, Y, W, H);
    if (t.kind === 'listrada' || (t.kind === 'pijama' && t.c2)) {
      const n = t.kind === 'pijama' ? 6 : 8; x.fillStyle = t.c2 ?? '#fff';
      if (f < 4) for (let i = 0; i < n; i++) x.fillRect(X, Y + (i + 0.5) * (H / n), W, H / n / 2);
      else if (t.kind === 'pijama') for (let i = 0; i < n; i++) x.fillRect(X, Y + (i + 0.5) * (H / n), W, H / n / 2);
    }
    if (t.kind === 'xadrez') {
      const n = 7; x.fillStyle = t.c2 ?? '#1D3B2A'; x.globalAlpha = 0.55;
      for (let i = 0; i < n; i++) { x.fillRect(X, Y + (i + 0.2) * (H / n), W, H / n / 3); x.fillRect(X + (i + 0.2) * (W / n), Y, W / n / 3, H); }
      x.globalAlpha = 1; x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 1.5;
      for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(X, Y + (i + 0.75) * (H / n)); x.lineTo(X + W, Y + (i + 0.75) * (H / n)); x.stroke(); x.beginPath(); x.moveTo(X + (i + 0.75) * (W / n), Y); x.lineTo(X + (i + 0.75) * (W / n), Y + H); x.stroke(); }
    }
    fabric(x, X, Y, W, H);
    if (f < 4) { // barra
      x.fillStyle = shade(t.c, -0.08); x.fillRect(X, Y + H * 0.93, W, H * 0.07);
    }
    if (isFront(f)) {
      if (t.kind === 'moletom') {
        // gola do capuz, cordões, bolso canguru
        x.fillStyle = shade(t.c, -0.1); x.beginPath(); x.ellipse(X + W / 2, Y, W * 0.32, H * 0.13, 0, 0, Math.PI); x.fill();
        x.strokeStyle = t.c2 ?? '#F2F2F2'; x.lineWidth = W * 0.025; x.lineCap = 'round';
        [-1, 1].forEach((s) => { x.beginPath(); x.moveTo(X + W / 2 + s * W * 0.1, Y + H * 0.1); x.lineTo(X + W / 2 + s * W * 0.11, Y + H * 0.38); x.stroke(); x.fillStyle = t.c2 ?? '#F2F2F2'; x.fillRect(X + W / 2 + s * W * 0.11 - W * 0.02, Y + H * 0.38, W * 0.04, H * 0.04); });
        x.fillStyle = shade(t.c, -0.06); x.strokeStyle = shade(t.c, -0.16); x.lineWidth = 2;
        x.beginPath(); x.moveTo(X + W * 0.22, Y + H * 0.88); x.lineTo(X + W * 0.3, Y + H * 0.6); x.lineTo(X + W * 0.7, Y + H * 0.6); x.lineTo(X + W * 0.78, Y + H * 0.88); x.closePath(); x.fill(); x.stroke();
      }
      if (t.kind === 'jaqueta') {
        x.fillStyle = t.c2 ?? '#FFFFFF'; x.fillRect(X + W * 0.4, Y, W * 0.2, H);
        x.fillStyle = shade(t.c, -0.12); x.fillRect(X + W * 0.38, Y, W * 0.03, H); x.fillRect(X + W * 0.59, Y, W * 0.03, H);
        x.fillStyle = shade(t.c, 0.08); x.beginPath(); x.moveTo(X + W * 0.4, Y); x.lineTo(X + W * 0.25, Y + H * 0.25); x.lineTo(X + W * 0.4, Y + H * 0.35); x.fill();
        x.beginPath(); x.moveTo(X + W * 0.6, Y); x.lineTo(X + W * 0.75, Y + H * 0.25); x.lineTo(X + W * 0.6, Y + H * 0.35); x.fill();
        x.fillStyle = shade(t.c, -0.1); x.fillRect(X + W * 0.12, Y + H * 0.62, W * 0.2, H * 0.04); x.fillRect(X + W * 0.68, Y + H * 0.62, W * 0.2, H * 0.04);
      }
      if (t.kind === 'social') {
        x.strokeStyle = 'rgba(0,0,0,0.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + W / 2, Y + H * 0.12); x.lineTo(X + W / 2, Y + H); x.stroke();
        x.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(X + W / 2 + 6, Y + H * (0.2 + i * 0.16), 3.5, 0, 7); x.fill(); }
        x.fillStyle = shade(t.c, -0.05); x.strokeStyle = 'rgba(0,0,0,0.25)';
        [-1, 1].forEach((s) => { x.beginPath(); x.moveTo(X + W / 2, Y + H * 0.13); x.lineTo(X + W / 2 + s * W * 0.2, Y); x.lineTo(X + W / 2 + s * W * 0.22, Y + H * 0.1); x.closePath(); x.fill(); x.stroke(); });
        if (t.tie) { x.fillStyle = t.tie; x.beginPath(); x.moveTo(X + W / 2 - W * 0.05, Y + H * 0.12); x.lineTo(X + W / 2 + W * 0.05, Y + H * 0.12); x.lineTo(X + W / 2 + W * 0.07, Y + H * 0.7); x.lineTo(X + W / 2, Y + H * 0.8); x.lineTo(X + W / 2 - W * 0.07, Y + H * 0.7); x.closePath(); x.fill(); x.fillStyle = shade(t.tie, -0.12); x.fillRect(X + W / 2 - W * 0.05, Y + H * 0.1, W * 0.1, H * 0.07); }
      }
      if (t.kind === 'camiseta' || t.kind === 'listrada' || t.kind === 'regata' || t.kind === 'xadrez') {
        x.fillStyle = shade(t.c, -0.14); x.beginPath(); x.ellipse(X + W / 2, Y, W * 0.2, H * 0.08, 0, 0, Math.PI); x.fill();
        x.fillStyle = o.skin; x.beginPath(); x.ellipse(X + W / 2, Y, W * 0.17, H * 0.06, 0, 0, Math.PI); x.fill();
      }
      if (t.kind === 'pijama') { x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(X + W / 2, Y + H * (0.2 + i * 0.2), 4, 0, 7); x.fill(); } }
      if (t.logo) { x.fillStyle = t.c3 ?? '#fff'; x.font = `bold ${W * 0.16}px "Lilita One", sans-serif`; x.textAlign = 'center'; x.fillText(t.logo, X + W / 2, Y + H * 0.5); }
    }
    if (f === 1 && t.kind === 'moletom') { x.fillStyle = shade(t.c, -0.1); x.beginPath(); x.ellipse(X + W / 2, Y, W * 0.4, H * 0.22, 0, 0, Math.PI); x.fill(); }
    x.restore();
  }
  // ----- braços (manga): curta cobre 35%, longa vai até antes da mão
  const longS = t.long ?? (t.kind === 'moletom' || t.kind === 'jaqueta' || t.kind === 'social' || t.kind === 'pijama' || t.kind === 'xadrez');
  const sleeve = t.kind === 'regata' ? 0 : longS ? 0.84 : 0.36;
  for (const p of [1, 2]) for (let f = 0; f < 6; f++) {
    const {X, Y, W, H} = R(p, f);
    x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    if (f === 4) { x.fillStyle = t.kind === 'regata' ? o.skin : t.c; x.fillRect(X, Y, W, H); }
    else if (f < 4) {
      x.fillStyle = t.c; x.fillRect(X, Y, W, H * sleeve);
      if (t.kind === 'listrada' || t.kind === 'pijama') { x.fillStyle = t.c2 ?? '#fff'; const n = 8; for (let i = 0; i < n * sleeve; i++) x.fillRect(X, Y + (i + 0.5) * (H / n), W, H / n / 2); }
      if (t.kind === 'xadrez') { x.fillStyle = t.c2 ?? '#1D3B2A'; x.globalAlpha = 0.55; for (let i = 0; i < 6; i++) { x.fillRect(X, Y + (i + 0.2) * (H * sleeve / 6), W, H / 22); x.fillRect(X + (i + 0.2) * (W / 3), Y, W / 12, H * sleeve); } x.globalAlpha = 1; }
      if (sleeve > 0) { x.fillStyle = shade(t.c, -0.1); x.fillRect(X, Y + H * sleeve - H * 0.04, W, H * 0.04); }
      fabric(x, X, Y, W, H * sleeve);
    }
    x.restore();
  }
  // ----- pernas
  const shoes = b.shoes ?? '#2B2733';
  for (const p of [3, 4]) for (let f = 0; f < 6; f++) {
    const {X, Y, W, H} = R(p, f);
    x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    const len = b.kind === 'bermuda' ? 0.5 : b.kind === 'saia' ? 0.45 : 0.86;
    if (f === 5) { x.fillStyle = shade(shoes, -0.1); x.fillRect(X, Y, W, H); x.restore(); continue; }
    if (f === 4) { x.fillStyle = b.c; x.fillRect(X, Y, W, H); x.restore(); continue; }
    x.fillStyle = b.c; x.fillRect(X, Y, W, H * len);
    if (b.kind === 'pijama' && t.c2) { x.fillStyle = t.c2; for (let i = 0; i < 7; i++) x.fillRect(X, Y + (i + 0.5) * (H * len / 7), W, H * len / 14); }
    fabric(x, X, Y, W, H * len, 0.09);
    if (b.kind === 'jeans') {
      x.strokeStyle = 'rgba(255,214,140,0.55)'; x.lineWidth = 1.5; x.setLineDash([4, 3]);
      x.beginPath(); x.moveTo(X + (f === 2 || f === 3 ? W / 2 : W * 0.08), Y); x.lineTo(X + (f === 2 || f === 3 ? W / 2 : W * 0.08), Y + H * len); x.stroke(); x.setLineDash([]);
      if (f === 0) { x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 2; x.beginPath(); x.arc(X + W * 0.15, Y, W * 0.4, 0, Math.PI / 2); x.stroke(); }
      if (f === 1) { x.strokeStyle = 'rgba(0,0,0,0.25)'; x.strokeRect(X + W * 0.2, Y + H * 0.08, W * 0.55, H * 0.14); }
    }
    if (b.kind !== 'saia') { x.fillStyle = shade(b.c, -0.08); x.fillRect(X, Y, W, H * 0.04); }
    // sapato
    x.fillStyle = shoes; x.fillRect(X, Y + H * 0.88, W, H * 0.12);
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(X, Y + H * 0.965, W, H * 0.035);
    x.restore();
  }
  // saia: pinta parte de cima do tronco não; mantém simples
  const tex = new THREE.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
};
