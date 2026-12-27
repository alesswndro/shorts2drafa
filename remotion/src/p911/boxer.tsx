// Motor boxer de 6 cilindros (9A2, 3.0 biturbo) em código, em metros.
// Origem no centro do motor; virabrequim ao longo de Z; cilindros deitados em X (3 de cada lado).
import React, {useMemo} from 'react';
import * as THREE from 'three';

export const CURSO = 0.0764; // curso do 9A2: 76,4 mm
const DIAM = 0.091; // diâmetro: 91 mm
const PASSO = 0.118; // distância entre cilindros
const ZC = [-PASSO, 0, PASSO];
const DESL = 0.024; // bancadas deslocadas meio moente uma da outra (boxer de verdade)

const alu = <meshPhysicalMaterial color="#c9874a" metalness={0.75} roughness={0.4} emissive="#8a4f1c" emissiveIntensity={0.16} />;
const aco = <meshStandardMaterial color="#d6dbe0" metalness={1} roughness={0.25} emissive="#5f6a75" emissiveIntensity={0.15} />;
const escuro = <meshStandardMaterial color="#2a2c30" metalness={0.6} roughness={0.5} />;

/** um lado: s = +1 (direita) ou -1 (esquerda) */
const Bancada: React.FC<{s: number; ang: number; corte: boolean}> = ({s, ang, corte}) => (
  <>
    {ZC.map((z0, i) => {
      const z = z0 + s * DESL;
      // boxer: os dois pistões do mesmo par vão pra fora e pra dentro juntos
      const th = ang + (i * 2 * Math.PI) / 3;
      const desl = (CURSO / 2) * (1 - Math.cos(th));
      const xp = s * (0.135 + desl);
      const pino = new THREE.Vector3(s * (CURSO / 2) * Math.cos(th) * 0.9, (CURSO / 2) * Math.sin(th), z);
      const piston = new THREE.Vector3(xp, 0, z);
      const meio = pino.clone().add(piston).multiplyScalar(0.5);
      const comp = pino.distanceTo(piston);
      const rot = Math.atan2(piston.y - pino.y, piston.x - pino.x);
      return (
        <group key={i}>
          {/* camisa do cilindro (aberta no corte pra ver o pistão) */}
          <mesh position={[s * 0.2, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[DIAM / 2 + 0.008, DIAM / 2 + 0.008, 0.17, 40, 1, true, corte ? Math.PI * 0.15 : 0, corte ? Math.PI * 1.7 : Math.PI * 2]} />
            <meshPhysicalMaterial color="#d79858" metalness={0.7} roughness={0.35} emissive="#9a5a22" emissiveIntensity={0.2} side={THREE.DoubleSide} />
          </mesh>
          {/* pistão */}
          <mesh position={[xp + s * 0.03, 0, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[DIAM / 2 - 0.002, DIAM / 2 - 0.002, 0.05, 40]} />
            {aco}
          </mesh>
          {/* biela */}
          <mesh position={meio} rotation={[0, 0, rot]}><boxGeometry args={[comp, 0.018, 0.016]} />{aco}</mesh>
          {/* moente */}
          <mesh position={pino} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.03, 20]} />{aco}</mesh>
        </group>
      );
    })}
    {/* cabeçote */}
    <mesh position={[s * 0.315, 0, 0]}><boxGeometry args={[0.075, 0.2, 0.42]} />{alu}</mesh>
    <mesh position={[s * 0.36, 0, 0]}><boxGeometry args={[0.03, 0.17, 0.4]} />{escuro}</mesh>
  </>
);

/** turbo: caracol + eixo */
const Turbo: React.FC<{s: number; giro: number}> = ({s, giro}) => (
  <group position={[s * 0.26, -0.08, -0.33]} rotation={[0, 0, giro]}>
    <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.03, 16, 40]} /><meshPhysicalMaterial color="#9aa2ab" metalness={1} roughness={0.3} emissive="#4b5560" emissiveIntensity={0.2} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.09, 24]} /><meshStandardMaterial color="#b8bec5" metalness={1} roughness={0.25} /></mesh>
  </group>
);

export const Boxer: React.FC<{ang: number; corte?: boolean}> = ({ang, corte = true}) => {
  const carter = useMemo(() => {
    const g = new THREE.BoxGeometry(0.2, 0.26, 0.46, 1, 1, 1);
    return g;
  }, []);
  return (
    <group>
      {/* bloco/cárter central (meio transparente pra ver o virabrequim) */}
      <mesh geometry={carter}><meshPhysicalMaterial color="#c9874a" metalness={0.6} roughness={0.4} transparent opacity={0.35} depthWrite={false} emissive="#8a4f1c" emissiveIntensity={0.2} /></mesh>
      {/* virabrequim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.56, 20]} />{aco}</mesh>
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, ang]}><cylinderGeometry args={[0.085, 0.085, 0.03, 40]} />{escuro}</mesh>
      <Bancada s={1} ang={ang} corte={corte} />
      <Bancada s={-1} ang={ang} corte={corte} />
      <Turbo s={1} giro={ang * 4} />
      <Turbo s={-1} giro={-ang * 4} />
    </group>
  );
};
