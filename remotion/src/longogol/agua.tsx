// Arrefecimento a água pro MotorAP: camisa em volta dos cilindros, mangueiras, radiador e o fluxo (azul = fria, laranja = quente).
// Mesma origem do MotorAP (virabrequim em X, −X = frente do carro). Radiador e mangueiras em posição esquemática, na frente do motor.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {DECK, DIAM, PASSO, XS} from '../ea888/motor';

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), PI2 = Math.PI * 2;
export const RAD = V3(-0.62, 0.17, 0), RW = 0.46, RH = 0.3; // radiador
const Y0 = 0.07, MEIO = 2 * PASSO + 0.018, LZ = 0.062;
const FRIO = new THREE.Color('#A9CEFF'), QUENTE = new THREE.Color('#FF5A36');

const usaGeo = () => useMemo(() => {
  const x = MEIO, z = LZ, q = 0.02, s = new THREE.Shape();
  s.moveTo(-x + q, -z); s.lineTo(x - q, -z); s.quadraticCurveTo(x, -z, x, -z + q); s.lineTo(x, z - q); s.quadraticCurveTo(x, z, x - q, z); s.lineTo(-x + q, z); s.quadraticCurveTo(-x, z, -x, z - q); s.lineTo(-x, -z + q); s.quadraticCurveTo(-x, -z, -x + q, -z);
  XS.forEach((c) => s.holes.push(new THREE.Path().absarc(c, 0, DIAM / 2 + 0.0035, 0, PI2, true)));
  const camisa = new THREE.ExtrudeGeometry(s, {depth: DECK - 0.004 - Y0, bevelEnabled: false, curveSegments: 40}).rotateX(-Math.PI / 2); // base em y = 0
  const cab = new RoundedBoxGeometry(2 * MEIO, 0.034, 0.1, 4, 0.012);
  const hz = RH / 2, wz = RW / 2, topo = RAD.y + hz, base = RAD.y - hz, xb = -MEIO - 0.02;
  // mangueira de cima (quente) e de baixo (fria)
  const c1 = new THREE.CatmullRomCurve3([V3(-MEIO + 0.01, DECK + 0.03, 0.05), V3(xb - 0.05, DECK + 0.04, 0.095), V3(-0.4, DECK + 0.06, 0.13), V3(RAD.x + 0.09, topo + 0.018, 0.13), V3(RAD.x + 0.01, topo + 0.018, 0.13)]);
  const c2 = new THREE.CatmullRomCurve3([V3(RAD.x + 0.01, base - 0.018, -0.13), V3(RAD.x + 0.1, base - 0.018, -0.13), V3(-0.4, 0.05, -0.125), V3(xb - 0.05, 0.075, -0.09), V3(-MEIO + 0.01, 0.09, -0.05)]);
  // circuito completo: sobe pelo bloco, sai pelo cabeçote, desce pelo radiador e volta
  const voltas = Array.from({length: 12}, (_, i) => {
    const l = i % 2 ? 1 : -1, f = i / 11, xa = -MEIO + 0.03 + f * (2 * MEIO - 0.05), zr = -wz + 0.03 + ((i * 5) % 12) / 11 * (RW - 0.06), d = ((i % 3) - 1) * 0.006, desl = (p: THREE.Vector3) => p.clone().add(V3(0, d, d));
    const pts = [V3(-MEIO + 0.02, 0.09, l * 0.052), V3((xa - MEIO) / 2, 0.1, l * 0.054), V3(xa, 0.125, l * 0.053), V3(xa, 0.165, l * 0.053), V3(xa, DECK + 0.02, l * 0.04), V3((xa - MEIO) / 2, DECK + 0.032, 0.02 + l * 0.02), ...[0.05, 0.3, 0.55, 0.8, 0.97].map((u) => desl(c1.getPoint(u))),
      V3(RAD.x, topo + 0.015, (0.13 + zr) / 2), V3(RAD.x, topo - 0.02, zr), V3(RAD.x, RAD.y, zr), V3(RAD.x, base + 0.02, zr), V3(RAD.x, base - 0.015, (zr - 0.13) / 2), ...[0.03, 0.25, 0.5, 0.75, 0.96].map((u) => desl(c2.getPoint(u)))];
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  });
  return {camisa, cab, m1: new THREE.TubeGeometry(c1, 70, 0.0175, 24), m2: new THREE.TubeGeometry(c2, 70, 0.0175, 24), voltas, topo, base, tanque: new RoundedBoxGeometry(0.052, 0.044, RW + 0.02, 5, 0.012), lado: new RoundedBoxGeometry(0.04, RH, 0.012, 3, 0.004), tuboR: new THREE.BoxGeometry(0.03, RH - 0.03, 0.0045), traco: new THREE.CapsuleGeometry(0.0032, 0.017, 4, 8), risco: new THREE.CapsuleGeometry(0.0022, 0.034, 4, 8).rotateZ(Math.PI / 2), braco: new THREE.TorusGeometry(0.0195, 0.0028, 8, 32)};
}, []);
/** cor pela posição no circuito: esquenta no bloco, esfria no radiador */
const calor = (p: THREE.Vector3) => (p.x > -MEIO - 0.01 ? THREE.MathUtils.smoothstep(p.y, 0.105, DECK + 0.01) : p.x < RAD.x + 0.03 ? THREE.MathUtils.smoothstep(p.y, RAD.y - RH * 0.36, RAD.y + RH * 0.34) : p.y > 0.12 && p.z > 0 ? 1 : 0);

/** enche: 0–1 água subindo em volta dos cilindros; fluxo: 0–1; rad: 0–1 radiador e mangueiras aparecem; vento: 0–1; t: segundos */
export const Agua: React.FC<{enche: number; fluxo: number; rad: number; vento: number; t: number}> = ({enche, fluxo, rad, vento, t}) => {
  const g = usaGeo();
  const m = useMemo(() => {
    const S = (color: string, metalness: number, roughness: number, x = {}) => new THREE.MeshStandardMaterial({color, metalness, roughness, transparent: true, side: THREE.DoubleSide, ...x});
    return {agua: S('#2f7dff', 0, 0.15, {emissive: '#1c5fe0', emissiveIntensity: 0.38, depthWrite: false}), mang: S('#8a929b', 0.1, 0.35, {depthWrite: false}), tq: S('#1a1c1f', 0.2, 0.45), aleta: S('#a9afb5', 0.8, 0.4), aco: S('#cdd3d9', 1, 0.3),
      gota: Array.from({length: 12}, (_, i) => new THREE.MeshBasicMaterial({color: FRIO.clone().lerp(QUENTE, i / 11), transparent: true, opacity: 0.95})),
      ar: [FRIO, QUENTE].map((c) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false}))};
  }, []);
  m.agua.opacity = 0.34 * Math.min(1, enche * 4); m.mang.opacity = 0.3 * rad; m.tq.opacity = m.aleta.opacity = m.aco.opacity = rad;
  const up = V3(0, 1, 0), dx = -0.35 * (1 - rad);
  return (
    <group>
      {enche > 0.01 && <mesh geometry={g.camisa} material={m.agua} position={[0, Y0, 0]} scale={[1, Math.min(1, enche * 1.25), 1]} renderOrder={6} />}
      {enche > 0.8 && <mesh geometry={g.cab} material={m.agua} position={[0, DECK + 0.026, 0]} scale={[1, (enche - 0.8) * 5, 1]} renderOrder={6} />}
      {rad > 0.01 && <group position={[dx, 0, 0]}>
        <mesh geometry={g.m1} material={m.mang} renderOrder={7} /><mesh geometry={g.m2} material={m.mang} renderOrder={7} />
        {[g.topo + 0.018, g.base - 0.018].map((y) => <mesh key={y} geometry={g.tanque} material={m.tq} position={[RAD.x - 0.012, y, 0]} />)}
        {[-1, 1].map((s) => <mesh key={s} geometry={g.lado} material={m.tq} position={[RAD.x, RAD.y, s * (RW / 2 + 0.004)]} />)}
        {Array.from({length: 38}, (_, i) => <mesh key={i} geometry={g.tuboR} material={m.aleta} position={[RAD.x, RAD.y, -RW / 2 + 0.012 + (i / 37) * (RW - 0.024)]} />)}
        {[-0.09, -0.03, 0.03, 0.09].map((y) => <mesh key={y} material={m.aco} position={[RAD.x, RAD.y + y, 0]}><boxGeometry args={[0.022, 0.0016, RW - 0.02]} /></mesh>)}
      </group>}
      {fluxo > 0.01 && g.voltas.flatMap((c, i) => Array.from({length: 22}, (_, k) => {
        const u = (((k / 22 + i * 0.0137 + 0.085 * t) % 1) + 1) % 1, p = c.getPointAt(u), tg = c.getTangentAt(u), q = new THREE.Quaternion().setFromUnitVectors(up, tg), noBloco = p.x > -MEIO + 0.005, z = fluxo * (noBloco ? 1 : rad);
        // dentro do tanque e dos tubos do radiador a gota passa na frente das aletas, pra aparecer
        return z > 0.02 && <mesh key={`${i}-${k}`} geometry={g.traco} material={m.gota[Math.min(11, Math.floor(calor(p) * 11.99))]} position={[p.x + (noBloco ? 0 : dx) + (p.x < RAD.x + 0.005 ? -0.021 : 0), p.y, p.z]} quaternion={q} scale={z} renderOrder={8} />;
      }))}
      {vento > 0.01 && Array.from({length: 54}, (_, i) => {
        const u = (((i * 0.618 + 0.75 * t) % 1) + 1) % 1, x = RAD.x - 0.34 + u * 0.6, z = ((i * 0.381) % 1 - 0.5) * (RW - 0.06), y = RAD.y + ((i * 0.727) % 1 - 0.5) * (RH - 0.05), k = Math.min(1, u * 7, (1 - u) * 5) * vento;
        return <mesh key={i} geometry={g.risco} material={m.ar[x > RAD.x ? 1 : 0]} position={[x, y, z]} scale={k} renderOrder={9} />;
      })}
    </group>
  );
};
