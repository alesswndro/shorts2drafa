// Turbo em corte (metade de trás, plano z = 0), eixo em X: turbina do escape à esquerda, compressor do ar à direita. Esquema didático.
import React, {useMemo} from 'react';
import * as THREE from 'three';

const V3 = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, V2 = (x: number, y: number) => new THREE.Vector2(x, y);
const corte = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
const acaso = (i: number, k = 1) => {const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v);};
export const XT = -0.78, XC = 0.78, RR = 0.5; // plano da turbina, do compressor e raio dos rotores
const R0 = 0.86, secao = (u: number) => 0.13 + 0.15 * u; // caracol: u 0 → 1 engrossa até a boca, que fica atrás (z < 0)
// ângulo no plano YZ: a boca do caracol fica em θ = π (z = −R). s = sentido
const ponto = (x: number, u: number, s: number, r = R0 + secao(u)) => {const a = PI - s * (1 - u) * PI * 2; return V3(x, r * Math.sin(a), r * Math.cos(a));};
/** casca do caracol, aberta do lado do rotor */
const caracol = (x: number, s: number, folga: number) => {
  const N = 140, M = 30, p: number[] = [], id: number[] = [];
  for (let i = 0; i <= N; i++) {const u = i / N, c = ponto(x, u, s), rad = V3(0, c.y, c.z).normalize(), r = secao(u) + folga; for (let j = 0; j <= M; j++) {const f = PI + 0.55 + (j / M) * (2 * PI - 1.1); p.push(c.x + r * Math.sin(f), c.y + rad.y * r * Math.cos(f), c.z + rad.z * r * Math.cos(f));}}
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const a = i * (M + 1) + j, b = a + M + 1; id.push(a, b, a + 1, b, b + 1, a + 1);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
};
/** face cortada do caracol em z = 0 (em cima e embaixo) */
const faces = (x: number, s: number) => [0.25, 0.75].map((u) => {const c = ponto(x, u, s), cima = Math.sign(c.y), r = secao(u), f = new THREE.Shape(), n = 40, a0 = -cima * PI / 2 + 0.55, a1 = a0 + 2 * PI - 1.1;
  f.absarc(0, 0, r + 0.06, a0, a1, false); f.absarc(0, 0, r, a1, a0, true); return {g: new THREE.ShapeGeometry(f, n), p: V3(x, c.y, 0.003)};});
/** pás torcidas entre o cubo e a borda. lado: −1 boca pra esquerda, 1 pra direita */
const rotor = (lado: number, pas: number, torce: number) => {
  const p: number[] = [], id: number[] = [], N = 18, M = 6, cubo = (s: number) => 0.1 + 0.36 * s ** 2.6, borda = (s: number) => 0.36 + (RR - 0.36) * s ** 3, xs = (s: number, k: number) => lado * (0.42 * (1 - s) ** 1.3 * (1 - 0.12 * k) - 0.02 + 0.11 * k * s);
  for (let b = 0; b < pas; b++) {const o = p.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {const s = i / N, k = j / M, r = cubo(s) + (Math.max(cubo(s) + 0.005, borda(s)) - cubo(s)) * k, a = (b / pas) * PI * 2 + torce * (1 - s) ** 2 * (0.6 + 0.4 * k); p.push(xs(s, k), r * Math.sin(a), r * Math.cos(a));}
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const a = o + i * (M + 1) + j, c = a + M + 1; id.push(a, c, a + 1, c, c + 1, a + 1);}}
  const pa = new THREE.BufferGeometry(); pa.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); pa.setIndex(id); pa.computeVertexNormals();
  const perf = Array.from({length: 20}, (_, i) => V2(cubo(i / 19), xs(i / 19, 0))); const corpo = new THREE.LatheGeometry([V2(0, lado * 0.44), V2(0.07, lado * 0.42), ...perf, V2(RR - 0.02, -lado * 0.03), V2(0, -lado * 0.03)], 48).rotateZ(-PI / 2);
  return {pa, corpo};
};
/** caminho de uma partícula. turbina: boca → caracol → rotor → sai pelo eixo; compressor: ao contrário */
const trilha = (x: number, s: number, lado: number, i: number) => {
  const e = (acaso(i, 5) - 0.5) * 0.9, u0 = 0.12 + 0.8 * acaso(i, 6), b = ponto(x, 1, s), pts: THREE.Vector3[] = [], boca = -s; // boca sobe ou desce em Y
  for (let k = 0; k < 4; k++) pts.push(V3(x + e * 0.3, b.y + boca * (1.5 - k * 0.42), b.z + e * 0.2));
  for (let k = 0; k <= 16; k++) {const u = 1 - (1 - u0) * (k / 16), c = ponto(x, u, s, R0 + secao(u) * (1 + 0.6 * e)); pts.push(c.setX(x + e * secao(u)));}
  const fim = pts[pts.length - 1], a0 = Math.atan2(fim.y, fim.z), r0 = Math.hypot(fim.y, fim.z);
  for (let k = 1; k <= 14; k++) {const q = k / 14, a = a0 + s * q * 3.2, r = r0 + (0.24 - r0) * Math.min(1, q * 1.15); pts.push(V3(x + lado * 0.5 * Math.max(0, q - 0.4) / 0.6, r * Math.sin(a), r * Math.cos(a)));}
  const u = pts[pts.length - 1]; for (let k = 1; k <= 4; k++) pts.push(V3(u.x + lado * 0.32 * k, u.y, u.z));
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
};
const ST = 1, SC = -1; // boca da turbina embaixo, do compressor em cima
/** giro em radianos; gas e ar: 0–1; quente: 0–1; t: segundos, vel: rapidez do fluxo */
export const TurboCorte: React.FC<{giro: number; gas: number; ar: number; quente: number; flui: number}> = ({giro, gas, ar, quente, flui}) => {
  const m = useMemo(() => {
    const S = (color: string, metalness: number, roughness: number, x = {}) => new THREE.MeshStandardMaterial({color, metalness, roughness, side: THREE.DoubleSide, ...x});
    return {ferro: S('#5b5048', 0.6, 0.55, {clippingPlanes: corte}), alu: S('#aeb5bc', 0.75, 0.38, {clippingPlanes: corte}), faceF: S('#6b4a3a', 0.3, 0.6), face: S('#5d656e', 0.35, 0.6), rt: S('#8d7a6c', 0.85, 0.35), rc: S('#dde2e6', 0.9, 0.22), eixo: S('#d3d8dd', 1, 0.2), tuboF: S('#5b5048', 0.6, 0.55, {transparent: true, opacity: 0.55, depthWrite: false}), tuboA: S('#aeb5bc', 0.7, 0.35, {transparent: true, opacity: 0.45, depthWrite: false}),
      gas: new THREE.MeshBasicMaterial({color: '#ff7a3c', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false}), ar: new THREE.MeshBasicMaterial({color: '#7FB2FF', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false})};
  }, []);
  const g = useMemo(() => {
    const lathe = (ps: [number, number][]) => new THREE.LatheGeometry(ps.map(([x, r]) => V2(r, x)), 72).rotateZ(-PI / 2);
    // bocal de cada lado, com a parede acompanhando o rotor
    const boc = (x: number, l: number): [number, number][] => [[x + l * 0.17, 0.78], [x + l * 0.17, 0.54], [x + l * 0.3, 0.42], [x + l * 0.5, 0.39], [x + l * 1.0, 0.39], [x + l * 1.0, 0.46], [x + l * 0.52, 0.46], [x + l * 0.3, 0.62], [x + l * 0.25, 0.78]];
    const cart: [number, number][] = [[XT + 0.12, 0.76], [XT + 0.12, 0.08], [XC - 0.12, 0.08], [XC - 0.12, 0.76], [XC - 0.2, 0.76], [XC - 0.26, 0.34], [XT + 0.26, 0.34], [XT + 0.2, 0.76]];
    const chapa = (ps: [number, number][]) => [1, -1].map((s) => {const f = new THREE.Shape(); ps.forEach(([x, y], i) => (i ? f.lineTo(x, s * y) : f.moveTo(x, s * y))); f.closePath(); return new THREE.ShapeGeometry(f);});
    const tubo = (x: number, s: number) => {const b = ponto(x, 1, s); return new THREE.TubeGeometry(new THREE.LineCurve3(b, V3(b.x, b.y - s * 1.3, b.z)), 4, secao(1) + 0.03, 48, false);};
    return {
      ct: caracol(XT, ST, 0.03), cc: caracol(XC, SC, 0.03), ft: faces(XT, ST), fc: faces(XC, SC), bt: lathe([...boc(XT, -1), boc(XT, -1)[0]]), bc: lathe([...boc(XC, 1), boc(XC, 1)[0]]), cart: lathe([...cart, cart[0]]),
      cbt: chapa(boc(XT, -1)), cbc: chapa(boc(XC, 1)), ccart: chapa(cart), rt: rotor(-1, 11, -1.1), rc: rotor(1, 12, 1.1), tt: tubo(XT, ST), tc: tubo(XC, SC), traco: new THREE.CapsuleGeometry(0.0125, 0.1, 4, 8),
      gas: Array.from({length: 26}, (_, i) => trilha(XT, ST, -1, i)), ar: Array.from({length: 26}, (_, i) => trilha(XC, SC, 1, i + 50)),
    };
  }, []);
  const q = new THREE.Color('#ff3c0a'); [m.ferro, m.rt, m.tuboF].forEach((x) => {x.emissive = q; x.emissiveIntensity = 0.13 * quente;});
  const up = V3(0, 1), nuvem = (cs: THREE.CatmullRomCurve3[], mat: THREE.Material, k: number, volta: boolean) => k > 0.01 && cs.flatMap((c, i) => [0, 1, 2, 3, 4].map((n) => {
    const v = (((acaso(i, 9) + n / 5 + flui) % 1) + 1) % 1, u = volta ? 1 - v : v, p = c.getPointAt(u), tg = c.getTangentAt(u), some = THREE.MathUtils.clamp((0.05 - p.z) / 0.12, 0, 1), z = k * Math.min(1, v * 10, (1 - v) * 10) * Math.max(some, Math.hypot(p.y, p.z) < 0.4 ? 0.9 : 0);
    return z > 0.03 && <mesh key={`${i}-${n}`} geometry={g.traco} material={mat} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(up, tg)} scale={z} renderOrder={5} />;
  }));
  return (
    <group>
      <mesh geometry={g.ct} material={m.ferro} /><mesh geometry={g.cc} material={m.alu} /><mesh geometry={g.bt} material={m.ferro} /><mesh geometry={g.bc} material={m.alu} /><mesh geometry={g.cart} material={m.alu} />
      {g.ft.map((f, i) => <mesh key={i} geometry={f.g} position={f.p} material={m.faceF} />)}{g.fc.map((f, i) => <mesh key={i} geometry={f.g} position={f.p} material={m.face} />)}
      {[...g.cbt].map((f, i) => <mesh key={i} geometry={f} position={[0, 0, 0.002]} material={m.faceF} />)}{[...g.cbc, ...g.ccart].map((f, i) => <mesh key={i} geometry={f} position={[0, 0, 0.002]} material={m.face} />)}
      <mesh geometry={g.tt} material={m.tuboF} renderOrder={3} /><mesh geometry={g.tc} material={m.tuboA} renderOrder={3} />
      <group rotation={[giro, 0, 0]}>
        <group position={[XT, 0, 0]}><mesh geometry={g.rt.pa} material={m.rt} /><mesh geometry={g.rt.corpo} material={m.rt} /></group><group position={[XC, 0, 0]}><mesh geometry={g.rc.pa} material={m.rc} /><mesh geometry={g.rc.corpo} material={m.rc} /></group>
        <mesh material={m.eixo} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.06, 0.06, XC - XT, 32]} /></mesh>
      </group>
      {nuvem(g.gas, m.gas, gas, false)}{nuvem(g.ar, m.ar, ar, true)}
    </group>
  );
};
