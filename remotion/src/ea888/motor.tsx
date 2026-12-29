// EA888 2.0 (3ª geração) em código, em metros e na escala real.
// Origem no centro do virabrequim; virabrequim ao longo de X (−X = corrente de comando, +X = volante);
// cilindros em pé (+Y); lado de admissão −Z, lado de escape (coletor no cabeçote e turbo) +Z.
// Cada peça tem um "monta" de 0 (vista explodida, longe do lugar) a 1 (encaixada).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Turbo} from '../rx7/motor';

export const CURSO = 0.0928, DIAM = 0.0825; // 82,5 × 92,8 mm = 1984 cm³
export const RM = CURSO / 2, BIELA = 0.144, PASSO = 0.088, CH = 0.031;
export const DECK = RM + BIELA + CH + 0.002; // topo do bloco
const BAIXO = -0.105; // fundo do bloco (sem cárter)
const CAB = 0.125; // altura do cabeçote
export const TOPO_CAB = DECK + CAB;
export const XS = [-1.5, -0.5, 0.5, 1.5].map((k) => k * PASSO); // cilindros 1–4
const FASE = [0, Math.PI, Math.PI, 0]; // 1 e 4 juntos, 2 e 3 a 180°
const LARG = 0.205, COMP = 4 * PASSO + 0.07;
export const AZUL = '#7FB2FF';

const Aco = <meshStandardMaterial color="#d3d9df" metalness={1} roughness={0.24} />;
// aço forjado das bielas e contrapesos: fosco, pra não estourar no brilho da luz de cima
const Forjado = <meshStandardMaterial color="#8e959c" metalness={0.8} roughness={0.5} />;
const Escuro = <meshStandardMaterial color="#6a7178" metalness={0.85} roughness={0.45} />;
const fio = (cor = AZUL, o = 1) => <lineBasicMaterial color={cor} transparent opacity={o} depthWrite={false} />;

export const cinematica = (i: number, ang: number) => {
  const th = ang + FASE[i], my = RM * Math.cos(th), mz = RM * Math.sin(th);
  const py = my + Math.sqrt(BIELA * BIELA - mz * mz);
  return {my, mz, py, phi: Math.atan2(-mz, py - my), th};
};
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export const usaGeo = () => useMemo(() => {
  const ret = (w: number, d: number, q: number) => {
    const s = new THREE.Shape(), x = w / 2, y = d / 2;
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y);
    s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    return s;
  };
  // bloco: placa com os 4 furos dos cilindros, extrudada pra cima (de BAIXO até DECK)
  const sb = ret(COMP, LARG, 0.02);
  XS.forEach((x) => sb.holes.push(new THREE.Path().absarc(x, 0, DIAM / 2, 0, Math.PI * 2, true)));
  [-2, -1, 0, 1, 2].forEach((k) => [-1, 1].forEach((l) => sb.holes.push(new THREE.Path().absarc(k * PASSO, l * 0.072, 0.0065, 0, Math.PI * 2, true))));
  const bloco = new THREE.ExtrudeGeometry(sb, {depth: DECK - BAIXO, bevelEnabled: false, curveSegments: 48}).rotateX(-Math.PI / 2).translate(0, BAIXO, 0);
  // y do shape vira −z depois do rotateX(−90°): como é simétrico em z, tanto faz
  // contorno só do topo e das quinas: os furos vistos no fundo poluíam o raio-x
  const blocoFio = (() => {
    const p = new THREE.EdgesGeometry(bloco, 25).attributes.position, v: number[] = [];
    for (let i = 0; i < p.count; i += 2) {
      const baixo = (k: number) => p.getY(k) < DECK - 0.01, fora = (k: number) => Math.abs(p.getZ(k)) > LARG / 2 - 0.025 || Math.abs(p.getX(k)) > COMP / 2 - 0.004;
      if ((baixo(i) || baixo(i + 1)) && !(fora(i) && fora(i + 1))) continue;
      v.push(p.getX(i), p.getY(i), p.getZ(i), p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1));
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  })();
  // camisas (anéis dos cilindros no topo)
  const aro = new THREE.TorusGeometry(DIAM / 2, 0.0012, 8, 80).rotateX(Math.PI / 2);
  // pistão em pé
  const r = DIAM / 2 - 0.0012;
  const perfil: [number, number][] = [[0.028, -0.032], [r - 0.001, -0.032], [r, -0.03], [r, 0.006], [r - 0.003, 0.006], [r - 0.003, 0.0085], [r, 0.0085], [r, 0.0125], [r - 0.003, 0.0125], [r - 0.003, 0.015], [r, 0.015], [r, 0.019], [r - 0.003, 0.019], [r - 0.003, 0.021], [r, 0.021], [r, CH - 0.001], [r - 0.0015, CH], [0.03, CH], [0.026, CH - 0.004], [0, CH - 0.004]];
  const pistao = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  // biela em pé (+Y), espessura em X
  const h = new THREE.Shape(); h.moveTo(-0.0125, 0.02); h.lineTo(-0.008, BIELA - 0.012); h.lineTo(0.008, BIELA - 0.012); h.lineTo(0.0125, 0.02); h.closePath();
  const haste = new THREE.ExtrudeGeometry(h, {depth: 0.01, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.002, bevelSegments: 2}).translate(0, 0, -0.005).rotateY(Math.PI / 2);
  const olho = (R: number, fr: number, d: number) => {const s = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2, false); s.holes.push(new THREE.Path().absarc(0, 0, fr, 0, Math.PI * 2, true)); return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 40}).translate(0, 0, -d / 2).rotateY(Math.PI / 2);};
  const pe = olho(0.032, 0.024, 0.022), cabeca = olho(0.016, 0.01, 0.022).translate(0, BIELA, 0);
  // braço do virabrequim: gota com contrapeso (manivela pra +Y antes de girar)
  const b = new THREE.Shape(); b.absarc(0, RM, 0.03, 0, Math.PI, false); b.lineTo(-0.05, -0.006); b.absarc(0, -0.008, 0.055, Math.PI * 0.95, Math.PI * 2.05, false); b.closePath();
  const braco = new THREE.ExtrudeGeometry(b, {depth: 0.008, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2, curveSegments: 32}).translate(0, 0, -0.004).rotateY(Math.PI / 2);
  const eixoX = (R: number, l: number, n = 40) => new THREE.CylinderGeometry(R, R, l, n).rotateZ(Math.PI / 2);
  // cabeçote: caixa de alumínio + tampa de válvulas
  const cabecote = new RoundedBoxGeometry(COMP, CAB, LARG + 0.01, 5, 0.012).translate(0, DECK + CAB / 2, 0);
  const cabFio = new THREE.EdgesGeometry(cabecote, 25);
  const tampa = new RoundedBoxGeometry(COMP - 0.02, 0.05, LARG - 0.02, 5, 0.02).translate(0, TOPO_CAB + 0.025, 0);
  // coletor de escape dentro do cabeçote: 4 dutos (2 válvulas cada) que se juntam numa saída só, no meio do lado +Z
  const saida = new THREE.Vector3(0, DECK + 0.055, LARG / 2 + 0.012);
  const dutos = XS.map((x) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, DECK + 0.012, 0.02), new THREE.Vector3(x, DECK + 0.045, 0.055), new THREE.Vector3(x * 0.55, DECK + 0.055, 0.085), new THREE.Vector3(x * 0.12, DECK + 0.055, 0.1), saida.clone(),
  ]), 48, 0.0125, 16));
  // camisa d'água em volta do coletor
  const agua = XS.map((x) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(x - 0.03, DECK + 0.09, 0.03), new THREE.Vector3(x * 0.6, DECK + 0.095, 0.075), new THREE.Vector3(0, DECK + 0.093, 0.098), new THREE.Vector3(-x * 0.6, DECK + 0.09, 0.075),
  ]), 48, 0.006, 10)).concat([-1, 1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-COMP / 2 + 0.03, DECK + 0.02 + (s + 1) * 0.033, 0.09), new THREE.Vector3(0, DECK + 0.02 + (s + 1) * 0.033, 0.108), new THREE.Vector3(COMP / 2 - 0.03, DECK + 0.02 + (s + 1) * 0.033, 0.09),
  ]), 60, 0.006, 10)));
  // corrente de comando: polia do virabrequim e as duas dos comandos
  const rodas: [number, number, number][] = [[0, 0, 0.03], [TOPO_CAB - 0.02, -0.055, 0.046], [TOPO_CAB - 0.02, 0.055, 0.046]];
  const casca = (() => {
    const pts: THREE.Vector2[] = [];
    rodas.forEach(([y, z, R]) => {for (let i = 0; i < 90; i++) {const a = (i / 90) * Math.PI * 2; pts.push(new THREE.Vector2(z + (R + 0.004) * Math.cos(a), y + (R + 0.004) * Math.sin(a)));}});
    pts.sort((p, q) => p.x - q.x || p.y - q.y);
    const cr = (o: THREE.Vector2, a: THREE.Vector2, c: THREE.Vector2) => (a.x - o.x) * (c.y - o.y) - (a.y - o.y) * (c.x - o.x);
    const lo: THREE.Vector2[] = [], hi: THREE.Vector2[] = [];
    pts.forEach((p) => {while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p);});
    [...pts].reverse().forEach((p) => {while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p);});
    const ch = lo.slice(0, -1).concat(hi.slice(0, -1));
    return new THREE.CatmullRomCurve3(ch.map((p) => new THREE.Vector3(0, p.y, p.x)), true, 'centripetal');
  })();
  // volante de verdade: 125 mm de raio, cremalheira dentada, pista rebaixada, 8 furos e 6 parafusos no centro
  const sv = new THREE.Shape(); const ND = 129;
  for (let i = 0; i < ND; i++) [[0, 0.1225], [0.3, 0.1225], [0.42, 0.1265], [0.72, 0.1265], [0.84, 0.1225]].forEach(([f, R], j) => {const a = ((i + f) / ND) * Math.PI * 2; if (i + j) sv.lineTo(R * Math.cos(a), R * Math.sin(a)); else sv.moveTo(R, 0);});
  sv.closePath(); sv.holes.push(new THREE.Path().absarc(0, 0, 0.1, 0, Math.PI * 2, true));
  const dentes = new THREE.ExtrudeGeometry(sv, {depth: 0.012, bevelEnabled: false, curveSegments: 80}).translate(0, 0, -0.006).rotateY(Math.PI / 2);
  const sd = new THREE.Shape().absarc(0, 0, 0.1, 0, Math.PI * 2, false);
  for (let i = 0; i < 8; i++) {const a = (i / 8) * Math.PI * 2; sd.holes.push(new THREE.Path().absarc(0.062 * Math.cos(a), 0.062 * Math.sin(a), 0.0125, 0, Math.PI * 2, true));}
  const disco = new THREE.ExtrudeGeometry(sd, {depth: 0.01, bevelEnabled: false, curveSegments: 64}).translate(0, 0, -0.007).rotateY(Math.PI / 2);
  const pista = new THREE.LatheGeometry([[0.079, 0], [0.08, 0.006], [0.098, 0.006], [0.099, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 96).rotateZ(-Math.PI / 2);
  const nervura = new RoundedBoxGeometry(0.014, DECK - BAIXO - 0.03, 0.012, 3, 0.005);
  const saia = new RoundedBoxGeometry(COMP + 0.012, 0.045, LARG + 0.03, 4, 0.012).translate(0, BAIXO + 0.0225, 0);
  return {nervura, saia, bloco, blocoFio, aro, pistao, haste, pe, cabeca, braco, moente: eixoX(0.024, 0.024), munhao: eixoX(0.029, 0.026), ponta: eixoX(0.02, 0.06), dentes, disco, pista, cubo: eixoX(0.036, 0.016, 48), paraf: eixoX(0.0055, 0.008, 6), pino: eixoX(0.01, 0.06),
    cabecote, cabFio, tampa, dutos, agua, saida, rodas, casca, comprCasca: casca.getLength()};
}, []);
type Geo = ReturnType<typeof usaGeo>;

/** quanto cada parte já está montada (0 = explodida, 1 = no lugar) e como o motor está sendo mostrado */
export type Estado = {
  ang: number; // ângulo do virabrequim
  bloco: number; vira: number; pistoes: number; cab: number; coman: number; corrente: number; inj: number; turbo: number;
  blocoVidro: number; cabVidro: number; // 0 = sólido, 1 = raio-x
  quente: number; // brilho do coletor (escape) e fluxo da água
  coletor?: number; // coletor e água dentro do cabeçote (0 = ainda não mostra)
  longe?: number; // bicos e turbo fora de quadro até a hora deles
};

const Pistao = new THREE.MeshPhysicalMaterial({color: '#cfd4d9', metalness: 0.85, roughness: 0.32});

export const EA888: React.FC<{e: Estado}> = ({e}) => {
  const g = usaGeo();
  const yVira = -0.34 * (1 - ease(e.vira)), yPist = 0.5 * (1 - ease(e.pistoes)), yCab = 0.78 * (1 - ease(e.cab)), yCom = 1.02 * (1 - ease(e.coman));
  const giroCame = e.ang / 2, col = e.coletor ?? 1, longe = e.longe ?? 0;
  const ferro = useMemo(() => new THREE.MeshStandardMaterial({color: '#5d636a', metalness: 0.75, roughness: 0.48, transparent: true, side: THREE.DoubleSide}), []);
  const alu = useMemo(() => new THREE.MeshStandardMaterial({color: '#b8bec5', metalness: 0.85, roughness: 0.38, transparent: true, side: THREE.DoubleSide}), []);
  ferro.opacity = 1 - 0.9 * e.blocoVidro; ferro.depthWrite = e.blocoVidro < 0.5;
  alu.opacity = 1 - 0.9 * e.cabVidro; alu.depthWrite = e.cabVidro < 0.5;
  const fase = e.ang * 2; // fluxo da água
  return (
    <group>
      {/* bloco */}
      {e.bloco > 0 && <group position={[0, 0.6 * (1 - ease(e.bloco)), 0]}>
        <mesh geometry={g.bloco} material={ferro} renderOrder={e.blocoVidro > 0.5 ? 5 : 0} />
        <lineSegments geometry={g.blocoFio}>{fio(AZUL, 0.25 + 0.75 * e.blocoVidro)}</lineSegments>
        <mesh geometry={g.saia} material={ferro} />
        {[-2, -1, 0, 1, 2].flatMap((k) => [-1, 1].map((l) => <mesh key={`${k}${l}`} geometry={g.nervura} material={ferro} position={[k * PASSO, (DECK + BAIXO) / 2 - 0.01, l * (LARG / 2 + 0.004)]} />))}
        {XS.map((x) => <mesh key={x} geometry={g.aro} position={[x, DECK + 0.001, 0]}><meshBasicMaterial color={e.blocoVidro > 0.3 ? '#ffffff' : '#9aa3b2'} /></mesh>)}
      </group>}
      {/* virabrequim, volante e polia */}
      {e.vira > 0 && <group position={[0, yVira, 0]}>
        {[-2, -1, 0, 1, 2].map((k) => <mesh key={k} geometry={g.munhao} position={[k * PASSO, 0, 0]}>{Aco}</mesh>)}
        {XS.map((x, i) => {const th = e.ang + FASE[i]; return (
          <group key={x} position={[x, 0, 0]} rotation={[th, 0, 0]}>
            <mesh geometry={g.moente} position={[0, RM, 0]}>{Aco}</mesh>
            {[-0.017, 0.017].map((d) => <mesh key={d} geometry={g.braco} position={[d, 0, 0]}>{Forjado}</mesh>)}
          </group>);})}
        <mesh geometry={g.ponta} position={[-2 * PASSO - 0.04, 0, 0]}>{Aco}</mesh>
        <group position={[2 * PASSO + 0.045, 0, 0]} rotation={[e.ang, 0, 0]}>
          <mesh geometry={g.dentes}>{Forjado}</mesh><mesh geometry={g.disco}>{Escuro}</mesh><mesh geometry={g.pista} position={[0.002, 0, 0]}>{Forjado}</mesh><mesh geometry={g.cubo} position={[0.002, 0, 0]}>{Escuro}</mesh>
          {Array.from({length: 6}, (_, k) => {const a = (k / 6) * Math.PI * 2; return <mesh key={k} geometry={g.paraf} position={[0.013, 0.025 * Math.cos(a), 0.025 * Math.sin(a)]}>{Forjado}</mesh>;})}
        </group>
      </group>}
      {/* pistões e bielas */}
      {e.pistoes > 0 && XS.map((x, i) => {
        const {my, mz, py, phi} = cinematica(i, e.ang);
        return (
          <group key={x} position={[x, yPist, 0]}>
            <group position={[0, my, mz]} rotation={[phi, 0, 0]}><mesh geometry={g.haste}>{Forjado}</mesh><mesh geometry={g.pe}>{Forjado}</mesh><mesh geometry={g.cabeca}>{Forjado}</mesh></group>
            <mesh geometry={g.pino} position={[0, py, 0]}>{Aco}</mesh>
            <mesh geometry={g.pistao} position={[0, py, 0]} material={Pistao} />
          </group>
        );
      })}
      {/* cabeçote, com o coletor e a água por dentro */}
      {e.cab > 0 && <group position={[0, yCab, 0]}>
        <mesh geometry={g.cabecote} material={alu} renderOrder={e.cabVidro > 0.5 ? 6 : 0} />
        <lineSegments geometry={g.cabFio}>{fio(AZUL, 0.25 + 0.75 * e.cabVidro)}</lineSegments>
        {e.cabVidro > 0.02 && col > 0 && <>
          {g.dutos.map((d, k) => <mesh key={k} geometry={d}><meshStandardMaterial color="#c56a2c" emissive="#ff5a1e" emissiveIntensity={0.15 + 1.6 * e.quente} metalness={0.6} roughness={0.4} transparent opacity={Math.min(1, e.cabVidro * 1.4) * col} /></mesh>)}
          {g.agua.map((d, k) => <mesh key={k} geometry={d}><meshStandardMaterial color="#2c6fd6" emissive="#4f9dff" emissiveIntensity={0.3 + (0.9 + 0.5 * Math.sin(fase + k)) * e.quente} transparent opacity={Math.min(1, e.cabVidro * 1.2) * 0.85 * col} depthWrite={false} /></mesh>)}
        </>}
        {/* 16 válvulas: 2 de admissão (−Z) e 2 de escape (+Z) por cilindro */}
        {XS.flatMap((x, i) => [-1, 1].flatMap((lado) => [-0.017, 0.017].map((d) => {
          const {th} = cinematica(i, e.ang), lev = Math.max(0, Math.sin(th / 2 + (lado > 0 ? 0 : Math.PI / 2))) ** 3 * 0.009 * Math.min(1, e.coman);
          return (
            <group key={`${i}${lado}${d}`} position={[x + d, DECK + 0.004 - lev, lado * 0.017]} rotation={[lado * 0.25, 0, 0]}>
              <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[0.0135, 0.0105, 0.003, 32]} /><meshStandardMaterial color="#cfd5db" metalness={1} roughness={0.28} /></mesh>
              <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.0028, 0.0028, 0.095, 10]} /><meshStandardMaterial color="#cfd5db" metalness={1} roughness={0.28} /></mesh>
            </group>
          );
        })))}
      </group>}
      {/* comandos (dois), em cima das válvulas */}
      {e.coman > 0 && <group position={[0, yCom, 0]}>
        {[-1, 1].map((lado) => (
          <group key={lado} position={[0, TOPO_CAB - 0.02, lado * 0.055]} rotation={[giroCame, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.011, 0.011, COMP, 20]} />{Aco}</mesh>
            {XS.flatMap((x) => [-0.017, 0.017].map((d) => <mesh key={`${x}${d}`} position={[x + d, 0.006, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.0165, 0.0165, 0.012, 28]} />{Aco}</mesh>))}
            <mesh position={[-COMP / 2 - 0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.046, 0.046, 0.012, 48]} /><meshStandardMaterial color="#3f454c" metalness={0.9} roughness={0.4} /></mesh>
          </group>
        ))}
        <mesh geometry={g.tampa}><meshStandardMaterial color="#1c1f23" metalness={0.4} roughness={0.55} transparent opacity={1 - 0.85 * e.cabVidro} depthWrite={e.cabVidro < 0.5} /></mesh>
        {/* parafusos da tampa e bocal do óleo */}
        {[-2, -1, 0, 1, 2].flatMap((k) => [-1, 1].map((l) => <mesh key={`${k}${l}`} position={[k * (PASSO - 0.004), TOPO_CAB + 0.05, l * 0.076]}><cylinderGeometry args={[0.0065, 0.0065, 0.008, 6]} /><meshStandardMaterial color="#9aa2aa" metalness={0.9} roughness={0.4} transparent opacity={1 - 0.85 * e.cabVidro} /></mesh>))}
        <group position={[-1 * PASSO, TOPO_CAB + 0.058, 0.045]}><mesh><cylinderGeometry args={[0.021, 0.023, 0.018, 40]} /><meshStandardMaterial color="#0e1012" roughness={0.5} transparent opacity={1 - 0.8 * e.cabVidro} /></mesh><mesh position={[0, 0.012, 0]}><boxGeometry args={[0.034, 0.009, 0.007]} /><meshStandardMaterial color="#1b1e22" roughness={0.5} transparent opacity={1 - 0.8 * e.cabVidro} /></mesh></group>
        {/* bobinas de ignição, uma por cilindro */}
        {XS.map((x) => <group key={x} position={[x, TOPO_CAB + 0.05, 0]}>
          <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.014, 0.014, 0.024, 24]} /><meshStandardMaterial color="#121417" roughness={0.5} transparent opacity={1 - 0.7 * e.cabVidro} /></mesh>
          <mesh position={[0, 0.03, -0.012]}><boxGeometry args={[0.032, 0.016, 0.05]} /><meshStandardMaterial color="#17191c" roughness={0.45} transparent opacity={1 - 0.7 * e.cabVidro} /></mesh>
          <mesh position={[0, 0.03, -0.04]}><boxGeometry args={[0.014, 0.012, 0.014]} /><meshStandardMaterial color="#3a3f46" roughness={0.5} transparent opacity={1 - 0.7 * e.cabVidro} /></mesh>
        </group>)}
      </group>}
      {/* corrente: elos correndo pelo contorno das três polias */}
      {e.corrente > 0 && e.coman >= 1 && e.vira >= 1 && (() => {
        const n = 92, v = (e.ang * 0.03) / g.comprCasca, mostra = Math.floor(n * ease(e.corrente));
        return Array.from({length: mostra}, (_, k) => {
          const u = (((k / n - v) % 1) + 1) % 1, p = g.casca.getPointAt(u), tg = g.casca.getTangentAt(u);
          return <mesh key={k} position={[-COMP / 2 - 0.012, p.y, p.z]} rotation={[Math.atan2(tg.z, tg.y), 0, 0]}><boxGeometry args={[0.01, 0.009, 0.004]} /><meshStandardMaterial color="#9aa2aa" metalness={1} roughness={0.35} /></mesh>;
        });
      })()}
      {/* bicos injetores (injeção direta): entram pelo lado de admissão, inclinados pra dentro da câmara */}
      {e.inj > 0 && XS.map((x) => (
        <group key={x} position={[x, DECK + 0.018, -LARG / 2 - 0.03 - (0.3 + 0.7 * longe) * (1 - ease(e.inj))]} rotation={[-1.05, 0, 0]}>
          <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.0075, 0.005, 0.07, 20]} /><meshStandardMaterial color="#d5dae0" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.075, 0]}><cylinderGeometry args={[0.011, 0.011, 0.025, 20]} /><meshStandardMaterial color="#8f979f" metalness={0.6} roughness={0.45} /></mesh>
        </group>
      ))}
      {/* turbo colado na saída do coletor */}
      {e.turbo > 0 && <group position={[0.02, g.saida.y - 0.035, g.saida.z + 0.05 + (0.3 + 1.7 * longe) * (1 - ease(e.turbo))]} rotation={[0, -Math.PI / 2, 0]} scale={0.95}>
        <Turbo p={[0, 0, 0]} giro={e.ang * 5} />
      </group>}
    </group>
  );
};
