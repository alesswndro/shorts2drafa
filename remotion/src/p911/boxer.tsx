// Motor boxer de 6 cilindros (9A2, 3.0 biturbo) em código, em metros e na escala real.
// Origem no virabrequim, no meio do motor; virabrequim ao longo de Z (+Z = câmbio e eixo traseiro); cilindros deitados em X.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Turbo} from '../rx7/motor';

export const CURSO = 0.0764, DIAM = 0.091; // 9A2: 91 × 76,4 mm
const RM = CURSO / 2; // raio da manivela
const BIELA = 0.138;
const PASSO = 0.118; // distância entre cilindros
const DESL = 0.019; // uma bancada fica um pouco à frente da outra (cada biela tem o seu moente)
const TOPO = RM + BIELA + 0.03; // coroa do pistão no ponto morto superior
const CIL0 = 0.088, CIL1 = TOPO + 0.006; // começo e fim da camisa
export const CILINDROS = [1, -1].flatMap((s) => [0, 1, 2].map((i) => ({s, i, z: (1 - i) * PASSO + s * DESL})));

const Aco = <meshStandardMaterial color="#d3d9df" metalness={1} roughness={0.24} fog={false} />;
const Vidro = <meshPhysicalMaterial color="#9fb4c8" metalness={0.5} roughness={0.2} transparent opacity={0.17} depthWrite={false} side={THREE.DoubleSide} envMapIntensity={1.3} fog={false} />;
const Fio = <meshBasicMaterial color="#8fa6bb" fog={false} />;

/** posição do pistão (pino) e do moente. Os dois lados têm manivelas a 180°: os pistões opostos abrem e fecham juntos. */
export const cinematica = (s: number, i: number, ang: number) => {
  const th = ang + (i * 2 * Math.PI) / 3;
  const mx = s * RM * Math.cos(th), my = s * RM * Math.sin(th);
  return {mx, my, px: mx + s * Math.sqrt(BIELA * BIELA - my * my)};
};

const usaGeo = () => useMemo(() => {
  const deX = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2); // eixo Y → X
  const r = DIAM / 2 - 0.0012;
  // pistão torneado: saia, três canaletas e coroa rebaixada
  const perfil: [number, number][] = [[0.030, -0.026], [r - 0.001, -0.026], [r, -0.024], [r, 0.008], [r - 0.003, 0.008], [r - 0.003, 0.0105], [r, 0.0105], [r, 0.0145], [r - 0.003, 0.0145], [r - 0.003, 0.017], [r, 0.017], [r, 0.021], [r - 0.003, 0.021], [r - 0.003, 0.023], [r, 0.023], [r, 0.029], [r - 0.0015, 0.03], [0.034, 0.03], [0.03, 0.027], [0, 0.027]];
  const pistao = deX(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 64));
  const camisa = deX(new THREE.CylinderGeometry(DIAM / 2 + 0.003, DIAM / 2 + 0.003, CIL1 - CIL0, 64, 1, true));
  const aro = new THREE.TorusGeometry(DIAM / 2 + 0.003, 0.0013, 8, 80).rotateY(Math.PI / 2);
  // biela: haste afinando do moente pro pistão, com os dois olhos
  const h = new THREE.Shape(); h.moveTo(0.018, -0.0125); h.lineTo(BIELA - 0.012, -0.008); h.lineTo(BIELA - 0.012, 0.008); h.lineTo(0.018, 0.0125); h.closePath();
  const haste = new THREE.ExtrudeGeometry(h, {depth: 0.009, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.002, bevelSegments: 2}).translate(0, 0, -0.0045);
  const olho = (R: number, fr: number, d: number) => {const s = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2, false); s.holes.push(new THREE.Path().absarc(0, 0, fr, 0, Math.PI * 2, true)); return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 40}).translate(0, 0, -d / 2);};
  const pe = olho(0.031, 0.0225, 0.021), cabeca = olho(0.016, 0.0095, 0.02).translate(BIELA, 0, 0);
  // braço do virabrequim: gota com contrapeso
  const b = new THREE.Shape(); b.absarc(RM, 0, 0.029, -Math.PI / 2, Math.PI / 2, false); b.lineTo(-0.004, 0.046); b.absarc(-0.008, 0, 0.05, Math.PI * 0.55, Math.PI * 1.45, false); b.closePath();
  const braco = new THREE.ExtrudeGeometry(b, {depth: 0.007, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2, curveSegments: 32}).translate(0, 0, -0.0035);
  const eixoZ = (R: number, l: number, n = 40) => new THREE.CylinderGeometry(R, R, l, n).rotateX(Math.PI / 2);
  const caixa = (x: number, y: number, z: number, q: number) => new RoundedBoxGeometry(x, y, z, 5, q);
  const bloco = caixa(0.17, 0.2, 0.47, 0.03), banco = caixa(CIL1 - CIL0 + 0.01, 0.125, 0.43, 0.02), cabecote = caixa(0.082, 0.165, 0.44, 0.018), tampa = caixa(0.03, 0.15, 0.42, 0.014);
  // contorno arredondado (moldura fina) de uma caixa, no plano YZ ou XY
  const moldura = (w: number, a: number, q: number) => {
    const s = new THREE.Shape(), x = w / 2, y = a / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.getSpacedPoints(160).slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 0)), true), 320, 0.0011, 6, true);
  };
  const fioBloco = moldura(0.17, 0.2, 0.03), fioCab = moldura(0.44, 0.165, 0.018).rotateY(Math.PI / 2);
  // polia dentada da frente do comando e volante do motor
  return {pistao, camisa, aro, haste, pe, cabeca, braco, moente: eixoZ(0.022, 0.03), munhao: eixoZ(0.028, 0.03), arvore: eixoZ(0.024, 0.08), volante: eixoZ(0.13, 0.018, 80), coroa: new THREE.TorusGeometry(0.13, 0.006, 10, 100), polia: eixoZ(0.066, 0.026, 64), poliaAro: new THREE.TorusGeometry(0.066, 0.004, 10, 80), pinoP: eixoZ(0.0095, 0.068), bloco, banco, cabecote, tampa, fioBloco, fioCab};
}, []);
type Geo = ReturnType<typeof usaGeo>;

const Cilindro: React.FC<{g: Geo; s: number; i: number; z: number; ang: number}> = ({g, s, i, z, ang}) => {
  const {mx, my, px} = cinematica(s, i, ang), gira = Math.atan2(my, mx);
  return (
    <group position={[0, 0, z]}>
      <group position={[mx, my, 0]} rotation={[0, 0, Math.atan2(-my, px - mx)]}>
        <mesh geometry={g.haste}>{Aco}</mesh><mesh geometry={g.pe}>{Aco}</mesh><mesh geometry={g.cabeca}>{Aco}</mesh>
      </group>
      <mesh geometry={g.pinoP} position={[px, 0, 0]}>{Aco}</mesh>
      <mesh geometry={g.pistao} position={[px, 0, 0]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}><primitive object={PISTAO} attach="material" /></mesh>
      <mesh geometry={g.moente} position={[mx, my, 0]}>{Aco}</mesh>
      {[-0.0155, 0.0155].map((d) => <mesh key={d} geometry={g.braco} position={[0, 0, d]} rotation={[0, 0, gira]}>{Aco}</mesh>)}
      <mesh geometry={g.camisa} position={[(s * (CIL0 + CIL1)) / 2, 0, 0]} renderOrder={3}>{Vidro}</mesh>
      {[CIL0, CIL1].map((x) => <mesh key={x} geometry={g.aro} position={[s * x, 0, 0]}><meshBasicMaterial color={x === CIL1 ? '#ffffff' : '#8fa6bb'} fog={false} /></mesh>)}
    </group>
  );
};
const PISTAO = new THREE.MeshPhysicalMaterial({color: '#e0a05c', metalness: 0.8, roughness: 0.36, emissive: '#b8702c', emissiveIntensity: 0.16, side: THREE.DoubleSide, fog: false});

export const Boxer: React.FC<{ang: number; giroTurbo?: number}> = ({ang, giroTurbo}) => {
  const g = usaGeo(), xc = CIL1 + 0.041;
  const canos = useMemo(() => [1, -1].flatMap((s) => [
    ...[PASSO, 0, -PASSO].map((z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * xc, -0.07, z + s * DESL), new THREE.Vector3(s * (xc + 0.005), -0.115, z + s * DESL - 0.01), new THREE.Vector3(s * (xc + 0.01), -0.135, z - 0.05), new THREE.Vector3(s * (xc + 0.012), -0.135, -0.2)]), 40, 0.0165, 16)),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * (xc + 0.012), -0.135, -0.18), new THREE.Vector3(s * (xc + 0.012), -0.13, -0.25), new THREE.Vector3(s * (xc + 0.005), -0.1, -0.29)]), 30, 0.023, 20),
  ]), [xc]);
  const giro = giroTurbo ?? ang * 4;
  return (
    <group>
      {CILINDROS.map((c) => <Cilindro key={`${c.s}${c.i}`} g={g} ang={ang} {...c} />)}
      {/* munhões entre os pares, árvore de saída, volante (lado do câmbio) e polia (lado do para-choque) */}
      {[1.5, 0.5, -0.5, -1.5].map((k) => <mesh key={k} geometry={g.munhao} position={[0, 0, k * PASSO]} scale={[1, 1, 1.3]}>{Aco}</mesh>)}
      <mesh geometry={g.arvore} position={[0, 0, 0.225]}>{Aco}</mesh><mesh geometry={g.arvore} position={[0, 0, -0.225]}>{Aco}</mesh>
      <group position={[0, 0, 0.258]} rotation={[0, 0, ang]}><mesh geometry={g.volante}><meshStandardMaterial color="#4b525a" metalness={0.9} roughness={0.42} fog={false} /></mesh><mesh geometry={g.coroa}>{Aco}</mesh></group>
      <group position={[0, 0, -0.262]} rotation={[0, 0, ang]}>
        <mesh geometry={g.polia}><meshStandardMaterial color="#3a3f46" metalness={0.9} roughness={0.4} fog={false} /></mesh>
        <mesh geometry={g.poliaAro} position={[0, 0, -0.012]}>{Aco}</mesh>
        {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.034 * Math.cos(k * 1.2566), 0.034 * Math.sin(k * 1.2566), -0.015]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.005, 0.005, 0.008, 6]} />{Aco}</mesh>)}
      </group>
      {/* bloco e cabeçotes: vidro com contorno, pra ver tudo se mexendo */}
      <mesh geometry={g.bloco} renderOrder={3}>{Vidro}</mesh>
      {[0.235, -0.235].map((z) => <mesh key={z} geometry={g.fioBloco} position={[0, 0, z]}>{Fio}</mesh>)}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={g.banco} position={[(s * (CIL0 + CIL1)) / 2, 0, s * DESL]} renderOrder={3}>{Vidro}</mesh>
          <mesh geometry={g.cabecote} position={[s * xc, 0, s * DESL]} renderOrder={4}>{Vidro}</mesh>
          {[-0.041, 0.041].map((d) => <mesh key={d} geometry={g.fioCab} position={[s * (xc + d), 0, s * DESL]}>{Fio}</mesh>)}
          <mesh geometry={g.tampa} position={[s * (xc + 0.056), 0, s * DESL]}><meshStandardMaterial color="#3d434a" metalness={0.75} roughness={0.42} fog={false} /></mesh>
          {/* dois comandos por cabeçote */}
          {[0.042, -0.042].map((y) => (
            <group key={y} position={[s * (xc + 0.012), y, s * DESL]} rotation={[0, 0, ang / 2]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.009, 0.009, 0.42, 20]} />{Aco}</mesh>
              {[1, 0, -1].flatMap((k) => [-0.018, 0.018].map((d) => <mesh key={`${k}${d}`} position={[0.006 * Math.cos(k * 2.1), 0.006 * Math.sin(k * 2.1), k * PASSO + d]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0155, 0.0155, 0.011, 28]} />{Aco}</mesh>))}
            </group>
          ))}
        </group>
      ))}
      {canos.map((c, k) => <mesh key={k} geometry={c}><meshStandardMaterial color="#8a6a50" metalness={1} roughness={0.36} fog={false} /></mesh>)}
      {[1, -1].map((s) => <group key={s} position={[s * (xc + 0.005), -0.075, -0.33]} rotation={[0, Math.PI, 0]} scale={1.15}><Turbo p={[0, 0, 0]} giro={giro * s} /></group>)}
    </group>
  );
};

/** câmbio e diferencial em vidro e as duas semi-árvores: o "eixo traseiro". Origem no centro das rodas. */
export const EixoTraseiro: React.FC<{giro: number; larg?: number}> = ({giro, larg = 0.66}) => {
  const g = useMemo(() => {
    const cx = new THREE.LatheGeometry(([[0.15, -0.085], [0.152, -0.07], [0.135, -0.02], [0.115, 0.06], [0.1, 0.2], [0.092, 0.42], [0.07, 0.45], [0, 0.45]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 56).rotateX(Math.PI / 2);
    const aro = (r: number, z: number) => new THREE.TorusGeometry(r, 0.0012, 8, 90).translate(0, 0, z);
    const sanf = new THREE.LatheGeometry(Array.from({length: 25}, (_, i) => new THREE.Vector2((0.048 - 0.02 * (i / 24)) + (i % 4 < 2 ? 0.004 : 0), i * 0.0032)), 36);
    return {cx, aros: [aro(0.152, -0.07), aro(0.115, 0.06), aro(0.092, 0.42)], sanf};
  }, []);
  const Borracha = <meshStandardMaterial color="#1a1c1f" roughness={0.6} side={THREE.DoubleSide} />;
  return (
    <group>
      <mesh geometry={g.cx} renderOrder={3}>{Vidro}</mesh>
      {g.aros.map((a, i) => <mesh key={i} geometry={a}>{Fio}</mesh>)}
      <group rotation={[giro, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.075, 0.075, 0.03, 56]} /><meshStandardMaterial color="#8d949c" metalness={1} roughness={0.3} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.12, 40]} /><meshStandardMaterial color="#aeb5bc" metalness={1} roughness={0.28} /></mesh>
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh position={[(s * larg) / 2 + s * 0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.0165, 0.0165, larg - 0.06, 28]} />{Aco}</mesh>
            <mesh geometry={g.sanf} position={[s * 0.15, 0, 0]} rotation={[0, 0, (-s * Math.PI) / 2]}>{Borracha}</mesh>
            <mesh position={[s * 0.135, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.052, 0.052, 0.035, 36]} />{Aco}</mesh>
            <mesh geometry={g.sanf} position={[s * (larg - 0.07), 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>{Borracha}</mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
