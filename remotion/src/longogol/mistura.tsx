// Carburador e injeção em corte (metade de trás, plano z = 0), funcionando. Esquema didático: proporções livres, princípio real.
// Injeção do Gol GTI de 1988: medidor de ar com palheta que o vento empurra, central e um bico por cilindro no duto de admissão.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const V3 = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, AZUL = '#7FB2FF', AMBAR = '#FFB45A', LAR = '#FF5A36';
const corte = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)]; // guarda só z < 0
const acaso = (i: number, k = 1) => {const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v);};
const S = (color: string, metalness: number, roughness: number, x = {}) => new THREE.MeshStandardMaterial({color, metalness, roughness, side: THREE.DoubleSide, ...x});
const usaMat = () => useMemo(() => ({
  corpo: S('#a4abb2', 0.75, 0.42, {clippingPlanes: corte}), face: S('#5d656e', 0.35, 0.6), alu: S('#b4babf', 0.8, 0.38), aco: S('#d3d8dd', 1, 0.24), preto: S('#15171a', 0.3, 0.45), plast: S('#202328', 0.2, 0.5), pretoC: S('#202328', 0.2, 0.5, {clippingPlanes: corte}), latao: S('#c9a45a', 0.85, 0.35), ferroC: S('#4a5057', 0.7, 0.5, {clippingPlanes: corte}),
  gas: new THREE.MeshBasicMaterial({color: '#d98a2b', transparent: true, opacity: 0.5, depthWrite: false}), gasL: new THREE.MeshBasicMaterial({color: AMBAR}), ar: new THREE.MeshBasicMaterial({color: AZUL, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending}), gota: new THREE.MeshBasicMaterial({color: '#ffc07a'}),
  fio: S('#3a4048', 0.1, 0.6), pa: new THREE.MeshBasicMaterial({color: new THREE.Color(AZUL).multiplyScalar(1.6)}), pl: new THREE.MeshBasicMaterial({color: new THREE.Color(LAR).multiplyScalar(1.5)}), led: new THREE.MeshBasicMaterial({color: LAR}),
}), []);

// ───────── carburador ─────────
const PERFIL: [number, number][] = [[1.15, 0.52], [1.0, 0.44], [0.7, 0.42], [0.42, 0.33], [0.2, 0.2], [0.08, 0.195], [-0.1, 0.24], [-0.4, 0.34], [-0.65, 0.37], [-1.15, 0.37]]; // y, raio por dentro
const raio = (y: number) => {for (let i = 1; i < PERFIL.length; i++) {const [a, r] = PERFIL[i - 1], [b, q] = PERFIL[i]; if (y >= b) {const k = Math.min(1, Math.max(0, (a - y) / (a - b))), s = k * k * (3 - 2 * k); return r + (q - r) * s;}} return 0.37;};
// quanto tempo o ar leva até cada altura: passa mais depressa onde o tubo aperta
const TAB = (() => {const n = 240, y = [1.15], t = [0]; for (let i = 1; i <= n; i++) {const p = 1.15 - (i / n) * 2.3; y.push(p); t.push(t[i - 1] + raio(p) ** 2);} return {y, t: t.map((x) => x / t[n])};})();
const altura = (u: number) => {let i = TAB.t.findIndex((x) => x >= u); if (i < 1) i = 1; const k = (u - TAB.t[i - 1]) / (TAB.t[i] - TAB.t[i - 1]); return TAB.y[i - 1] + (TAB.y[i] - TAB.y[i - 1]) * k;};
/** t: segundos; gas: 0–1 combustível saindo */
export const Carburador: React.FC<{t: number; gas: number; ar: number}> = ({t, gas, ar}) => {
  const m = usaMat();
  const g = useMemo(() => {
    const ys = Array.from({length: 81}, (_, i) => 1.15 - (i / 80) * 2.3), R = 0.58, dentro = ys.map((y) => new THREE.Vector2(raio(y), y));
    const lado = (s: number) => {const f = new THREE.Shape(); dentro.forEach((p, i) => (i ? f.lineTo(s * p.x, p.y) : f.moveTo(s * p.x, p.y))); f.lineTo(s * R, -1.15); f.lineTo(s * R, 1.15); f.closePath(); return new THREE.ShapeGeometry(f);};
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-1.0, 0.0, 0.01), V3(-0.82, -0.02, 0.01), V3(-0.62, 0.03, 0.01), V3(-0.35, 0.14, 0.01), V3(-0.02, 0.17, 0.01)]), 50, 0.034, 16);
    return {casca: new THREE.LatheGeometry([...dentro, new THREE.Vector2(R, -1.15), new THREE.Vector2(R, 1.15), dentro[0]], 96), dir: lado(1), esq: lado(-1), tubo, traco: new THREE.CapsuleGeometry(0.0085, 0.1, 4, 8), gota: new THREE.SphereGeometry(0.016, 10, 8), flange: new THREE.TorusGeometry(0.58, 0.035, 12, 80).rotateX(PI / 2)};
  }, []);
  const x0 = -1.62, x1 = -0.6, yb = -0.12, yt = 0.72, nivel = 0.4 + 0.012 * Math.sin(t * 3), onda = 0.02 * Math.sin(t * 2.4);
  const parede = (w: number, h: number, x: number, y: number) => <group position={[x, y, 0]}><mesh material={m.corpo} position={[0, 0, -0.36]}><boxGeometry args={[w, h, 0.72]} /></mesh><mesh material={m.face} position={[0, 0, 0.003]}><planeGeometry args={[w, h]} /></mesh></group>;
  return (
    <group position={[0.25, 0, 0]}>
      <mesh geometry={g.casca} material={m.corpo} /><mesh geometry={g.flange} material={m.corpo} position={[0, 1.12, 0]} /><mesh geometry={g.flange} material={m.corpo} position={[0, -1.12, 0]} />
      <mesh geometry={g.dir} material={m.face} position={[0, 0, 0.002]} /><mesh geometry={g.esq} material={m.face} position={[0, 0, 0.002]} />
      {/* cuba: paredes, combustível, boia e agulha */}
      {parede(x1 - x0, 0.07, (x0 + x1) / 2, yb)}{parede(x1 - x0, 0.07, (x0 + x1) / 2, yt)}{parede(0.07, yt - yb + 0.07, x0, (yb + yt) / 2)}
      <mesh material={m.corpo} position={[(x0 + x1) / 2, (yb + yt) / 2, -0.7]}><boxGeometry args={[x1 - x0, yt - yb, 0.05]} /></mesh>
      <mesh material={m.gas} position={[(x0 + x1) / 2 + 0.02, (yb + 0.035 + nivel) / 2, -0.34]}><boxGeometry args={[x1 - x0 - 0.05, nivel - yb - 0.035, 0.66]} /></mesh>
      <mesh material={m.gasL} position={[(x0 + x1) / 2 + 0.02, nivel, 0.002]}><planeGeometry args={[x1 - x0 - 0.05, 0.008]} /></mesh>
      <group position={[-1.16, nivel + 0.02, -0.16]} rotation={[0, 0, onda]}><mesh material={m.latao} rotation={[PI / 2, 0, 0]}><capsuleGeometry args={[0.11, 0.2, 12, 32]} /></mesh><mesh material={m.aco} position={[-0.2, 0.09, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.32, 0.014, 0.03]} /></mesh></group>
      <mesh material={m.aco} position={[-1.5, 0.63, -0.12]}><cylinderGeometry args={[0.022, 0.03, 0.16, 20]} /></mesh><mesh material={m.latao} position={[-1.5, 0.84, -0.12]}><cylinderGeometry args={[0.06, 0.06, 0.2, 6]} /></mesh>
      {/* giclê: da cuba até o aperto do tubo */}
      <mesh geometry={g.tubo} material={gas > 0.05 ? m.gasL : m.latao} />
      {/* borboleta */}
      <group position={[0, -0.78, -0.001]} rotation={[0, 0, 0.95 + 0.06 * Math.sin(t * 1.7)]}><mesh material={m.latao} rotation={[0, 0, 0]}><cylinderGeometry args={[0.355, 0.355, 0.018, 64, 1, false, PI / 2, PI]} /></mesh><mesh material={m.aco} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.8, 20]} /></mesh></group>
      {ar > 0.01 && Array.from({length: 74}, (_, i) => {
        const u = (acaso(i) + t * 0.42) % 1, y = altura(u), r = raio(y) * 0.86 * Math.sqrt(acaso(i, 2)), a = PI * acaso(i, 3), v = 0.55 * (0.4 / raio(y)) ** 2, k = Math.min(1, u * 12, (1 - u) * 12) * ar;
        return <mesh key={i} geometry={g.traco} material={m.ar} position={[r * Math.cos(a), y, -r * Math.sin(a)]} scale={[k, k * Math.min(3, v), k]} />;
      })}
      {gas > 0.01 && Array.from({length: 90}, (_, i) => {
        const u = (acaso(i, 4) + t * 0.95) % 1, y = 0.16 - 1.3 * u ** 1.25, r = raio(y) * 0.88 * Math.min(1, 0.12 + u * 1.7) * (acaso(i, 5) * 2 - 1), z = -0.02 - 0.25 * acaso(i, 6) * Math.min(1, u * 2), k = gas * (0.5 + 0.9 * acaso(i, 7)) * (1 - 0.35 * u) * Math.min(1, (1 - u) * 8);
        return <mesh key={i} geometry={g.gota} material={m.gota} position={[r, y, z]} scale={[k * 0.8, k * 1.5, k * 0.8]} />;
      })}
    </group>
  );
};

// ───────── injeção ─────────
const DUTO = [[-2.75, 0.5], [-1.4, 0.5], [-0.2, 0.5], [0.55, 0.5], [0.95, 0.4], [1.22, 0.12], [1.36, -0.22], [1.4, -0.52]].map(([x, y]) => V3(x, y)), RD = 0.25, XV = 1.4, YS = -0.52;
export const PONTO = {sensor: V3(-1.72, 0.92), central: V3(-0.45, -0.72, 0.1), bico: V3(0.62, 1.16)};
const BP = V3(0.93, 0.68), BD = V3(XV - 0.05, YS + 0.08).sub(BP).normalize(); // ponta e mira do bico
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** quanto a válvula abre e quanto o bico solta em cada volta (0–1 do ciclo) */
export const abre = (c: number) => {const x = mod(c, 1); return x > 0.3 && x < 0.72 ? Math.sin(((x - 0.3) / 0.42) * PI) : 0;};
export const jato = (c: number) => {const x = mod(c, 1); return x > 0.24 && x < 0.58 ? Math.min(1, (x - 0.24) * 25, (0.58 - x) * 25) : 0;};
/** ciclo: voltas completas do motor; ar, sinal1 (sensor→central), sinal2 (central→bico), gas: 0–1 */
export const Injecao: React.FC<{t: number; ciclo: number; ar: number; sinal1: number; sinal2: number; gas: number}> = ({t, ciclo, ar, sinal1, sinal2, gas}) => {
  const m = usaMat();
  const g = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(DUTO, false, 'centripetal'), n = 120, faixa = (r0: number, r1: number) => {
      const f = new THREE.Shape(), ps: [number, number][] = [], volta: [number, number][] = [];
      for (let i = 0; i <= n; i++) {const p = c.getPointAt(i / n), q = c.getTangentAt(i / n); ps.push([p.x - q.y * r0, p.y + q.x * r0]); volta.push([p.x - q.y * r1, p.y + q.x * r1]);}
      [...ps, ...volta.reverse()].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); f.closePath(); return new THREE.ShapeGeometry(f);
    };
    const f1 = new THREE.CatmullRomCurve3([V3(-1.72, 0.12, 0.02), V3(-1.74, -0.25, 0.06), V3(-1.55, -0.62, 0.1), V3(-1.1, -0.72, 0.1), V3(-0.93, -0.72, 0.1)]), f2 = new THREE.CatmullRomCurve3([V3(0.03, -0.72, 0.1), V3(0.3, -0.7, 0.14), V3(0.42, -0.4, 0.34), V3(0.38, 0.3, 0.4), V3(0.34, 0.95, 0.3), V3(0.5, 1.22, 0.1)]);
    const cam = new THREE.Shape(); [[-0.62, -0.42], [-0.3, -0.42]].forEach(([x, y], i) => (i ? cam.lineTo(x, y) : cam.moveTo(x, y)));
    return {c, fora: new THREE.TubeGeometry(c, 160, RD + 0.05, 40), dentro: new THREE.TubeGeometry(c, 160, RD, 40), cima: faixa(RD, RD + 0.05), baixo: faixa(-RD, -RD - 0.05), f1, f2, t1: new THREE.TubeGeometry(f1, 80, 0.02, 12), t2: new THREE.TubeGeometry(f2, 100, 0.02, 12),
      mola: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 100}, (_, i) => {const a = (i / 99) * PI * 2 * 6; return V3(0.1 * Math.cos(a), (i / 99) * 0.36, 0.1 * Math.sin(a));})), 260, 0.014, 8),
      traco: new THREE.CapsuleGeometry(0.0085, 0.1, 4, 8), gota: new THREE.SphereGeometry(0.014, 10, 8), pulso: new THREE.SphereGeometry(0.036, 16, 12), central: new RoundedBoxGeometry(0.92, 0.44, 0.2, 5, 0.03), cone: new THREE.ConeGeometry(0.17, 0.95, 40, 1, true).translate(0, -0.475, 0)};
  }, []);
  const lev = abre(ciclo) * 0.13, up = V3(0, 1), puxa = 0.35 + 0.65 * abre(ciclo - 0.02), pist = -1.28 + 0.26 * Math.cos((mod(ciclo, 1) - 0.27) * PI * 2), flap = ar * (0.72 + 0.1 * Math.sin(ciclo * PI * 2)), jt = jato(ciclo) * gas;
  const bicoQ = new THREE.Quaternion().setFromUnitVectors(V3(0, -1), BD);
  return (
    <group position={[0.35, 0.1, 0]}>
      <mesh geometry={g.fora} material={m.corpo} /><mesh geometry={g.dentro} material={m.corpo} /><mesh geometry={g.cima} material={m.face} position={[0, 0, 0.002]} /><mesh geometry={g.baixo} material={m.face} position={[0, 0, 0.002]} />
      {/* medidor de ar: caixa com palheta que o vento empurra */}
      {[[0.84, 0.05, 0.36], [0.16, 0.05, 0.36]].map(([y]) => <mesh key={y} material={m.pretoC} position={[-1.72, y, -0.18]}><boxGeometry args={[0.66, 0.06, 0.44]} /></mesh>)}
      <mesh material={m.pretoC} position={[-1.72, 0.5, -0.4]}><boxGeometry args={[0.66, 0.74, 0.04]} /></mesh>
      <mesh material={m.plast} position={[-1.72, 0.95, -0.16]}><boxGeometry args={[0.44, 0.16, 0.34]} /></mesh>
      <group position={[-1.86, 0.76, -0.15]} rotation={[0, 0, flap]}><mesh material={m.latao} position={[0, -0.24, 0]}><boxGeometry args={[0.022, 0.48, 0.36]} /></mesh><mesh material={m.aco} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.032, 0.032, 0.4, 20]} /></mesh></group>
      {/* borboleta do acelerador */}
      <group position={[-0.62, 0.5, -0.001]} rotation={[0, 0, PI / 2 - 0.95]}><mesh material={m.latao}><cylinderGeometry args={[0.24, 0.24, 0.016, 56, 1, false, PI / 2, PI]} /></mesh><mesh material={m.aco} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.024, 0.024, 0.5, 16]} /></mesh></group>
      {/* cabeçote, válvula, cilindro e pistão */}
      {[[-0.72, 0.42], [0.72, 0.42]].map(([dx]) => <group key={dx} position={[XV + dx * 0.72, -1.16, 0]}><mesh material={m.ferroC} position={[0, 0, -0.3]}><boxGeometry args={[0.12, 1.0, 0.6]} /></mesh><mesh material={m.face} position={[0, 0, 0.003]}><planeGeometry args={[0.12, 1.0]} /></mesh></group>)}
      {[[-0.415, 0.33], [0.415, 0.33]].map(([dx, w]) => <group key={dx} position={[XV + dx, YS - 0.06, 0]}><mesh material={m.corpo} position={[0, 0, -0.3]}><boxGeometry args={[w, 0.12, 0.6]} /></mesh><mesh material={m.face} position={[0, 0, 0.004]}><planeGeometry args={[w, 0.12]} /></mesh></group>)}
      <mesh material={m.ferroC} position={[XV, -1.16, -0.5]}><boxGeometry args={[1.0, 1.0, 0.04]} /></mesh>
      <group position={[XV, pist, -0.001]}><mesh material={m.alu} position={[0, -0.16, -0.001]}><cylinderGeometry args={[0.45, 0.45, 0.32, 72, 1, false, PI / 2, PI]} /></mesh><mesh material={m.face} position={[0, -0.16, 0.001]}><planeGeometry args={[0.9, 0.32]} /></mesh>{[-0.05, -0.1].map((y) => <mesh key={y} material={m.preto} position={[0, y, 0.003]}><planeGeometry args={[0.905, 0.014]} /></mesh>)}</group>
      <group position={[XV, YS - 0.01 - lev, 0]}><mesh material={m.aco}><cylinderGeometry args={[0.2, 0.25, 0.035, 48]} /></mesh><mesh material={m.aco} position={[0, 0.07, 0]}><cylinderGeometry args={[0.03, 0.2, 0.11, 48]} /></mesh><mesh material={m.aco} position={[0, 0.8, 0]}><cylinderGeometry args={[0.028, 0.028, 1.55, 20]} /></mesh><mesh material={m.aco} position={[0, 1.5, 0]}><cylinderGeometry args={[0.13, 0.13, 0.05, 36]} /></mesh></group>
      <mesh geometry={g.mola} material={m.aco} position={[XV, 0.62, 0]} scale={[1, (0.36 - lev) / 0.36, 1]} />
      {/* bico */}
      <group position={BP} quaternion={bicoQ}><mesh material={m.aco} position={[0, 0.02, 0]}><cylinderGeometry args={[0.045, 0.034, 0.16, 28]} /></mesh><mesh material={m.plast} position={[0, 0.2, 0]}><cylinderGeometry args={[0.085, 0.085, 0.24, 32]} /></mesh><mesh material={m.aco} position={[0, 0.37, 0]}><cylinderGeometry args={[0.05, 0.05, 0.14, 28]} /></mesh><mesh material={m.plast} position={[-0.11, 0.26, 0]} rotation={[0, 0, 0.9]}><boxGeometry args={[0.1, 0.16, 0.1]} /></mesh>
        {jt > 0.01 && <mesh geometry={g.cone} position={[0, -0.06, 0]} scale={[jt, jt, jt]}><meshBasicMaterial color="#ffb45a" transparent opacity={0.2 * jt} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>}
        {jt > 0.01 && Array.from({length: 70}, (_, i) => {const u = (acaso(i) + t * 2.6) % 1, a = acaso(i, 2) * PI * 2, r = 0.16 * u * Math.sqrt(acaso(i, 3)), k = jt * (0.5 + acaso(i, 4)); return <mesh key={i} geometry={g.gota} material={m.gota} position={[r * Math.cos(a), -0.06 - 0.92 * u, r * Math.sin(a)]} scale={[k * 0.8, k * 1.7, k * 0.8]} />;})}
      </group>
      <mesh material={m.aco} position={V3(BP.x - BD.x * 0.48, BP.y - BD.y * 0.48, -0.1)} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.7, 28]} /></mesh>
      {/* central e fios */}
      <mesh geometry={g.central} material={m.alu} position={[-0.45, -0.72, 0]} />{Array.from({length: 7}, (_, i) => <mesh key={i} material={m.preto} position={[-0.75 + i * 0.1, -0.72, 0.101]}><boxGeometry args={[0.014, 0.34, 0.004]} /></mesh>)}
      <mesh material={m.plast} position={[-0.94, -0.72, 0.04]}><boxGeometry args={[0.1, 0.24, 0.16]} /></mesh><mesh material={m.plast} position={[0.04, -0.72, 0.04]}><boxGeometry args={[0.1, 0.24, 0.16]} /></mesh>
      {sinal1 > 0.5 && <mesh material={m.led} position={[-0.04, -0.58, 0.104]} visible={Math.sin(t * 22) > -0.3}><circleGeometry args={[0.018, 20]} /></mesh>}
      <mesh geometry={g.t1} material={m.fio} /><mesh geometry={g.t2} material={m.fio} />
      {sinal1 > 0.01 && [0, 1, 2].map((i) => <mesh key={i} geometry={g.pulso} material={m.pa} position={g.f1.getPointAt(mod(t * 0.9 + i / 3, 1))} scale={sinal1} />)}
      {sinal2 > 0.01 && [0, 1, 2].map((i) => <mesh key={i} geometry={g.pulso} material={m.pl} position={g.f2.getPointAt(mod(t * 0.9 + i / 3, 1))} scale={sinal2} />)}
      {/* ar entrando */}
      {ar > 0.01 && Array.from({length: 80}, (_, i) => {
        const u = mod(acaso(i) + t * 0.2 + 0.02 * Math.sin(ciclo * PI * 2), 1) * 0.985, p = g.c.getPointAt(u), q = g.c.getTangentAt(u), r = RD * 0.84 * Math.sqrt(acaso(i, 2)), a = acaso(i, 3) * PI, k = ar * Math.min(1, u * 14, (1 - u) * 12);
        return <mesh key={i} geometry={g.traco} material={m.ar} position={[p.x - q.y * r * Math.cos(a), p.y + q.x * r * Math.cos(a), -r * Math.sin(a)]} quaternion={new THREE.Quaternion().setFromUnitVectors(up, q)} scale={[k, k * (0.7 + 0.8 * puxa), k]} />;
      })}
      {gas * abre(ciclo) > 0.02 && Array.from({length: 40}, (_, i) => {const u = (acaso(i, 8) + t * 1.8) % 1, s = i % 2 ? 1 : -1, k = gas * abre(ciclo) * (1 - u); return <mesh key={i} geometry={g.gota} material={i % 3 ? m.gota : m.ar} position={[XV + s * (0.24 + 0.16 * u * acaso(i, 9)), YS - 0.12 - u * 0.5, -0.06 - 0.2 * acaso(i, 7)]} scale={k} />;})}
    </group>
  );
};
