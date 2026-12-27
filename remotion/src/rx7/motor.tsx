// Motor 13B-REW em código: dois rotores, carcaça em epitrocoide real, eixo excêntrico e dois turbos.
// Medidas em metros (R = 105 mm, e = 15 mm, largura do rotor = 80 mm), ampliadas por K.
import React, {useMemo} from 'react';
import * as THREE from 'three';

const K = 1.25;
export const R = 0.105 * K, E = 0.015 * K, W = 0.08 * K;
const PLACA = 0.022 * K;
const PASSO = W + PLACA; // distância entre os centros dos dois rotores
export const Z_ROTOR = [PASSO / 2, -PASSO / 2]; // o primeiro é o da frente

export const trocoide = (folga = 0, n = 160) => Array.from({length: n}, (_, i) => {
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
  const furo = new THREE.Path(), dentes = 36, rf = 3 * E; // engrenagem interna do rotor (3e) rola na fixa (2e)
  for (let i = 0; i <= dentes * 4; i++) {
    const a = -(i / (dentes * 4)) * Math.PI * 2, rr = rf + (i % 4 < 2 ? 0 : 0.005);
    i ? furo.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : furo.moveTo(rr * Math.cos(a), rr * Math.sin(a));
  }
  s.holes.push(furo);
  return s;
};

const Rotor: React.FC<{ang: number; z: number; gasto?: number}> = ({ang, z, gasto = 0}) => {
  const g = useMemo(() => ({corpo: extruda(formaRotor(), W * 0.94, 0.0025), manga: new THREE.CylinderGeometry(R * 0.4, R * 0.4, W * 0.8, 48).rotateX(Math.PI / 2)}), []);
  return (
    <group position={[E * Math.cos(ang), E * Math.sin(ang), z]}>
      <group rotation={[0, 0, ang / 3]}>
        <mesh geometry={g.corpo}><meshPhysicalMaterial color="#e0a05c" metalness={0.8} roughness={0.38} emissive="#b8702c" emissiveIntensity={0.1} fog={false} /></mesh>
        {[0, 1, 2].map((k) => {
          const a = (k * 2 * Math.PI) / 3;
          return (
            <group key={k} rotation={[0, 0, a]}>
              {/* fenda escura e a vedação de ápice, que encosta na carcaça e vai gastando */}
              <mesh position={[R - 0.0105, 0, 0]}><boxGeometry args={[0.012, 0.0052, W * 0.955]} /><meshStandardMaterial color="#0c0a09" roughness={0.9} /></mesh>
              <mesh position={[R - 0.0085 - gasto * 0.0016, 0, 0]}><boxGeometry args={[0.0165 - gasto * 0.0032, 0.0034, W * 0.975]} /><meshStandardMaterial color={new THREE.Color('#f4f6f8').lerp(new THREE.Color('#8a6f5c'), gasto)} metalness={0.35} roughness={0.3 + gasto * 0.4} emissive={new THREE.Color('#9fb2c4').lerp(new THREE.Color('#ff5a1c'), gasto)} emissiveIntensity={0.18 + gasto * 0.55} /></mesh>
            </group>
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


// ───────── câmaras: o espaço entre cada lado do rotor e a carcaça, pintado pela fase ─────────
const G = Math.PI / 180;
export const FASES = [
  {nome: 'Admissão', cor: '#3d8fe6'}, {nome: 'Compressão', cor: '#e9b93c'}, {nome: 'Explosão', cor: '#ff6420'}, {nome: 'Escape', cor: '#8f979f'},
];
// posição (graus) do lado k do rotor na carcaça; o ângulo diminui com o tempo
export const posLado = (ang: number, k: number) => ang / 3 / G + 60 + 120 * k;
// 0 admissão (90→0), 1 compressão (0→−90), 2 explosão (−90→−180), 3 escape (180→90)
export const faseDe = (pos: number) => {const p = ((((90 - pos) % 360) + 360) % 360) / 90; return {i: Math.floor(p) % 4, f: p % 1};};

const Camara: React.FC<{ang: number; k: number; z: number; a: number; neutra?: number}> = ({ang, k, z, a, neutra = 0}) => {
  const a0 = ang / 3 + (k * 2 * Math.PI) / 3, n = 28;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {const q = a0 + (i / n) * (2 * Math.PI) / 3; pts.push(new THREE.Vector2(E * Math.cos(3 * q) + R * Math.cos(q), E * Math.sin(3 * q) + R * Math.sin(q)));}
  const r = R - 0.004, meio = R - 2 * E - 0.004, corda = r * Math.sin(Math.PI / 3), h = meio - r / 2, raio = (corda * corda + h * h) / (2 * h), c = meio - raio, m = Math.asin(corda / raio), dir = a0 + Math.PI / 3;
  for (let i = n; i >= 0; i--) {
    const q = -m + (i / n) * 2 * m, x = c + raio * Math.cos(q), y = raio * Math.sin(q);
    pts.push(new THREE.Vector2(E * Math.cos(ang) + x * Math.cos(dir) - y * Math.sin(dir), E * Math.sin(ang) + x * Math.sin(dir) + y * Math.cos(dir)));
  }
  const {i: fi, f} = faseDe(posLado(ang, k));
  const cor = new THREE.Color(FASES[fi].cor).lerp(new THREE.Color(FASES[(fi + 1) % 4].cor), Math.max(0, (f - 0.9) / 0.1) * 0.5).lerp(new THREE.Color('#dfe8f0'), neutra);
  const brilho = fi === 2 ? 0.55 + 1.5 * Math.exp(-f * 5) : 0.42;
  return (
    <mesh position={[0, 0, z - W * 0.46]}>
      <extrudeGeometry args={[new THREE.Shape(pts), {depth: W * 0.9, bevelEnabled: false}]} />
      <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={brilho * (1 - neutra * 0.6)} roughness={0.6} transparent opacity={a * (1 - neutra * 0.5)} depthWrite={false} />
    </mesh>
  );
};

const Fixa: React.FC<{z: number}> = ({z}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(), n = 24;
    for (let i = 0; i <= n * 4; i++) {const a = (i / (n * 4)) * Math.PI * 2, rr = 2 * E + (i % 4 < 2 ? 0 : -0.005); i ? s.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : s.moveTo(rr * Math.cos(a), rr * Math.sin(a));}
    s.holes.push(new THREE.Path().absarc(0, 0, 0.022, 0, Math.PI * 2, true));
    return extruda(s, W * 0.08);
  }, []);
  return <mesh geometry={g} position={[0, 0, z + W * 0.45]}><meshStandardMaterial color="#c3c9cf" metalness={1} roughness={0.3} /></mesh>;
};

// ───────── turbo: caracol que engrossa até a saída ─────────
const caracol = (saida: number, sentido: 1 | -1) => {
  const N = 90, M = 20, L = 0.05, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, reto = Math.max(0, u - 0.85) / 0.15, v = Math.min(1, u / 0.85), a = v * 5.9, tr = 0.009 + 0.0125 * v, rc = 0.036 + 0.0135 * v;
    const cx = rc * Math.cos(a) - Math.sin(a) * L * reto, cy = rc * Math.sin(a) + Math.cos(a) * L * reto;
    for (let j = 0; j <= M; j++) {const b = (j / M) * Math.PI * 2; pos.push((cx + Math.cos(a) * tr * Math.cos(b)) * sentido, cy + Math.sin(a) * tr * Math.cos(b), tr * Math.sin(b));}
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, q, p + 1, q, q + 1, p + 1);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.rotateZ(saida); g.computeVertexNormals();
  return g;
};
export const Turbo: React.FC<{p: [number, number, number]; giro: number}> = ({p, giro}) => {
  const g = useMemo(() => ({
    frio: caracol(0.9, 1), quente: caracol(-2.2, -1),
    boca: new THREE.LatheGeometry([[0.0255, -0.012], [0.0255, 0.018], [0.029, 0.03], [0.0315, 0.031], [0.0315, 0.026], [0.029, 0.012], [0.029, -0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 48).rotateX(Math.PI / 2),
    cubo: new THREE.LatheGeometry([[0, 0.012], [0.003, 0.0105], [0.005, 0.004], [0.009, -0.008], [0.022, -0.014]].map(([x, y]) => new THREE.Vector2(x, y)), 32).rotateX(Math.PI / 2),
  }), []);
  const Al = <meshStandardMaterial color="#c2c8ce" metalness={0.95} roughness={0.34} side={THREE.DoubleSide} />;
  const Fe = <meshStandardMaterial color="#6d5344" metalness={0.8} roughness={0.55} side={THREE.DoubleSide} />;
  return (
    <group position={p}>
      <mesh geometry={g.frio} position={[0, 0, 0.042]}>{Al}</mesh><mesh geometry={g.quente} position={[0, 0, -0.045]}>{Fe}</mesh>
      <mesh geometry={g.boca} position={[0, 0, 0.056]}>{Al}</mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.019, 0.019, 0.075, 32]} /><meshStandardMaterial color="#4d5257" metalness={0.9} roughness={0.5} /></mesh>
      {[0.024, -0.024].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.006, 48]} /><meshStandardMaterial color="#8d949b" metalness={1} roughness={0.35} /></mesh>)}
      {Array.from({length: 8}, (_, i) => {const a = (i / 8) * Math.PI * 2; return <mesh key={i} position={[0.035 * Math.cos(a), 0.035 * Math.sin(a), 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0028, 0.0028, 0.062, 6]} /><meshStandardMaterial color="#d8dde2" metalness={1} roughness={0.3} /></mesh>;})}
      <group position={[0, 0, 0.06]} rotation={[0, 0, giro]}>
        <mesh geometry={g.cubo}><meshStandardMaterial color="#eef1f4" metalness={1} roughness={0.2} side={THREE.DoubleSide} /></mesh>
        {Array.from({length: 12}, (_, i) => <group key={i} rotation={[0, 0, (i / 12) * Math.PI * 2]}><mesh position={[0.0135, 0, 0]} rotation={[0.65, 0, 0]}><boxGeometry args={[0.0205, 0.0012, i % 2 ? 0.01 : 0.016]} /><meshStandardMaterial color="#eef1f4" metalness={1} roughness={0.22} /></mesh></group>)}
      </group>
    </group>
  );
};

export type MotorProps = {ang: number; atras?: number; turbos?: number; camaras?: [number, number, number]; neutra?: number; fundo?: boolean; gasto?: number; giroTurbo?: number};
// atras: 0 = só o rotor da frente, 1 = os dois. turbos: 0 → 1 (entram pelo lado). camaras: opacidade de cada lado.
export const Motor: React.FC<MotorProps> = ({ang, atras = 1, turbos = 1, camaras, neutra = 0, fundo = false, gasto = 0, giroTurbo}) => {
  const canos = useMemo(() => [0.065, -0.135].map((z, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-R * 0.75, -0.05, Z_ROTOR[i]), new THREE.Vector3(-R - 0.045, -0.075, Z_ROTOR[i]), new THREE.Vector3(-0.2, -0.045, z - 0.045),
  ]), 30, 0.015, 16)), []);
  const chapa = useMemo(() => new THREE.ExtrudeGeometry(new THREE.Shape(trocoide(0.03)), {depth: 0.012, bevelEnabled: false}), []);
  const giro = giroTurbo ?? ang * 4;
  return (
    <group>
      {/* eixo maior da carcaça na vertical, como no carro */}
      <group rotation={[0, 0, Math.PI / 2]}>
        {Z_ROTOR.map((z0, i) => {
          if (i === 1 && atras <= 0) return null;
          const z = z0 - (i === 1 ? (1 - atras) * 0.45 : 0);
          return <React.Fragment key={z0}><Rotor ang={ang + i * Math.PI} z={z} gasto={gasto} /><Carcaca z={z} />{i === 0 && <Fixa z={z} />}</React.Fragment>;
        })}
        {camaras && camaras.map((a, k) => a > 0 && <Camara key={k} ang={ang} k={k} z={Z_ROTOR[0]} a={a} neutra={neutra} />)}
        {fundo && <mesh geometry={chapa} position={[0, 0, Z_ROTOR[0] - W / 2 - 0.014]}><meshStandardMaterial color="#15181c" metalness={0.6} roughness={0.55} /></mesh>}
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, atras > 0 ? 0 : 0.08]}><cylinderGeometry args={[0.02, 0.02, atras > 0 ? 0.34 : 0.17, 32]} /><meshStandardMaterial color="#dfe4e8" metalness={1} roughness={0.18} /></mesh>
      {turbos > 0 && <group position={[-(1 - turbos) * 0.5, 0, 0]}>
        {canos.map((c, i) => <mesh key={i} geometry={c}><meshStandardMaterial color="#8a6a50" metalness={1} roughness={0.35} /></mesh>)}
        <Turbo p={[-0.235, 0.01, 0.065]} giro={giro} /><Turbo p={[-0.235, 0.01, -0.135]} giro={giro + 1} />
      </group>}
      {/* velas: duas por rotor, do lado oposto ao das janelas de admissão e escape */}
      {Z_ROTOR.slice(0, atras >= 1 ? 2 : 1).flatMap((z) => [-0.022, 0.022].map((y) => <mesh key={z + '_' + y} position={[R + 0.028, y, z]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.006, 0.008, 0.05, 12]} /><meshStandardMaterial color="#f2f2ee" roughness={0.4} /></mesh>))}
    </group>
  );
};
