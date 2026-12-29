// Motor AP (EA827) 2.0 8V em código, em metros e na escala real. Mesmo diâmetro e curso do EA888 (82,5 × 92,8), então
// pistões, bielas, virabrequim e volante vêm de lá; bloco, cabeçote, comando, correia, distribuidor e coletores são do AP.
// Origem no centro do virabrequim, que corre em X (−X = correia, frente do carro; +X = volante). Cilindros em +Y.
// Admissão e escape do MESMO lado (−Z, direita do carro); velas e distribuidor do outro (+Z, esquerda).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Turbo} from '../rx7/motor';
import {AZUL, cinematica, DECK, DIAM, PASSO, RM, usaGeo as geoBase, XS} from '../ea888/motor';

export {AZUL, DECK, XS};
const PI2 = Math.PI * 2, V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const LARG = 0.158, COMP = 4 * PASSO + 0.062, BAIXO = -0.075, CAB = 0.092, LC = 0.132; // bloco e cabeçote
export const EIXO_COM = DECK + 0.112; // altura do comando
const XC = -COMP / 2 - 0.022; // plano da correia
export const CORREIA_X = XC;
const VX = 0.0195; // distância das válvulas ao centro do cilindro
// ordem real das 8 válvulas, da correia pro volante: E A E A A E A E
const ESC = [-1, -1, 1, 1];
const DEF = [0, 540, 180, 360].map((g) => (g * Math.PI) / 180); // ordem de ignição 1-3-4-2
const mod = (a: number, m: number) => ((a % m) + m) % m;
/** quanto a válvula está aberta (0–1) no ângulo do virabrequim */
const abertura = (ang: number, i: number, escape: boolean) => {
  const c = DEF[i] + ((escape ? -110 : 110) * Math.PI) / 180, d = mod(ang - c + PI2, 2 * PI2) - PI2, m = (125 * Math.PI) / 180;
  return Math.abs(d) < m ? Math.cos((d / m) * (Math.PI / 2)) ** 2 : 0;
};
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const tubo = (ps: THREE.Vector3[], r: number, n = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), n, r, 16);
const R_VIRA = 0.029, R_COM = 0.058, R_INT = 0.046;
const POL: [number, number, number][] = [[0, 0, R_VIRA], [0.092, 0.072, R_INT], [EIXO_COM, 0, R_COM]]; // y, z, raio

// polia dentada vazada (raios), no plano YZ
const polia = (R: number, n: number, raios: number, larg = 0.02) => {
  const s = new THREE.Shape();
  for (let i = 0; i < n; i++) [[0, R - 0.0022], [0.18, R], [0.55, R], [0.73, R - 0.0022]].forEach(([f, r], j) => {const a = ((i + f) / n) * PI2; if (i + j) s.lineTo(r * Math.cos(a), r * Math.sin(a)); else s.moveTo(r, 0);});
  s.closePath();
  for (let k = 0; k < raios; k++) {
    const a0 = (k / raios) * PI2 + 0.2, a1 = ((k + 1) / raios) * PI2 - 0.2, h = new THREE.Path();
    h.absarc(0, 0, R * 0.76, a0, a1, false); h.absarc(0, 0, R * 0.4, a1 - 0.12, a0 + 0.12, true); h.closePath(); s.holes.push(h);
  }
  return new THREE.ExtrudeGeometry(s, {depth: larg, bevelEnabled: false, curveSegments: 40}).translate(0, 0, -larg / 2).rotateY(Math.PI / 2);
};

const usaAP = () => {
  const b = geoBase();
  const g = useMemo(() => {
    // bloco de ferro
    const sb = new THREE.Shape(), x = COMP / 2, z = LARG / 2, q = 0.014;
    sb.moveTo(-x + q, -z); sb.lineTo(x - q, -z); sb.quadraticCurveTo(x, -z, x, -z + q); sb.lineTo(x, z - q); sb.quadraticCurveTo(x, z, x - q, z); sb.lineTo(-x + q, z); sb.quadraticCurveTo(-x, z, -x, z - q); sb.lineTo(-x, -z + q); sb.quadraticCurveTo(-x, -z, -x + q, -z);
    XS.forEach((c) => sb.holes.push(new THREE.Path().absarc(c, 0, DIAM / 2, 0, PI2, true)));
    const bloco = new THREE.ExtrudeGeometry(sb, {depth: DECK - BAIXO, bevelEnabled: false, curveSegments: 48}).rotateX(-Math.PI / 2).translate(0, BAIXO, 0);
    const caixa = (w: number, h: number, d: number, y: number, r = 0.008) => new RoundedBoxGeometry(w, h, d, 4, r).translate(0, y, 0);
    const fio = (geo: THREE.BufferGeometry) => new THREE.EdgesGeometry(geo, 25);
    const contorno = fio(new THREE.BoxGeometry(COMP, DECK - BAIXO, LARG).translate(0, (DECK + BAIXO) / 2, 0));
    const cabecote = caixa(COMP, CAB, LC, DECK + CAB / 2), cabFio = fio(new THREE.BoxGeometry(COMP, CAB, LC).translate(0, DECK + CAB / 2, 0));
    // tampa de válvulas: perfil estampado (base larga, topo arredondado) ao longo de X
    const st = new THREE.Shape(); st.moveTo(-0.062, 0); st.lineTo(0.062, 0); st.lineTo(0.062, 0.006); st.lineTo(0.053, 0.01); st.lineTo(0.049, 0.044); st.quadraticCurveTo(0.047, 0.062, 0.03, 0.064); st.lineTo(-0.03, 0.064); st.quadraticCurveTo(-0.047, 0.062, -0.049, 0.044); st.lineTo(-0.053, 0.01); st.lineTo(-0.062, 0.006); st.closePath();
    const lt = COMP - 0.012, tampa = new THREE.ExtrudeGeometry(st, {depth: lt - 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 4, curveSegments: 16}).translate(0, 0, -(lt - 0.008) / 2).rotateY(Math.PI / 2).translate(0, DECK + CAB + 0.002, 0);
    // cárter: raso na frente, fundo atrás
    const sc = new THREE.Shape(); sc.moveTo(-x + 0.004, 0); sc.lineTo(x - 0.004, 0); sc.lineTo(x - 0.012, -0.1); sc.quadraticCurveTo(x - 0.016, -0.112, x - 0.03, -0.112); sc.lineTo(0.03, -0.112); sc.quadraticCurveTo(0.01, -0.112, 0, -0.098); sc.lineTo(-0.035, -0.052); sc.lineTo(-x + 0.012, -0.044); sc.closePath();
    const carter = new THREE.ExtrudeGeometry(sc, {depth: LARG - 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.005, bevelSegments: 3}).translate(0, BAIXO - 0.006, -(LARG - 0.018) / 2);
    const aba = caixa(COMP + 0.008, 0.007, LARG + 0.016, BAIXO, 0.003);
    // came: círculo de base + ressalto pra +Y
    const sl = new THREE.Shape(); for (let i = 0; i <= 90; i++) {const a = (i / 90) * PI2, d = Math.abs(mod(a - Math.PI / 2 + Math.PI, PI2) - Math.PI), r = 0.017 + (d < 1.09 ? 0.0105 * Math.cos((d / 1.09) * (Math.PI / 2)) ** 2 : 0); if (i) sl.lineTo(r * Math.cos(a), r * Math.sin(a)); else sl.moveTo(r, 0);}
    const came = new THREE.ExtrudeGeometry(sl, {depth: 0.015, bevelEnabled: false}).translate(0, 0, -0.0075).rotateY(Math.PI / 2);
    // mola da válvula
    const pm: THREE.Vector3[] = []; for (let i = 0; i <= 110; i++) {const a = (i / 110) * PI2 * 5.5; pm.push(V3(0.0118 * Math.cos(a), (i / 110) * 0.036, 0.0118 * Math.sin(a)));}
    const mola = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pm), 220, 0.0018, 8);
    // correia: casco convexo das 3 polias
    const pts: THREE.Vector2[] = []; POL.forEach(([y, zz, R]) => {for (let i = 0; i < 120; i++) {const a = (i / 120) * PI2; pts.push(new THREE.Vector2(zz + (R + 0.0012) * Math.cos(a), y + (R + 0.0012) * Math.sin(a)));}});
    pts.sort((p, r) => p.x - r.x || p.y - r.y);
    const cr = (o: THREE.Vector2, a: THREE.Vector2, c: THREE.Vector2) => (a.x - o.x) * (c.y - o.y) - (a.y - o.y) * (c.x - o.x), meia = (ps: THREE.Vector2[]) => {const h: THREE.Vector2[] = []; ps.forEach((p) => {while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p);}); return h.slice(0, -1);};
    const casco = meia(pts).concat(meia([...pts].reverse()));
    const path = new THREE.CurvePath<THREE.Vector3>(); casco.forEach((p, i) => {const n = casco[(i + 1) % casco.length]; path.add(new THREE.LineCurve3(V3(0, p.y, p.x), V3(0, n.y, n.x)));});
    const compr = path.getLength(), N = 420, P: THREE.Vector3[] = [], Tg: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {P.push(path.getPointAt(i / N)); }
    for (let i = 0; i < N; i++) Tg.push(P[(i + 1) % N].clone().sub(P[(i + N - 1) % N]).normalize());
    const fora = (i: number) => V3(0, -Tg[i].z, Tg[i].y); // normal pra fora (o casco é anti-horário em z,y)
    const L2 = 0.0095, E = 0.0032, vs: number[] = [], us: number[] = [], id: number[] = [];
    for (let i = 0; i <= N; i++) {const p = P[i % N], n = fora(i % N), o = p.clone().addScaledVector(n, E); [[p, -L2], [o, -L2], [o, -L2], [o, L2], [o, L2], [p, L2], [p, L2], [p, -L2]].forEach(([v, l], k) => {const w = v as THREE.Vector3; vs.push(XC + (l as number), w.y, w.z); us.push(i / N, k / 7);});}
    for (let i = 0; i < N; i++) for (let k = 0; k < 8; k += 2) {const a = i * 8 + k, c = a + 8; id.push(a, a + 1, c, a + 1, c + 1, c);}
    const correia = new THREE.BufferGeometry(); correia.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); correia.setAttribute('uv', new THREE.Float32BufferAttribute(us, 2)); correia.setIndex(id); correia.computeVertexNormals();
    const noPonto = (u: number) => {const f = mod(u, 1) * N, i = Math.floor(f) % N; return {p: P[i].clone().lerp(P[(i + 1) % N], f - Math.floor(f)), t: Tg[i], n: fora(i)};};
    // coletores: 4 saídas de escape (embaixo) e 4 de admissão (em cima), todas em −Z
    const zc = -LC / 2, junta = V3(0.0, DECK - 0.085, zc - 0.075);
    const escape = XS.map((c, i) => {const e = c + ESC[i] * VX; return tubo([V3(e, DECK + 0.034, zc + 0.01), V3(e, DECK + 0.03, zc - 0.03), V3(e * 0.8, DECK - 0.005, zc - 0.062), V3(e * 0.32, DECK - 0.055, zc - 0.074), junta.clone()], 0.0165);});
    const descida = tubo([junta.clone(), V3(0.01, DECK - 0.15, zc - 0.078), V3(0.05, 0.0, zc - 0.07), V3(0.13, -0.1, zc - 0.05), V3(0.26, -0.13, zc - 0.03)], 0.022);
    const yP = DECK + 0.135, zP = zc - 0.125;
    const admissao = XS.map((c, i) => {const a = c - ESC[i] * VX; return tubo([V3(a, DECK + 0.058, zc + 0.01), V3(a, DECK + 0.066, zc - 0.035), V3(c, DECK + 0.085, zc - 0.085), V3(c, yP - 0.012, zP)], 0.0165);});
    const plenum = new THREE.CapsuleGeometry(0.036, COMP - 0.12, 12, 40).rotateZ(Math.PI / 2).translate(0, yP, zP);
    const bico = XS.map((c, i) => V3(c - ESC[i] * VX, DECK + 0.075, zc - 0.03));
    const pressao = tubo([junta.clone().add(V3(-0.055, -0.005, -0.09)), junta.clone().add(V3(-0.13, 0.0, -0.105)), V3(-COMP / 2 - 0.05, DECK - 0.03, zP - 0.02), V3(-COMP / 2 - 0.075, yP - 0.04, zP), V3(-COMP / 2 - 0.045, yP, zP), V3(-COMP / 2, yP, zP)], 0.021, 80);
    // velas e cabos até o distribuidor
    const vela = XS.map((c) => V3(c, DECK + 0.042, LC / 2 + 0.004)), dist = V3(0.05, 0.215, LARG / 2 + 0.058);
    const cabos = XS.map((c, i) => {const v = vela[i], a = (i / 4) * PI2 + 0.4, t = dist.clone().add(V3(0.02 * Math.cos(a), 0.066, 0.02 * Math.sin(a))); return tubo([v.clone().add(V3(0, 0.022, 0.05)), v.clone().add(V3(0, 0.06, 0.066)), V3(c * 0.72 + 0.014, DECK + CAB + 0.03, LC / 2 + 0.03 + i * 0.004), V3(t.x * 0.7 + c * 0.2, DECK + CAB + 0.012, dist.z + 0.012), t.clone().add(V3(0, 0.03, 0)), t], 0.0036, 80);});
    const cilX = (R: number, l: number, n = 40) => new THREE.CylinderGeometry(R, R, l, n).rotateZ(Math.PI / 2);
    const dv = V3(0, 0, 0);
    return {bloco, contorno, cabecote, cabFio, tampa, carter, aba, came, mola, correia, compr, noPonto, escape, descida, junta, pressao, admissao, plenum, yP, zP, bico, vela, dist, cabos, dv,
      pCom: polia(R_COM, 44, 5), pVira: polia(R_VIRA, 22, 0), pInt: polia(R_INT, 35, 4), tensor: cilX(0.026, 0.021), eixo: cilX(0.013, COMP + 0.02, 28), mancal: cilX(0.0165, 0.016), cubo: cilX(0.013, 0.03), paraf: cilX(0.0085, 0.012, 6),
      flauta: cilX(0.0085, 0.3), filtro: new THREE.CylinderGeometry(0.038, 0.038, 0.095, 40)};
  }, []);
  return {...b, ...g};
};

/** como o motor aparece: 0 = sólido, 1 = raio-x; turbo e bicos: 0 = fora, 1 = encaixados */
export type EstadoAP = {ang: number; blocoVidro: number; cabVidro: number; turbo: number; inj: number; quente: number; gasta: number; spray?: number; carro?: boolean; giroTurbo?: number};
export const PADRAO = (ang: number, x: Partial<EstadoAP> = {}): EstadoAP => ({ang, blocoVidro: 0, cabVidro: 0, turbo: 0, inj: 1, quente: 0, gasta: 0, ...x});

const usaMat = () => useMemo(() => {
  const S = (color: string, metalness: number, roughness: number, x = {}) => new THREE.MeshStandardMaterial({color, metalness, roughness, side: THREE.DoubleSide, ...x});
  return {aco: S('#cdd3d9', 1, 0.27), forja: S('#8e959c', 0.8, 0.5), escuro: S('#6a7178', 0.85, 0.45), ferro: S('#3d4247', 0.7, 0.55, {transparent: true}), alu: S('#a9afb5', 0.8, 0.45, {transparent: true}), tampa: S('#15171a', 0.35, 0.42, {transparent: true}), chapa: S('#1c1f23', 0.6, 0.5, {transparent: true}),
    borracha: S('#2b2d30', 0.05, 0.7), polia: S('#7d848b', 0.6, 0.6), preto: S('#0f1113', 0.2, 0.5), adm: S('#b4babf', 0.75, 0.42, {transparent: true}), jato: new THREE.MeshBasicMaterial({color: '#ffb27a', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide}), fund: S('#5b4a40', 0.75, 0.6, {emissive: '#ff4a12', emissiveIntensity: 0}), pistao: S('#cfd4d9', 0.85, 0.32), adv: S('#a9c6f5', 0.9, 0.3), escv: S('#d99a72', 0.9, 0.35), mola: S('#dfe4e9', 1, 0.3), vela: S('#e9e6df', 0.05, 0.4), filtro: S('#23272c', 0.3, 0.4, {transparent: true}), acFe: S('#3d4247', 0.7, 0.55, {transparent: true}), acEs: S('#6a7178', 0.85, 0.45, {transparent: true}), acAl: S('#a9afb5', 0.8, 0.45, {transparent: true}), acPr: S('#0f1113', 0.2, 0.5, {transparent: true}), racha: new THREE.MeshBasicMaterial({color: '#000'}), fiapo: S('#4a4844', 0, 0.9)};
}, []);

export const MotorAP: React.FC<{e: EstadoAP}> = ({e}) => {
  const g = usaAP(), m = usaMat(), vb = e.blocoVidro, vc = e.cabVidro, came = e.ang / 2;
  const vidro = (k: THREE.MeshStandardMaterial, v: number, q = 0.9) => {k.opacity = 1 - q * v; k.depthWrite = v < 0.5;};
  vidro(m.ferro, vb); vidro(m.chapa, vb); [m.acFe, m.acEs, m.acAl, m.acPr, m.filtro].forEach((k) => {vidro(k, vb, 0.93); k.visible = vb < 0.98;}); vidro(m.alu, vc); vidro(m.tampa, vc, 0.88); vidro(m.adm, e.spray ?? 0, 0.8); m.fund.emissiveIntensity = 0.55 * e.quente;
  const kt = ease(e.turbo), ki = ease(e.inj), xs5 = [-2, -1, 0, 1, 2];
  const linha = (geo: THREE.BufferGeometry, v: number) => <lineSegments geometry={geo} visible={v > 0.02}><lineBasicMaterial color={AZUL} transparent opacity={0.85 * v} depthWrite={false} /></lineSegments>;
  const avanco = (e.ang * R_VIRA) / g.compr, nd = 118;
  return (
    <group>
      {/* bloco, cárter e contorno do raio-x */}
      <mesh geometry={g.bloco} material={m.ferro} renderOrder={vb > 0.5 ? 5 : 0} />
      <mesh geometry={g.aba} material={m.ferro} /><mesh geometry={g.carter} material={m.chapa} renderOrder={vb > 0.5 ? 5 : 0} />
      {linha(g.contorno, vb)}
      {xs5.map((k) => <mesh key={k} geometry={g.nervura} material={m.ferro} position={[k * PASSO, DECK / 2 + BAIXO / 2 - 0.02, -LARG / 2 - 0.003]} scale={[1, 0.85, 1]} />)}
      {vb > 0.3 && XS.map((x) => <mesh key={x} geometry={g.aro} position={[x, DECK + 0.001, 0]}><meshBasicMaterial color="#fff" transparent opacity={vb * 0.8} /></mesh>)}
      {/* virabrequim, volante, pistões e bielas */}
      {xs5.map((k) => <mesh key={k} geometry={g.munhao} material={m.aco} position={[k * PASSO, 0, 0]} />)}
      {XS.map((x, i) => {
        const {my, mz, py, phi, th} = cinematica(i, e.ang);
        return (
          <group key={x} position={[x, 0, 0]}>
            <group rotation={[th, 0, 0]}><mesh geometry={g.moente} material={m.aco} position={[0, RM, 0]} />{[-0.017, 0.017].map((d) => <mesh key={d} geometry={g.braco} material={m.forja} position={[d, 0, 0]} />)}</group>
            <group position={[0, my, mz]} rotation={[phi, 0, 0]}><mesh geometry={g.haste} material={m.forja} /><mesh geometry={g.pe} material={m.forja} /><mesh geometry={g.cabeca} material={m.forja} /></group>
            <mesh geometry={g.pino} material={m.aco} position={[0, py, 0]} /><mesh geometry={g.pistao} material={m.pistao} position={[0, py, 0]} />
          </group>
        );
      })}
      <group position={[COMP / 2 + 0.018, 0, 0]} rotation={[e.ang, 0, 0]}><mesh geometry={g.dentes} material={m.forja} /><mesh geometry={g.disco} material={m.escuro} /><mesh geometry={g.pista} material={m.forja} /><mesh geometry={g.cubo} material={m.escuro} /></group>
      {/* cabeçote e tampa */}
      <mesh geometry={g.cabecote} material={m.alu} renderOrder={vc > 0.5 ? 6 : 0} />{linha(g.cabFio, vc)}
      <mesh geometry={g.tampa} material={m.tampa} renderOrder={vc > 0.5 ? 7 : 0} />
      {vc < 0.6 && [-0.018, 0, 0.018].map((z) => <mesh key={z} position={[0.03, DECK + CAB + 0.0695, z]} material={m.tampa}><boxGeometry args={[0.24, 0.004, 0.006]} /></mesh>)}
      <group position={[-1.45 * PASSO, DECK + CAB + 0.075, 0]}><mesh material={m.tampa}><cylinderGeometry args={[0.025, 0.027, 0.02, 40]} /></mesh><mesh material={m.tampa} position={[0, 0.013, 0]}><boxGeometry args={[0.042, 0.01, 0.009]} /></mesh></group>
      {[-1.9, -0.65, 0.65, 1.9].flatMap((k) => [-1, 1].map((l) => <mesh key={`${k}${l}`} material={m.alu} position={[k * PASSO, DECK + CAB + 0.014, l * 0.0585]}><cylinderGeometry args={[0.005, 0.005, 0.009, 6]} /></mesh>))}
      {/* 8 válvulas numa fila só, com mola, tucho e came em cima */}
      {XS.flatMap((x, i) => [true, false].map((esc) => {
        const s = esc ? ESC[i] : -ESC[i], lev = abertura(e.ang, i, esc) * 0.0105, c = DEF[i] + ((esc ? -110 : 110) * Math.PI) / 180, mt = esc ? m.escv : m.adv, r = esc ? 0.0165 : 0.0195;
        return (
          <group key={`${i}${esc}`} position={[x + s * VX, 0, 0]}>
            <group position={[0, DECK + 0.004 - lev, 0]}>
              <mesh material={mt}><cylinderGeometry args={[r * 0.72, r, 0.004, 36]} /></mesh><mesh material={mt} position={[0, 0.005, 0]}><cylinderGeometry args={[0.004, r * 0.72, 0.007, 36]} /></mesh>
              <mesh material={mt} position={[0, 0.04, 0]}><cylinderGeometry args={[0.004, 0.004, 0.076, 14]} /></mesh>
              <mesh material={m.aco} position={[0, 0.079, 0]}><cylinderGeometry args={[0.0165, 0.0165, 0.0165, 36]} /></mesh>
            </group>
            <mesh geometry={g.mola} material={m.mola} position={[0, DECK + 0.037, 0]} scale={[1, (0.036 - lev) / 0.036, 1]} />
            <group position={[0, EIXO_COM, 0]} rotation={[came - c / 2 + Math.PI, 0, 0]}><mesh geometry={g.came} material={m.aco} /></group>
          </group>
        );
      }))}
      <mesh geometry={g.eixo} material={m.aco} position={[0, EIXO_COM, 0]} />{xs5.map((k) => <mesh key={k} geometry={g.mancal} material={m.escuro} position={[k * PASSO, EIXO_COM, 0]} />)}
      {/* polias, tensor e correia dentada */}
      <group position={[XC, EIXO_COM, 0]} rotation={[came, 0, 0]}><mesh geometry={g.pCom} material={m.polia} /><mesh geometry={g.cubo} material={m.escuro} /><mesh geometry={g.paraf} material={m.aco} position={[-0.018, 0, 0]} /></group>
      <group position={[XC, 0, 0]} rotation={[e.ang, 0, 0]}><mesh geometry={g.pVira} material={m.polia} /><mesh geometry={g.cubo} material={m.escuro} /><mesh geometry={g.paraf} material={m.aco} position={[-0.018, 0, 0]} /></group>
      <group position={[XC, POL[1][0], POL[1][1]]} rotation={[(e.ang * R_VIRA) / R_INT, 0, 0]}><mesh geometry={g.pInt} material={m.polia} /><mesh geometry={g.paraf} material={m.aco} position={[-0.012, 0, 0]} /></group>
      <group position={[XC, 0.185, -0.0755]} rotation={[-(e.ang * R_VIRA) / 0.026, 0, 0]}><mesh geometry={g.tensor} material={m.polia} /><mesh geometry={g.paraf} material={m.escuro} position={[-0.012, 0, 0]} /></group>
      <mesh geometry={g.correia} material={m.borracha} />
      {Array.from({length: nd}, (_, k) => {const {p, t, n} = g.noPonto(k / nd + avanco), a = Math.atan2(t.z, t.y); return <mesh key={k} material={m.borracha} position={[XC, p.y - n.y * 0.0008, p.z - n.z * 0.0008]} rotation={[a, 0, 0]}><boxGeometry args={[0.0188, 0.0034, 0.0028]} /></mesh>;})}
      {/* desgaste: rachaduras nas costas da correia e fiapos na borda */}
      {e.gasta > 0 && Array.from({length: 150}, (_, k) => {
        const h = mod(Math.sin(k * 91.7) * 4375.5, 1), h2 = mod(Math.sin(k * 37.1) * 9137.3, 1); if (h2 > e.gasta) return null;
        const {p, t, n} = g.noPonto(k / 150 + h * 0.004 + avanco), a = Math.atan2(t.z, t.y), f = k % 5 === 0;
        return <mesh key={k} material={f ? m.fiapo : m.racha} position={[XC + (f ? (h > 0.5 ? 0.0115 : -0.0115) : (h - 0.5) * 0.008), p.y + n.y * 0.0034, p.z + n.z * 0.0034]} rotation={[a + (f ? h2 : 0), 0, (h2 - 0.5) * 0.5]}><boxGeometry args={f ? [0.005, 0.0004, 0.0004] : [0.006 + 0.01 * h, 0.0007, 0.0006]} /></mesh>;
      })}
      {/* escape e admissão do mesmo lado */}
      {g.escape.map((t, k) => <mesh key={k} geometry={t} material={m.fund} />)}<mesh material={m.fund} position={g.junta}><sphereGeometry args={[0.027, 32, 24]} /></mesh>
      {kt < 0.98 && <mesh geometry={g.descida} material={m.fund} position={[0, -0.5 * kt, 0]} scale={1 - 0.5 * kt} />}
      {XS.map((x, i) => <React.Fragment key={x}><mesh material={m.fund} position={[x + ESC[i] * VX, DECK + 0.034, -LC / 2 - 0.004]}><boxGeometry args={[0.044, 0.046, 0.009]} /></mesh><mesh material={m.adm} position={[x - ESC[i] * VX, DECK + 0.06, -LC / 2 - 0.004]}><boxGeometry args={[0.042, 0.044, 0.009]} /></mesh></React.Fragment>)}
      {g.admissao.map((t, k) => <mesh key={k} geometry={t} material={m.adm} />)}<mesh geometry={g.plenum} material={m.adm} />
      <group position={[-COMP / 2 + 0.03, g.yP, g.zP]} rotation={[0, 0, Math.PI / 2]}><mesh material={m.escuro}><cylinderGeometry args={[0.03, 0.03, 0.05, 40]} /></mesh></group>
      {/* bicos e flauta de combustível */}
      {ki > 0.001 && <group position={[0, 0.3 * (1 - ki), 0]}>
        {g.bico.map((p, k) => <group key={k} position={p} rotation={[-0.5, 0, 0]}><mesh material={m.aco} position={[0, 0.006, 0]}><cylinderGeometry args={[0.006, 0.0045, 0.034, 20]} /></mesh><mesh material={m.preto} position={[0, 0.034, 0]}><cylinderGeometry args={[0.0105, 0.0105, 0.026, 24]} /></mesh></group>)}
        <mesh geometry={g.flauta} material={m.aco} position={[0, g.bico[0].y + 0.048, g.bico[0].z - 0.027]} />
      </group>}
      {(e.spray ?? 0) > 0.3 && g.bico.map((p, k) => {const a = 0.25 + 0.75 * abertura(e.ang, k, false); return <mesh key={k} material={m.jato} position={[p.x, p.y - 0.022 * a - 0.008, p.z + 0.012 * a + 0.005]} rotation={[-0.5, 0, 0]} scale={[a, a, a]} renderOrder={8}><coneGeometry args={[0.011, 0.046, 24, 1, true]} /></mesh>;})}
      {/* velas, cabos e distribuidor, do outro lado */}
      {g.vela.map((p, k) => <group key={k} position={p} rotation={[1.16, 0, 0]}><mesh material={m.aco}><cylinderGeometry args={[0.0095, 0.0095, 0.012, 6]} /></mesh><mesh material={m.vela} position={[0, 0.016, 0]}><cylinderGeometry args={[0.005, 0.0065, 0.024, 20]} /></mesh><mesh material={m.preto} position={[0, 0.038, 0]}><cylinderGeometry args={[0.0075, 0.0085, 0.032, 20]} /></mesh></group>)}
      {g.cabos.map((t, k) => <mesh key={k} geometry={t} material={m.acPr} />)}
      <group position={g.dist}><mesh material={m.acAl} position={[0, -0.056, -0.026]} rotation={[0.42, 0, 0]}><cylinderGeometry args={[0.02, 0.022, 0.13, 32]} /></mesh><mesh material={m.acFe} position={[0, -0.112, -0.05]} rotation={[0.42, 0, 0]}><cylinderGeometry args={[0.03, 0.036, 0.04, 32]} /></mesh><mesh material={m.acAl} position={[0, 0.01, 0]}><cylinderGeometry args={[0.036, 0.03, 0.036, 40]} /></mesh><mesh material={m.acPr} position={[0, 0.046, 0]}><cylinderGeometry args={[0.029, 0.036, 0.036, 40]} /></mesh>
        {[0, 1, 2, 3].map((i) => {const a = (i / 4) * PI2 + 0.4; return <mesh key={i} material={m.acPr} position={[0.02 * Math.cos(a), 0.07, 0.02 * Math.sin(a)]}><cylinderGeometry args={[0.0062, 0.007, 0.02, 16]} /></mesh>;})}</group>
      <group position={[-0.06, 0.055, LARG / 2]}><mesh material={m.acFe} position={[0, 0, 0.008]}><boxGeometry args={[0.075, 0.08, 0.03]} /></mesh><group rotation={[Math.PI / 2 + 0.5, 0, 0]} position={[0, -0.004, 0.018]}><mesh material={m.acAl} position={[0, 0.006, 0]}><cylinderGeometry args={[0.034, 0.03, 0.02, 40]} /></mesh><mesh geometry={g.filtro} material={m.filtro} position={[0, 0.06, 0]} /><mesh material={m.filtro} position={[0, 0.1075, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.038, 40, 20, 0, PI2, 0, Math.PI / 2]} /></mesh></group></group>
      {/* lateral do bloco: tampões de fundição, nervuras e suporte do motor */}
      {XS.map((x) => <mesh key={x} material={m.acEs} position={[x + 0.012, 0.135, LARG / 2 + 0.001]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.005, 36]} /></mesh>)}
      {[0.165, 0.02].map((y) => <mesh key={y} material={m.acFe} position={[0, y, LARG / 2 + 0.002]}><boxGeometry args={[COMP - 0.02, 0.007, 0.008]} /></mesh>)}
      {[-1.96, 1.96].map((k) => <mesh key={k} geometry={g.nervura} material={m.acFe} position={[k * PASSO, 0.05, LARG / 2 + 0.002]} scale={[1, 0.82, 1]} />)}
      {kt > 0.001 && <mesh geometry={g.pressao} material={m.adm} position={[-0.5 * (1 - kt), 0, -0.4 * (1 - kt)]} />}
      {/* turbo pendurado na junção do escape */}
      {kt > 0.001 && <group position={[g.junta.x, g.junta.y - 0.045 - 0.25 * (1 - kt), g.junta.z - 0.05 - 0.7 * (1 - kt)]} rotation={[0, -Math.PI / 2, 0]} scale={1.05}><Turbo p={[0, 0, 0]} giro={e.giroTurbo ?? e.ang * 5} /></group>}
    </group>
  );
};
