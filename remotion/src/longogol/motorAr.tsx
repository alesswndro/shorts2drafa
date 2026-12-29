// Motor boxer 1300 a ar (VW, versão do Gol de 1980) em código, em metros: 77 × 69 mm, quatro cilindros deitados, dois pra cada lado.
// Origem no centro do virabrequim, que corre em X (−X = frente do carro, lado da ventoinha). Cilindros em ±Z, +Y pra cima.
// Ventoinha axial na frente, no estilo do Porsche 911 (AutoPapo). Dutos e correia são simplificados: sem foto de referência conferida.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const PI2 = Math.PI * 2, V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), AZUL = '#7FB2FF';
const RM = 0.0345, L = 0.137, RP = 0.0385; // meio curso, biela, raio do pistão
const Z0 = 0.092, Z1 = 0.208, Z2 = 0.278; // base do cilindro, cabeçote, tampa
/** cilindros: x, lado (±Z) e fase do moente; os pares opostos chegam juntos no ponto alto */
export const CIL: {x: number; s: 1 | -1; f: number}[] = [{x: -0.077, s: 1, f: 0}, {x: -0.041, s: -1, f: Math.PI}, {x: 0.041, s: 1, f: Math.PI}, {x: 0.077, s: -1, f: 0}];
export const VENT = V3(-0.275, 0.135, 0);
const RV = 0.122;
const tubo = (ps: THREE.Vector3[], r: number, n = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), n, r, 16);

const usaGeo = () => useMemo(() => {
  // cilindro com aletas: um perfil só, girado (furo por dentro, aletas por fora)
  const pf: THREE.Vector2[] = [new THREE.Vector2(RP + 0.0004, 0), new THREE.Vector2(0.047, 0)], n = 13, h = Z1 - Z0;
  for (let i = 0; i < n; i++) {const y = 0.012 + (i / n) * (h - 0.014), e = 0.0024; pf.push(new THREE.Vector2(0.0455, y), new THREE.Vector2(0.0535, y + 0.0004), new THREE.Vector2(0.0535, y + e - 0.0004), new THREE.Vector2(0.0455, y + e));}
  pf.push(new THREE.Vector2(0.0455, h), new THREE.Vector2(RP + 0.0004, h));
  const cil = new THREE.LatheGeometry(pf, 72).toNonIndexed(); cil.computeVertexNormals(); cil.rotateX(Math.PI / 2);
  // carcaça de magnésio: perfil com barriga, extrudado em X
  const sc = new THREE.Shape(); sc.moveTo(-Z0, -0.052); sc.lineTo(-0.07, -0.088); sc.lineTo(0.07, -0.088); sc.lineTo(Z0, -0.052); sc.lineTo(Z0, 0.052); sc.quadraticCurveTo(0.06, 0.082, 0.03, 0.088); sc.lineTo(-0.03, 0.088); sc.quadraticCurveTo(-0.06, 0.082, -Z0, 0.052); sc.closePath();
  const carc = new THREE.ExtrudeGeometry(sc, {depth: 0.27, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 4, curveSegments: 16}).translate(0, 0, -0.135).rotateY(Math.PI / 2);
  const carcFio = new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(sc, {depth: 0.28, bevelEnabled: false, curveSegments: 6}).translate(0, 0, -0.14).rotateY(Math.PI / 2), 30);
  // pistão com canaletas
  const pp = [[0, 0], [RP - 0.001, 0], [RP, -0.001], [RP, -0.005], [RP - 0.002, -0.005], [RP - 0.002, -0.0068], [RP, -0.0068], [RP, -0.0105], [RP - 0.002, -0.0105], [RP - 0.002, -0.0123], [RP, -0.0123], [RP, -0.058], [RP - 0.004, -0.058], [RP - 0.004, -0.01], [0, -0.01]].map(([r, y]) => new THREE.Vector2(r, y));
  const pistao = new THREE.LatheGeometry(pp, 56).toNonIndexed(); pistao.computeVertexNormals(); pistao.rotateX(Math.PI / 2); // topo em +Z
  const cz = (r: number, l: number, k = 32) => new THREE.CylinderGeometry(r, r, l, k).rotateX(Math.PI / 2), cx = (r: number, l: number, k = 40) => new THREE.CylinderGeometry(r, r, l, k).rotateZ(Math.PI / 2);
  // cabeçote: aletas horizontais empilhadas num corpo
  const tampaV = new RoundedBoxGeometry(0.218, 0.092, 0.04, 6, 0.014);
  // telhado de chapa que guia o ar por cima dos cilindros
  const linha: [number, number][] = [[-0.29, -0.01], [-0.29, 0.085]]; for (let i = 0; i <= 8; i++) {const a = Math.PI - (i / 8) * (Math.PI / 2); linha.push([-0.255 + 0.035 * Math.cos(a), 0.085 + 0.035 * Math.sin(a)]);} for (let i = 0; i <= 8; i++) {const a = Math.PI / 2 - (i / 8) * (Math.PI / 2); linha.push([0.255 + 0.035 * Math.cos(a), 0.085 + 0.035 * Math.sin(a)]);} linha.push([0.29, -0.01]);
  const st = new THREE.Shape(); linha.forEach(([z, y], i) => (i ? st.lineTo(z, y) : st.moveTo(z, y))); [...linha].reverse().forEach(([z, y]) => st.lineTo(z * 0.992, y - (Math.abs(z) < 0.28 ? 0.0025 : 0))); st.closePath();
  const telhado = new THREE.ExtrudeGeometry(st, {depth: 0.3, bevelEnabled: false}).translate(0, 0, -0.15).rotateY(-Math.PI / 2).translate(0.005, 0, 0);
  // garganta: do anel redondo da ventoinha até a boca larga do telhado
  const N = 96, M = 14, vs: number[] = [], id: number[] = [];
  for (let j = 0; j <= M; j++) {const u = j / M, k = u * u * (3 - 2 * u); for (let i = 0; i <= N; i++) {
    const a = (i / N) * PI2, c = Math.cos(a), s = Math.sin(a), q = Math.min(0.288 / Math.max(1e-4, Math.abs(c)), 0.05 / Math.max(1e-4, Math.abs(s)));
    const pz = RV * c, py = VENT.y + RV * s, rz = c * q, ry = 0.068 + s * q; vs.push(VENT.x + 0.035 + u * 0.09, py + (ry - py) * k, pz + (rz - pz) * k);
  }}
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {const a = j * (N + 1) + i, b = a + N + 1; id.push(a, b, a + 1, a + 1, b, b + 1);}
  const garganta = new THREE.BufferGeometry(); garganta.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); garganta.setIndex(id); garganta.computeVertexNormals();
  const anel = new THREE.LatheGeometry([[RV, -0.035], [RV + 0.012, -0.043], [RV + 0.014, -0.036], [RV + 0.004, -0.028], [RV + 0.004, 0.035], [RV, 0.035], [RV, -0.035]].map(([r, y]) => new THREE.Vector2(r, y)), 96).rotateZ(-Math.PI / 2);
  // pá torcida
  const pa = new THREE.BoxGeometry(0.0028, RV - 0.05, 0.05, 1, 14, 8), P = pa.attributes.position;
  for (let i = 0; i < P.count; i++) {const y = P.getY(i) + (RV - 0.05) / 2, k = y / (RV - 0.05), a = 0.75 + 0.45 * k, z = P.getZ(i) * (0.8 + 0.35 * k), x = P.getX(i) + 14 * z * z * 0.18; P.setXYZ(i, x * Math.cos(a) + z * Math.sin(a), 0.046 + y, -x * Math.sin(a) + z * Math.cos(a));}
  pa.computeVertexNormals();
  // correia: polia do virabrequim até a da ventoinha
  const cp = new THREE.CurvePath<THREE.Vector3>(), r1 = 0.052, r2 = 0.036, H = VENT.y, bx = -0.2, al = Math.asin((r1 - r2) / H);
  const arco = (y: number, r: number, a0: number, a1: number) => Array.from({length: 25}, (_, i) => {const a = a0 + (a1 - a0) * (i / 24); return V3(bx, y + r * Math.sin(a), r * Math.cos(a));});
  const pts = [...arco(H, r2, al, Math.PI - al), ...arco(0, r1, Math.PI - al, PI2 + al)]; pts.forEach((p, i) => cp.add(new THREE.LineCurve3(p, pts[(i + 1) % pts.length])));
  const correia = new THREE.TubeGeometry(cp as unknown as THREE.Curve<THREE.Vector3>, 260, 0.0052, 8, true);
  // um carburador no meio, tubo comprido até os dois lados
  const adm = [1, -1].map((s) => tubo([V3(0.02, 0.185, 0), V3(0.02, 0.166, s * 0.05), V3(0.012, 0.152, s * 0.13), V3(0, 0.14, s * 0.21), V3(0, 0.1, s * 0.243), V3(0, 0.045, s * 0.243)], 0.0135, 70));
  const esc = CIL.map((c) => tubo([V3(c.x + (c.x > 0 ? 0.018 : -0.018), -0.03, c.s * 0.243), V3(c.x + (c.x > 0 ? 0.02 : -0.02), -0.09, c.s * 0.243), V3(c.x * 0.7 + 0.04, -0.135, c.s * 0.215), V3(0.16, -0.142, c.s * 0.16), V3(0.25, -0.142, c.s * 0.06)], 0.0155, 70));
  const varetas = CIL.flatMap((c) => [-0.021, 0.021].map((d) => ({p: V3(c.x + d, -0.056, c.s * (Z0 + Z1) / 2 + c.s * 0.004)})));
  // caminho do ar: entra pela ventoinha, abre pros dois lados, desce entre as aletas e sai quente embaixo
  const ar: THREE.CatmullRomCurve3[] = [];
  CIL.forEach((c) => [0.115, 0.15, 0.185, 0.24].forEach((z, k) => [-1, 1].forEach((l) => {
    const a = k * 1.7 + c.x * 40 + l, r = 0.055 + 0.018 * (k % 3), y0 = VENT.y + r * Math.sin(a), z0 = r * Math.cos(a), xx = c.x + l * 0.05;
    ar.push(new THREE.CatmullRomCurve3([V3(-0.68, y0 * 1.1, z0 * 1.7), V3(-0.42, y0, z0 * 1.15), V3(-0.27, y0, z0), V3(-0.17, 0.095, c.s * z * 0.6), V3(xx * 0.9 - 0.01, 0.088, c.s * z), V3(xx, 0.045, c.s * z), V3(xx + l * 0.006, 0, c.s * z), V3(xx, -0.05, c.s * z), V3(xx, -0.15, c.s * z * 1.05), V3(xx + 0.03, -0.29, c.s * z * 1.2)]));
  })));
  return {cil, carc, carcFio, pistao, tampaV, telhado, garganta, anel, pa, correia, adm, esc, varetas, ar, munhao: cx(0.026, 0.022), moente: cx(0.024, 0.026), braco: new RoundedBoxGeometry(0.009, 0.098, 0.052, 4, 0.008).translate(0, 0.004, 0), pino: cx(0.011, 0.062, 24),
    haste: new RoundedBoxGeometry(0.011, 0.02, L - 0.05, 4, 0.004).translate(0, 0, L / 2), pe: cx(0.034, 0.02), cab: cx(0.0165, 0.022), vareta: cz(0.0075, Z1 - Z0 + 0.012, 20), poliaV: cx(0.052, 0.016), poliaB: cx(0.036, 0.016), cubo: new THREE.SphereGeometry(0.046, 40, 24, 0, PI2, 0, Math.PI / 2).rotateZ(Math.PI / 2), eixo: cx(0.012, 0.1), volante: cx(0.135, 0.018, 80), aletaC: new RoundedBoxGeometry(0.226, 0.0026, Z2 - Z1, 2, 0.001), corpoC: new RoundedBoxGeometry(0.2, 0.086, Z2 - Z1, 4, 0.006),
    traco: new THREE.CapsuleGeometry(0.0021, 0.026, 4, 8), filtro: new THREE.CylinderGeometry(0.088, 0.088, 0.05, 72), filtroT: new THREE.CylinderGeometry(0.082, 0.09, 0.012, 72)};
}, []);

export type EstadoAr = {ang: number; vidro: number; capa: number; ar: number; quente: number; vento: number; diam?: number};
/** vidro: raio-x da carcaça e dos cilindros; capa: 1 = chapa sólida, 0 = transparente; ar: 0–1 fluxo visível; quente: 0–1; vento: fase do fluxo; diam: diâmetro em relação ao 1300 (1600 = 85,5/77) */
export const MotorAr: React.FC<{e: EstadoAr; so3d?: boolean}> = ({e}) => {
  const g = usaGeo(), d = e.diam ?? 1;
  const m = useMemo(() => {
    const S = (color: string, metalness: number, roughness: number, x = {}) => new THREE.MeshStandardMaterial({color, metalness, roughness, side: THREE.DoubleSide, ...x});
    const frio = new THREE.Color('#7FB2FF'), quente = new THREE.Color('#FF5A36');
    return {mag: S('#8d9296', 0.7, 0.52, {transparent: true}), ferro: S('#6d7277', 0.8, 0.42, {transparent: true, emissive: '#ff4a12', emissiveIntensity: 0}), alu: S('#a9afb5', 0.8, 0.4, {transparent: true, emissive: '#ff4a12', emissiveIntensity: 0}), aluF: S('#a9afb5', 0.8, 0.4), tampa: S('#17191c', 0.4, 0.38), chapa: S('#15171a', 0.45, 0.4, {transparent: true}), aco: S('#cdd3d9', 1, 0.25), forja: S('#8e959c', 0.8, 0.48), pistao: S('#d3d8dd', 0.85, 0.3),
      tubo: S('#c3c9cf', 0.95, 0.28), escape: S('#5e5047', 0.75, 0.55, {emissive: '#ff4a12', emissiveIntensity: 0}), borr: S('#1d1f22', 0.05, 0.75), pa: S('#c2c7cc', 0.7, 0.35), preto: S('#0f1113', 0.3, 0.45), latao: S('#b8a06a', 0.8, 0.4),
      ar: Array.from({length: 12}, (_, i) => new THREE.MeshBasicMaterial({color: frio.clone().lerp(quente, Math.min(1, Math.max(0, (i / 11 - 0.42) / 0.3))), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending}))};
  }, []);
  const vid = (k: THREE.MeshStandardMaterial, v: number, q: number) => {k.opacity = 1 - q * v; k.depthWrite = v < 0.5;};
  vid(m.mag, e.vidro, 0.9); vid(m.ferro, e.vidro, 0.8); vid(m.chapa, 1 - e.capa, 0.94); m.ferro.emissiveIntensity = 0.34 * e.quente; m.alu.emissiveIntensity = 0.1 * e.quente; m.escape.emissiveIntensity = 0.04 * e.quente;
  const up = V3(0, 1, 0);
  return (
    <group>
      <mesh geometry={g.carc} material={m.mag} renderOrder={e.vidro > 0.5 ? 5 : 0} />
      {e.vidro > 0.02 && <lineSegments geometry={g.carcFio}><lineBasicMaterial color={AZUL} transparent opacity={0.7 * e.vidro} depthWrite={false} /></lineSegments>}
      {/* emenda das duas metades da carcaça, nervuras e parafusos */}
      <mesh material={m.mag} position={[0, 0.093, 0]}><boxGeometry args={[0.272, 0.012, 0.009]} /></mesh>
      {[-0.115, -0.06, 0.06, 0.115].map((x) => <React.Fragment key={x}><mesh material={m.aco} position={[x, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.005, 0.005, 0.02, 6]} /></mesh>{[1, -1].map((s) => <mesh key={s} material={m.mag} position={[x, 0.072, s * 0.062]} rotation={[s * 0.52, 0, 0]}><boxGeometry args={[0.006, 0.012, 0.062]} /></mesh>)}</React.Fragment>)}
      {[1, -1].map((s) => <mesh key={s} material={m.mag} position={[0, -0.07, s * 0.083]} rotation={[-s * 0.55, 0, 0]}><boxGeometry args={[0.25, 0.006, 0.02]} /></mesh>)}
      {[-0.11, 0, 0.11].map((x) => <mesh key={x} geometry={g.munhao} material={m.aco} position={[x, 0, 0]} />)}
      {CIL.map((c, i) => {
        const th = e.ang + c.f, py = RM * Math.sin(th), pz = RM * Math.cos(th), zp = pz + c.s * Math.sqrt(L * L - py * py), a = Math.atan2(py, zp - pz);
        return (
          <group key={i} position={[c.x, 0, 0]}>
            <group rotation={[-th, 0, 0]}><mesh geometry={g.moente} material={m.aco} position={[0, 0, RM]} />{[-0.017, 0.017].map((d) => <mesh key={d} geometry={g.braco} material={m.forja} position={[d, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} />)}</group>
            <group position={[0, py, pz]} rotation={[a, 0, 0]}><mesh geometry={g.pe} material={m.forja} /><mesh geometry={g.haste} material={m.forja} /><mesh geometry={g.cab} material={m.forja} position={[0, 0, L]} /></group>
            <mesh geometry={g.pino} material={m.aco} position={[0, 0, zp]} />
            <mesh geometry={g.pistao} material={m.pistao} scale={[d, d, 1]} position={[0, 0, zp + c.s * 0.034]} rotation={[c.s > 0 ? 0 : Math.PI, 0, 0]} />
            <mesh geometry={g.cil} material={m.ferro} scale={[d, d, 1]} position={[0, 0, c.s * Z0]} rotation={[c.s > 0 ? 0 : Math.PI, 0, 0]} renderOrder={e.vidro > 0.5 ? 6 : 0} />
          </group>
        );
      })}
      {([1, -1] as const).map((s) => {const cx = s > 0 ? -0.018 : 0.018; return (
        <group key={s} position={[cx, 0, 0]}>
          <mesh geometry={g.corpoC} material={m.alu} position={[0, 0, s * (Z1 + Z2) / 2]} />
          {Array.from({length: 13}, (_, i) => <mesh key={i} geometry={g.aletaC} material={m.alu} position={[0, -0.05 + i * 0.0083, s * (Z1 + Z2) / 2]} />)}
          <mesh geometry={g.tampaV} material={m.tampa} position={[0, 0, s * (Z2 + 0.019)]} />
          <mesh material={m.aco} position={[0, 0.0, s * (Z2 + 0.0405)]}><boxGeometry args={[0.008, 0.1, 0.004]} /></mesh>
          {[-0.056, 0.056].map((x) => <mesh key={x} material={m.preto} position={[x, 0.052, s * 0.236]} rotation={[s * 0.5, 0, 0]}><cylinderGeometry args={[0.0075, 0.0085, 0.05, 20]} /></mesh>)}
        </group>);})}
      {g.varetas.map((v, i) => <mesh key={i} geometry={g.vareta} material={m.tubo} position={v.p} />)}
      {g.adm.map((t, i) => <mesh key={i} geometry={t} material={m.tubo} />)}{g.esc.map((t, i) => <mesh key={i} geometry={t} material={m.escape} />)}
      <mesh material={m.escape} position={[0.31, -0.142, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.045, 0.2, 12, 40]} /></mesh>
      {/* carburador e panela do filtro */}
      <group position={[0.02, 0.178, 0]}><mesh material={m.aluF} position={[0, 0.026, 0]}><boxGeometry args={[0.058, 0.042, 0.052]} /></mesh><mesh material={m.latao} position={[0.034, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.009, 0.009, 0.014, 6]} /></mesh><mesh material={m.aluF} position={[0, 0.056, 0]}><cylinderGeometry args={[0.028, 0.03, 0.03, 40]} /></mesh><mesh geometry={g.filtro} material={m.preto} position={[0, 0.088, 0]} /><mesh geometry={g.filtroT} material={m.tampa} position={[0, 0.117, 0]} /><mesh material={m.aco} position={[0, 0.127, 0]}><cylinderGeometry args={[0.007, 0.007, 0.012, 6]} /></mesh></group>
      <mesh material={m.preto} position={[-0.112, 0.118, 0]}><cylinderGeometry args={[0.022, 0.018, 0.06, 32]} /></mesh>
      {/* volante, polias, correia e ventoinha */}
      <group position={[0.155, 0, 0]} rotation={[-e.ang, 0, 0]}><mesh geometry={g.volante} material={m.forja} />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={m.preto} position={[0.01, 0.09 * Math.cos((i / 5) * PI2), 0.09 * Math.sin((i / 5) * PI2)]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.004, 24]} /></mesh>)}</group>
      <mesh geometry={g.eixo} material={m.aco} position={[-0.17, 0, 0]} /><group position={[-0.2, 0, 0]} rotation={[-e.ang, 0, 0]}><mesh geometry={g.poliaV} material={m.forja} />{[0, 1, 2].map((i) => <mesh key={i} material={m.preto} position={[-0.007, 0.032 * Math.cos((i / 3) * PI2), 0.032 * Math.sin((i / 3) * PI2)]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 0.004, 20]} /></mesh>)}</group>
      <mesh geometry={g.correia} material={m.borr} /><mesh geometry={g.poliaB} material={m.forja} position={[-0.2, VENT.y, 0]} /><mesh geometry={g.eixo} material={m.aco} position={[-0.235, VENT.y, 0]} />
      <group position={VENT}>
        <mesh geometry={g.anel} material={m.aluF} />
        <group rotation={[-e.ang * 1.44, 0, 0]}><mesh geometry={g.cubo} material={m.pa} position={[-0.018, 0, 0]} />{Array.from({length: 11}, (_, i) => <group key={i} rotation={[(i / 11) * PI2, 0, 0]}><mesh geometry={g.pa} material={m.pa} /></group>)}</group>
      </group>
      <mesh geometry={g.garganta} material={m.chapa} renderOrder={7} /><mesh geometry={g.telhado} material={m.chapa} renderOrder={7} />
      {/* ar */}
      {e.ar > 0.01 && g.ar.flatMap((c, i) => Array.from({length: 7}, (_, k) => {
        const u = (((k / 7 + i * 0.137 + e.vento) % 1) + 1) % 1, p = c.getPointAt(u), t = c.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(up, t), z = Math.min(1, u * 8, (1 - u) * 5) * e.ar;
        return <mesh key={`${i}-${k}`} geometry={g.traco} material={m.ar[Math.min(11, Math.floor(u * 12))]} position={p} quaternion={q} scale={[z, z * 1.25, z]} renderOrder={9} />;
      }))}
    </group>
  );
};
