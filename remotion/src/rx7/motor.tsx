// Motor 13B-REW em código: dois rotores, carcaça em epitrocoide real, eixo excêntrico e dois turbos.
// Medidas em metros (R = 105 mm, e = 15 mm, largura do rotor = 80 mm), ampliadas por K.
import React, {useMemo} from 'react';
import * as THREE from 'three';

const K = 1.25;
export const R = 0.105 * K, E = 0.015 * K, W = 0.08 * K;
const PLACA = 0.022 * K;
const PASSO = W + PLACA; // distância entre os centros dos dois rotores
export const Z_ROTOR = [PASSO / 2, -PASSO / 2]; // o primeiro é o da frente

const trocoide = (folga = 0, n = 160) => Array.from({length: n}, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return new THREE.Vector2(E * Math.cos(3 * a) + (R + folga) * Math.cos(a), E * Math.sin(3 * a) + (R + folga) * Math.sin(a));
});

const extruda = (s: THREE.Shape, depth: number, bevel = 0) => {
  const g = new THREE.ExtrudeGeometry(s, {depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 48});
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
};

// lado do rotor: arco que passa pelas duas pontas e pelo meio (R − 2e, menos a folga)
const formaRotor = () => {
  const r = R - 0.004, meio = R - 2 * E - 0.004, corda = r * Math.sin(Math.PI / 3), base = r / 2;
  const h = meio - base, raio = (corda * corda + h * h) / (2 * h), c = meio - raio;
  const s = new THREE.Shape(), aMax = Math.asin(corda / raio), pts: THREE.Vector2[] = [];
  for (let k = 0; k < 3; k++) {
    const dir = Math.PI / 3 + (k * 2 * Math.PI) / 3;
    for (let i = 0; i < 24; i++) {
      const a = -aMax + (i / 24) * 2 * aMax, x = c + raio * Math.cos(a), y = raio * Math.sin(a);
      pts.push(new THREE.Vector2(x * Math.cos(dir) - y * Math.sin(dir), x * Math.sin(dir) + y * Math.cos(dir)));
    }
  }
  s.setFromPoints(pts);
  const furo = new THREE.Path(), dentes = 34, rf = R * 0.44;
  for (let i = 0; i <= dentes * 4; i++) {
    const a = -(i / (dentes * 4)) * Math.PI * 2, rr = rf + (i % 4 < 2 ? 0 : 0.005);
    i ? furo.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : furo.moveTo(rr * Math.cos(a), rr * Math.sin(a));
  }
  s.holes.push(furo);
  return s;
};

const Rotor: React.FC<{ang: number; z: number}> = ({ang, z}) => {
  const g = useMemo(() => ({corpo: extruda(formaRotor(), W * 0.94, 0.0025), manga: new THREE.CylinderGeometry(R * 0.4, R * 0.4, W * 0.9, 48).rotateX(Math.PI / 2)}), []);
  return (
    <group position={[E * Math.cos(ang), E * Math.sin(ang), z]}>
      <group rotation={[0, 0, ang / 3]}>
        <mesh geometry={g.corpo}><meshPhysicalMaterial color="#e0a05c" metalness={0.8} roughness={0.38} emissive="#b8702c" emissiveIntensity={0.1} fog={false} /></mesh>
        {[0, 1, 2].map((k) => {
          const a = (k * 2 * Math.PI) / 3;
          return (
            <mesh key={k} position={[(R - 0.004) * Math.cos(a), (R - 0.004) * Math.sin(a), 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.012, 0.0045, W * 0.97]} /><meshStandardMaterial color="#ffffff" metalness={1} roughness={0.15} emissive="#ffb066" emissiveIntensity={0.35} />
            </mesh>
          );
        })}
      </group>
      {/* excêntrico do eixo: gira 3x mais rápido que o rotor */}
      <mesh geometry={g.manga} rotation={[0, 0, ang]}><meshStandardMaterial color="#8d949c" metalness={1} roughness={0.25} /></mesh>
    </group>
  );
};

const Carcaca: React.FC<{z: number}> = ({z}) => {
  const g = useMemo(() => {
    const fora = new THREE.Shape(trocoide(0.03)), dentro = new THREE.Path(trocoide(0.001).reverse());
    fora.holes.push(dentro);
    const fio = (f: number, zz: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trocoide(f, 90).map((p) => new THREE.Vector3(p.x, p.y, zz)), true), 200, 0.0014, 6, true);
    return {anel: extruda(fora, W, 0.002), fios: [fio(0.001, W / 2), fio(0.03, W / 2), fio(0.03, -W / 2)]};
  }, []);
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={g.anel} renderOrder={3}><meshPhysicalMaterial color="#9fb4c8" metalness={0.5} roughness={0.2} transparent opacity={0.26} depthWrite={false} side={THREE.DoubleSide} envMapIntensity={1.6} /></mesh>
      {g.fios.map((f, i) => <mesh key={i} geometry={f}><meshBasicMaterial color={i ? '#8fa6bb' : '#ffffff'} /></mesh>)}
      {/* parafusos de tensão */}
      {Array.from({length: 12}, (_, i) => {
        const p = trocoide(0.016, 12)[i];
        return <mesh key={i} position={[p.x, p.y, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.004, 0.004, W * 1.04, 12]} /><meshStandardMaterial color="#c9d0d6" metalness={1} roughness={0.3} /></mesh>;
      })}
    </group>
  );
};

const Turbo: React.FC<{p: [number, number, number]; giro: number}> = ({p, giro}) => (
  <group position={p}>
    {[[0.05, '#aeb6bd'], [-0.05, '#7d6450']].map(([z, c]) => (
      <group key={String(c)} position={[0, 0, z as number]}>
        <mesh><torusGeometry args={[0.045, 0.02, 20, 48]} /><meshStandardMaterial color={c as string} metalness={1} roughness={0.32} /></mesh>
        <mesh position={[0.055, 0.04, 0]}><cylinderGeometry args={[0.017, 0.017, 0.08, 24]} /><meshStandardMaterial color={c as string} metalness={1} roughness={0.32} /></mesh>
      </group>
    ))}
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.1, 24]} /><meshStandardMaterial color="#6b7178" metalness={1} roughness={0.4} /></mesh>
    <group position={[0, 0, 0.062]} rotation={[0, 0, giro]}>
      {Array.from({length: 9}, (_, i) => <mesh key={i} rotation={[0.5, 0, (i / 9) * Math.PI * 2]}><boxGeometry args={[0.062, 0.003, 0.012]} /><meshStandardMaterial color="#e8edf1" metalness={1} roughness={0.2} /></mesh>)}
    </group>
  </group>
);

export const Motor: React.FC<{ang: number}> = ({ang}) => {
  const canos = useMemo(() => [[0.2, 0.06], [0.2, -0.13]].map(([x, z], i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(R * 0.75, -0.05, Z_ROTOR[i]), new THREE.Vector3(R + 0.045, -0.07, Z_ROTOR[i]), new THREE.Vector3(x, -0.02, z - 0.01),
  ]), 30, 0.016, 16)), []);
  return (
    <group>
      {/* eixo maior da carcaça na vertical, como no carro */}
      <group rotation={[0, 0, Math.PI / 2]}>
        {Z_ROTOR.map((z, i) => <React.Fragment key={z}><Rotor ang={ang + i * Math.PI} z={z} /><Carcaca z={z} /></React.Fragment>)}
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.42, 32]} /><meshStandardMaterial color="#dfe4e8" metalness={1} roughness={0.18} /></mesh>
      {canos.map((c, i) => <mesh key={i} geometry={c}><meshStandardMaterial color="#8a6a50" metalness={1} roughness={0.35} /></mesh>)}
      <Turbo p={[0.235, 0, 0.07]} giro={ang * 4} />
      <Turbo p={[0.235, 0, -0.13]} giro={ang * 4 + 1} />
      {/* velas: duas por rotor */}
      {Z_ROTOR.flatMap((z) => [-0.022, 0.022].map((y) => <mesh key={z + '_' + y} position={[-R - 0.028, y, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.008, 0.05, 12]} /><meshStandardMaterial color="#f2f2ee" roughness={0.4} /></mesh>))}
    </group>
  );
};
