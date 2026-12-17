// Cenários e objetos novos do piloto "7 dias nessa cidade" (unidades de gente; frente = +z)
import React from 'react';
import {B, Placa} from '../blocky/cidade';
import {V3} from '../cinco/Cinco';
import {Sala} from '../fome/FOME';

/** caixa de papelão (base no chão) */
export const Caixa: React.FC<{p: V3; s?: V3; r?: number; label?: string}> = ({p, s = [1.0, 0.8, 0.8], r = 0, label}) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, s[1] / 2, 0]} s={s} c="#C8955A" round={0.03} rough={0.95} />
  <B p={[0, s[1] - 0.01, 0]} s={[s[0] * 0.18, 0.02, s[2] + 0.01]} c="#E8D9A8" round={0.005} shadow={false} />
  {label && <Placa p={[0, s[1] * 0.55, s[2] / 2 + 0.02]} w={s[0] * 0.6} h={s[1] * 0.28} text={label} bg="#C8955A" fg="#2B2733" frame="#C8955A" />}
</group>;

/** caixa grande com abas abertas, onde eu apareço (topo em y = 2.05) */
export const CaixaGrande: React.FC<{p: V3; front?: boolean}> = ({p}) => <group position={p}>
  {[[0, 0.72], [0, -0.72]].map(([x, z], i) => <B key={i} p={[x, 1.02, z]} s={[1.5, 2.05, 0.06]} c="#C8955A" round={0.02} rough={0.95} />)}
  {[[0.72, 0], [-0.72, 0]].map(([x, z], i) => <B key={i} p={[x, 1.02, z]} s={[0.06, 2.05, 1.5]} c="#BD8A50" round={0.02} rough={0.95} />)}
  <B p={[0, 0.03, 0]} s={[1.45, 0.06, 1.45]} c="#BD8A50" round={0.02} />
  {/* abas */}
  <B p={[0, 2.25, 0.95]} r={[0.9, 0, 0]} s={[1.5, 0.06, 0.6]} c="#C8955A" round={0.02} />
  <B p={[0, 2.25, -0.95]} r={[-0.9, 0, 0]} s={[1.5, 0.06, 0.6]} c="#C8955A" round={0.02} />
  <B p={[0.95, 2.25, 0]} r={[0, 0, -0.9]} s={[0.6, 0.06, 1.5]} c="#BD8A50" round={0.02} />
  <B p={[-0.95, 2.25, 0]} r={[0, 0, 0.9]} s={[0.6, 0.06, 1.5]} c="#BD8A50" round={0.02} />
  <Placa p={[0, 1.2, 0.76]} w={0.9} h={0.42} text="FRÁGIL" bg="#C8955A" fg="#C0392B" frame="#C8955A" />
</group>;

/** manual do morador (livro grosso) na mão direita */
export const Manual: React.FC<{glow?: number; p?: V3; r?: V3; s?: number}> = ({glow = 0, p = [-0.45, 2.2, 1.18], r = [0, 0, 0], s = 1}) => <group position={p} rotation={r} scale={s}>
  <B p={[0, 0, 0]} s={[0.62, 0.82, 0.26]} c="#2E6A8E" round={0.03} emissive={glow ? '#FFD23F' : undefined} ei={glow * 0.6} />
  <B p={[0.02, 0, 0]} s={[0.58, 0.78, 0.22]} c="#F4F1E8" round={0.01} />
  <Placa p={[0, 0.06, 0.135]} w={0.5} h={0.42} text={'MANUAL\nDO\nMORADOR'} bg="#2E6A8E" fg="#FFD23F" frame="#FFD23F" />
  {glow > 0 && <pointLight position={[0, 0, 0.6]} intensity={glow * 8} distance={3.5} color="#FFD23F" />}
</group>;

/** celular na mão direita levantada (pose HOLD), tela acesa */
export const Celular: React.FC<{p?: V3}> = ({p = [-0.45, 2.3, 1.15]}) => <group position={p}>
  <B p={[0, 0, 0]} s={[0.26, 0.46, 0.05]} c="#1A1A22" round={0.03} />
  <B p={[0, 0, 0.028]} s={[0.21, 0.38, 0.01]} c="#7FD8FF" emissive="#7FD8FF" ei={0.8} round={0.01} shadow={false} />
</group>;
export const Prancheta: React.FC = () => <group position={[0.45, 1.95, 1.05]} rotation={[-0.5, 0, 0]}>
  <B p={[0, 0, 0]} s={[0.5, 0.65, 0.03]} c="#8A5A34" round={0.02} />
  <B p={[0, -0.02, 0.02]} s={[0.42, 0.52, 0.01]} c="#FFFFFF" round={0.005} shadow={false} />
  <B p={[0, 0.3, 0.03]} s={[0.2, 0.08, 0.04]} c="#C9CED6" round={0.01} metal={0.6} />
</group>;
export const Copo: React.FC<{cheio: boolean}> = ({cheio}) => <group position={[-0.45, 2.15, 1.15]}>
  <mesh><cylinderGeometry args={[0.13, 0.1, 0.34, 16]} /><meshStandardMaterial color="#FFFFFF" transparent opacity={0.45} roughness={0.1} /></mesh>
  {cheio && <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.12, 0.095, 0.26, 16]} /><meshStandardMaterial color="#3A1E12" roughness={0.3} /></mesh>}
</group>;
export const Refri: React.FC<{p: V3}> = ({p}) => <group position={p}>
  <B p={[0, 0.35, 0]} s={[0.22, 0.7, 0.22]} c="#3A1E12" round={0.09} opacity={0.9} />
  <B p={[0, 0.38, 0]} s={[0.235, 0.22, 0.235]} c="#E5484D" round={0.05} />
  <B p={[0, 0.78, 0]} s={[0.1, 0.12, 0.1]} c="#E5484D" round={0.03} />
</group>;
export const Oculos: React.FC = () => <group position={[0, 2.5, 0.35]}>
  {[-0.15, 0.15].map((x) => <B key={x} p={[x, 0, 0]} s={[0.24, 0.13, 0.03]} c="#14121A" round={0.04} metal={0.3} />)}
  <B p={[0, 0.02, 0]} s={[0.1, 0.03, 0.03]} c="#14121A" round={0.01} />
</group>;
/** casquinha de sorvete na mão esquerda */
export const Sorvete: React.FC = () => <group position={[0.45, 2.05, 1.1]}>
  <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.12, 0.34, 14]} /><meshStandardMaterial color="#D9A25A" roughness={0.8} /></mesh>
  <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color="#FF9EC4" roughness={0.5} /></mesh>
</group>;
/** olhos vermelhos (radar) por cima do rosto */
export const OlhosRadar: React.FC<{on: number}> = ({on}) => on <= 0 ? null : <group>
  {[-0.14, 0.14].map((x) => <B key={x} p={[x, 2.5, 0.345]} s={[0.13, 0.11, 0.012]} c="#FF2A2A" emissive="#FF2A2A" ei={2.5 * on} round={0.03} shadow={false} />)}
  <pointLight position={[0, 2.5, 0.8]} intensity={4 * on} distance={2.5} color="#FF2A2A" />
</group>;

// ---------- ônibus ----------
/** ônibus visto de fora (comprimento ao longo de x, frente = +x) */
export const OnibusFora: React.FC<{p: V3}> = ({p}) => <group position={p}>
  <B p={[0, 2.0, 0]} s={[10, 3.0, 3.0]} c="#FFD23F" round={0.3} />
  <B p={[0, 1.0, 0]} s={[10.05, 0.35, 3.05]} c="#2E6A8E" round={0.1} />
  {[-1, 1].map((sd) => <B key={sd} p={[-0.3, 2.65, sd * 1.51]} s={[8.4, 1.0, 0.04]} c="#2A3A5A" emissive="#9FD3F2" ei={0.25} round={0.02} />)}
  <B p={[5.02, 2.5, 0]} s={[0.04, 1.6, 2.6]} c="#2A3A5A" emissive="#9FD3F2" ei={0.3} round={0.02} />
  <Placa p={[5.06, 3.25, 0]} w={2.2} h={0.4} text="MUDANÇA" bg="#14121A" fg="#FFB000" frame="#14121A" r={[0, Math.PI / 2, 0]} />
  {[[3.2, 1.5], [3.2, -1.5], [-3.2, 1.5], [-3.2, -1.5]].map(([x, z], i) => <mesh key={i} position={[x, 0.55, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.4, 20]} /><meshStandardMaterial color="#1E1E24" roughness={0.8} /></mesh>)}
  {[-1.1, 1.1].map((z) => <B key={z} p={[5.03, 1.45, z]} s={[0.05, 0.25, 0.4]} c="#FFF6D6" emissive="#FFF6D6" ei={1.2} round={0.04} shadow={false} />)}
</group>;

/** ônibus por dentro: corredor ao longo de z, frente = +z; paisagem passando na janela da esquerda (-x) */
export const OnibusDentro: React.FC<{f: number}> = ({f}) => {
  const rows = [-3.0, -1.5, 0, 1.5, 3.0];
  const seat = (x: number, z: number, k: string) => <group key={k} position={[x, 0, z]}>
    <B p={[0, 0.75, 0]} s={[1.0, 0.3, 0.9]} c="#2E6A8E" round={0.1} />
    <B p={[0, 1.45, -0.47]} s={[1.0, 1.15, 0.18]} c="#2E6A8E" round={0.1} />
    <B p={[0, 0.3, 0]} s={[0.12, 0.6, 0.12]} c="#8A8F98" round={0.03} metal={0.5} />
  </group>;
  return <group>
    <B p={[0, -0.05, 0]} s={[3.6, 0.1, 13]} c="#5A5F6A" round={0.02} />
    <B p={[0.0, 3.5, 0]} s={[3.6, 0.1, 13]} c="#E8E8EE" round={0.02} />
    <B p={[0, 3.3, 0]} s={[0.05, 0.05, 12]} c="#C9CED6" metal={0.6} round={0.01} />
    {/* paredes com janelas (dos dois lados) */}
    {[-1, 1].map((sd) => <group key={sd}>
      <B p={[sd * 1.8, 0.75, 0]} s={[0.1, 1.5, 13]} c="#FFD23F" round={0.02} />
      <B p={[sd * 1.8, 3.2, 0]} s={[0.1, 0.6, 13]} c="#FFD23F" round={0.02} />
      {[-4.5, -2.25, 0, 2.25, 4.5].map((z) => <B key={z} p={[sd * 1.8, 2.2, z + 1.12]} s={[0.12, 1.5, 0.18]} c="#2B2733" round={0.02} />)}
    </group>)}
    {/* fundo do ônibus com vidro traseiro */}
    <B p={[0, 0.75, -6.45]} s={[3.6, 1.5, 0.1]} c="#FFD23F" round={0.02} />
    <B p={[0, 3.2, -6.45]} s={[3.6, 0.6, 0.1]} c="#FFD23F" round={0.02} />
    {[-1.5, 1.5].map((x) => <B key={x} p={[x, 2.2, -6.45]} s={[0.6, 1.5, 0.1]} c="#FFD23F" round={0.02} />)}
    <B p={[0, 2.2, -6.5]} s={[2.4, 1.5, 0.04]} c="#9FD6FA" emissive="#BFE6FF" ei={0.5} round={0.01} shadow={false} />
    {/* paisagem lá fora, dos dois lados; reciclagem bem longe, atrás das paredes da frente/fundo */}
    {[-1, 1].map((sd) => <group key={`p${sd}`}>
      <B p={[sd * 7, 1.5, 0]} s={[0.1, 7, 90]} c="#9FD6FA" emissive="#9FD6FA" ei={0.6} round={0.01} shadow={false} />
      <B p={[sd * 5.5, -0.06, 0]} s={[6, 0.05, 90]} c="#7CC06A" round={0.01} shadow={false} />
      {Array.from({length: 14}, (_, i) => {
        const z = ((i * 5.5 + (sd > 0 ? 2.7 : 0) - f * 0.35) % 77 + 77) % 77 - 38.5;
        return <group key={i}>
          <B p={[sd * 4.4, 1.4, z]} s={[1.6, 2.8 + ((i + (sd > 0 ? 1 : 0)) % 3) * 0.6, 3.6]} c={['#F7B7A3', '#A8D8EA', '#FFE29A', '#B8E0B0', '#D7C0F0'][(i + (sd > 0 ? 2 : 0)) % 5]} round={0.05} shadow={false} />
          <mesh position={[sd * 3.2, 1.6, z + 2.6]}><sphereGeometry args={[0.8, 12, 10]} /><meshStandardMaterial color="#5FA35A" roughness={0.9} /></mesh>
        </group>;
      })}
    </group>)}
    {rows.filter((z) => z !== 1.5).map((z) => seat(-0.95, z, `l${z}`))}
    {rows.map((z) => seat(0.95, z, `r${z}`))}
    {/* frente: motorista */}
    <B p={[0, 1.6, 6.3]} s={[3.6, 3.2, 0.1]} c="#2A3A5A" emissive="#9FD3F2" ei={0.35} round={0.02} />
  </group>;
};

// ---------- casa nova (sala com caixas) ----------
export const SalaNova: React.FC = () => <group>
  <Sala wall="#F2E6D8" floor="#B98A5E" />
  <Placa p={[-2.2, 4.4, -5.35]} w={2.4} h={1.2} text={'LAR\nNOVO LAR'} bg="#FFFFFF" fg="#2E6A8E" frame="#8A5A34" />
  {/* porta no fundo (onde o fiscal aparece) */}
  <B p={[4.4, 1.7, -5.38]} s={[1.9, 3.5, 0.1]} c="#FFFFFF" round={0.03} />
  <B p={[4.4, 1.65, -5.33]} s={[1.6, 3.3, 0.06]} c="#3A2A22" round={0.02} />
  {[[-3.8, -4.4, 0], [-3.8, -4.4, 1], [-2.6, -4.6, 0], [3.0, -3.0, 0], [-5.2, -1.6, 0], [-5.2, -1.6, 1], [5.6, -1.2, 0]].map(([x, z, lv], i) =>
    <Caixa key={i} p={[x, lv * 0.8, z]} r={(i % 3 - 1) * 0.2} label={i % 2 ? 'COZINHA' : 'QUARTO'} />)}
</group>;

// ---------- cozinha (dia 4) ----------
export const Cozinha: React.FC = () => <group>
  <Sala wall="#DDF0E4" floor="#C9C2B4" />
  <B p={[0.5, 0.95, -4.8]} s={[7, 1.9, 1.1]} c="#FFFFFF" round={0.04} />
  <B p={[0.5, 1.93, -4.8]} s={[7.1, 0.08, 1.2]} c="#6B7480" round={0.02} />
  {Array.from({length: 5}, (_, i) => <B key={i} p={[-2.3 + i * 1.4, 0.95, -4.22]} s={[1.3, 1.7, 0.04]} c="#EEF2F2" round={0.02} />)}
  <B p={[0.5, 4.1, -5.2]} s={[5, 1.4, 0.6]} c="#FFFFFF" round={0.04} />
  <group position={[0, 0, -1.9]}>
    <B p={[0, 1.25, 0]} s={[2.6, 0.1, 1.4]} c="#A87D52" round={0.03} />
    {[[-1.15, -0.55], [1.15, -0.55], [-1.15, 0.55], [1.15, 0.55]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[0.1, 1.2, 0.1]} c="#8A5A34" round={0.03} />)}
    <mesh position={[0, 1.33, 0]}><cylinderGeometry args={[0.42, 0.36, 0.05, 28]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>
    <B p={[0.08, 1.37, 0.03]} s={[0.36, 0.02, 0.16]} c="#5A2E14" round={0.01} shadow={false} />
  </group>
</group>;

// ---------- festa da Neide (dia 6) ----------
export const FestaNeide: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <group>
  <Sala wall="#FFE3B8" floor="#D9B48A" />
  <Placa p={[0, 5.0, -5.35]} w={5.4} h={1.1} text="FESTA DA NEIDE" bg="#FF6FA3" fg="#FFFFFF" frame="#FFFFFF" />
  {[[-4.6, 4.6], [-3.4, 5.3], [3.6, 5.3], [4.8, 4.5]].map(([x, y], i) => <mesh key={i} position={[x, y + Math.sin(f / 14 + i) * 0.05, -5.1]} castShadow><sphereGeometry args={[0.42, 20, 16]} /><meshStandardMaterial color={['#FF3D8B', '#2EC4E6', '#FFD23F', '#3DBF6B'][i]} roughness={0.25} /></mesh>)}
  <group position={[0, 0, -2.9]}>
    <B p={[0, 1.25, 0]} s={[4.4, 0.12, 1.6]} c="#FFFFFF" round={0.03} />
    <B p={[0, 1.0, 0.8]} s={[4.4, 0.5, 0.04]} c="#FF9EC4" round={0.01} />
    {[[-2.0, -0.65], [2.0, -0.65], [-2.0, 0.65], [2.0, 0.65]].map(([x, z], i) => <B key={i} p={[x, 0.6, z]} s={[0.12, 1.2, 0.12]} c="#8A5A34" round={0.03} />)}
    {children}
  </group>
</group>;

// ---------- prefeitura / tribunal (dia 7) ----------
/** juiz no fundo (z = -4.3, sobre o palanque y = 0.8); réu em z = -0.6; plateia em z = 1.8 e 3.6 olhando pra -z */
export const Tribunal: React.FC<{f: number; confete?: number}> = ({f, confete = -1}) => <group>
  <B p={[0, -0.05, 0]} s={[18, 0.1, 20]} c="#E8E2D6" round={0.02} rough={0.5} />
  {Array.from({length: 9}, (_, i) => <B key={i} p={[-8 + i * 2, 0.005, 0]} s={[0.04, 0.01, 20]} c="#CFC7B8" round={0.005} shadow={false} />)}
  <B p={[0, 1.2, -6]} s={[18, 2.4, 0.2]} c="#6B4A2E" round={0.02} />
  <B p={[0, 4.8, -6]} s={[18, 4.8, 0.2]} c="#EFE6D2" round={0.02} rough={0.9} />
  {[-8.5, 8.5].map((x) => <B key={x} p={[x, 3.6, 0]} s={[0.2, 7.2, 20]} c="#EFE6D2" round={0.02} rough={0.9} />)}
  {/* fundo da sala (atrás da plateia): rodapé de madeira, parede, porta dupla e janelas */}
  <B p={[0, 1.2, 9.9]} s={[18, 2.4, 0.2]} c="#6B4A2E" round={0.02} />
  <B p={[0, 4.8, 9.9]} s={[18, 4.8, 0.2]} c="#EFE6D2" round={0.02} rough={0.9} />
  <B p={[0, 7.25, 0]} s={[18, 0.1, 20]} c="#F6F0E4" round={0.01} shadow={false} />
  <B p={[0, 1.9, 9.78]} s={[2.6, 3.8, 0.08]} c="#FFFFFF" round={0.03} />
  {[-0.62, 0.62].map((x) => <B key={x} p={[x, 1.85, 9.72]} s={[1.14, 3.6, 0.06]} c="#7A4E2C" round={0.02} />)}
  {[-0.15, 0.15].map((x) => <B key={x} p={[x, 1.85, 9.68]} s={[0.08, 0.3, 0.06]} c="#FFD23F" metal={0.5} round={0.02} />)}
  {[-5.2, 5.2].map((x) => <group key={x}>
    <B p={[x, 4.4, 9.78]} s={[2.4, 2.6, 0.08]} c="#FFFFFF" round={0.03} />
    <B p={[x, 4.4, 9.74]} s={[2.1, 2.3, 0.04]} c="#BFE6FF" emissive="#BFE6FF" ei={0.55} round={0.01} shadow={false} />
    <B p={[x, 4.4, 9.71]} s={[0.08, 2.3, 0.04]} c="#FFFFFF" round={0.01} />
  </group>)}
  {[-6, -3.4, 3.4, 6].map((x) => <B key={`c${x}`} p={[x, 3.6, 9.5]} s={[0.7, 7.2, 0.6]} c="#FFFFFF" round={0.06} />)}
  {[-6, -3.4, 3.4, 6].map((x) => <B key={x} p={[x, 3.6, -5.6]} s={[0.7, 7.2, 0.6]} c="#FFFFFF" round={0.06} />)}
  <Placa p={[0, 5.9, -5.85]} w={5.2} h={1.0} text="PREFEITURA" bg="#2E6A8E" fg="#FFFFFF" frame="#FFD23F" />
  <mesh position={[0, 4.55, -5.85]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.6, 0.6, 0.1, 30]} /><meshStandardMaterial color="#FFD23F" metalness={0.5} roughness={0.3} /></mesh>
  {/* palanque + mesa do juiz */}
  <B p={[0, 0.4, -4.6]} s={[6.2, 0.8, 2.4]} c="#8A5A34" round={0.04} />
  <B p={[0, 1.6, -3.55]} s={[4.6, 1.6, 0.5]} c="#6B3F22" round={0.05} />
  <B p={[0, 2.43, -3.55]} s={[4.8, 0.08, 0.7]} c="#4A2A16" round={0.02} />
  <Placa p={[0, 1.6, -3.28]} w={2.0} h={0.5} text="JUIZ" bg="#6B3F22" fg="#FFD23F" frame="#4A2A16" />
  {/* púlpito do réu */}
  <group position={[0, 0, -1.25]}>
    <B p={[0, 0.7, 0]} s={[1.0, 1.4, 0.5]} c="#8A5A34" round={0.05} />
    <B p={[0, 1.43, -0.05]} r={[-0.3, 0, 0]} s={[1.1, 0.06, 0.6]} c="#6B3F22" round={0.02} />
  </group>
  {/* bancos da plateia */}
  {[1.8, 3.6].map((z) => [-1, 1].map((sd) => <group key={`${z}${sd}`} position={[sd * 2.9, 0, z]}>
    <B p={[0, 0.75, 0]} s={[4.6, 0.3, 0.9]} c="#8A5A34" round={0.05} />
    <B p={[0, 1.4, 0.45]} s={[4.6, 1.0, 0.14]} c="#6B3F22" round={0.05} />
  </group>))}
  {confete >= 0 && f >= confete && Array.from({length: 70}, (_, i) => {
    const k = (f - confete) / 30;
    const x = ((i * 2.7) % 14) - 7, z = ((i * 1.9) % 9) - 3;
    const y = 7 - ((k * (1.2 + (i % 5) * 0.25) + (i % 7) * 0.4) % 7.5);
    return <B key={i} p={[x + Math.sin(f / 7 + i) * 0.2, y, z]} r={[f / 6 + i, i, f / 9]} s={[0.14, 0.02, 0.09]} c={['#FF3D8B', '#2EC4E6', '#FFD23F', '#3DBF6B', '#8E6CC9'][i % 5]} round={0.005} shadow={false} />;
  })}
</group>;

// ---------- janta (final) ----------
export const Panela: React.FC<{p: V3}> = ({p}) => <group position={p}>
  <mesh position={[0, 0.58, 0]} castShadow><cylinderGeometry args={[0.85, 0.78, 1.15, 32, 1, true]} /><meshStandardMaterial color="#B9BEC6" metalness={0.75} roughness={0.3} side={2} /></mesh>
  <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.6, 0.86, 32]} /><meshStandardMaterial color="#4A2414" roughness={0.6} side={2} /></mesh>
  <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.78, 0.78, 0.04, 32]} /><meshStandardMaterial color="#9AA0A8" metalness={0.7} roughness={0.3} /></mesh>
  {[-1, 1].map((sd) => <B key={sd} p={[sd * 0.98, 0.95, 0]} s={[0.24, 0.08, 0.14]} c="#1E1E24" round={0.03} />)}
  {Array.from({length: 8}, (_, i) => <mesh key={i} position={[Math.cos(i * 0.8) * 0.72, 1.14, Math.sin(i * 0.8) * 0.72]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#3A1A0E" roughness={0.5} /></mesh>)}
</group>;
export const FeijaoCabeca: React.FC = () => <group>
  {[[0, 2.86, 0.05], [0.18, 2.83, -0.1], [-0.2, 2.84, 0.12], [0.1, 2.88, 0.2], [-0.1, 2.9, -0.15]].map((q, i) => <mesh key={i} position={q as V3} scale={[1.3, 0.55, 1.3]}><sphereGeometry args={[0.13, 12, 8]} /><meshStandardMaterial color="#3A1A0E" roughness={0.45} /></mesh>)}
  <B p={[0.22, 2.42, 0.34]} s={[0.07, 0.16, 0.02]} c="#3A1A0E" round={0.03} shadow={false} />
</group>;
export const Janta: React.FC = () => <group>
  <Sala wall="#F3E3D0" floor="#B98A5E" />
  <Placa p={[0.8, 4.6, -5.35]} w={2.6} h={1.4} text={'DEUS\nABENÇOE\nESTE LAR'} bg="#FFFFFF" fg="#8A5A34" frame="#8A5A34" />
  <group position={[0, 0, -2.6]}>
    <B p={[0, 1.25, 0]} s={[3.6, 0.12, 1.7]} c="#FFFFFF" round={0.03} />
    {[[0, 0.86, 3.6, 0.04], [0, -0.86, 3.6, 0.04]].map(([x, z, w, d], i) => <B key={i} p={[x, 0.75, z]} s={[w, 1.0, d]} c="#D62828" round={0.01} />)}
    {[-1.8, 1.8].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.04, 1.0, 1.7]} c="#D62828" round={0.01} />)}
    {[-1.2, -0.4, 0.4, 1.2].map((x) => <mesh key={x} position={[x, 1.33, 0.55]}><cylinderGeometry args={[0.24, 0.24, 0.03, 20]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>)}
    <Panela p={[0, 1.31, -0.15]} />
    <mesh position={[-1.15, 1.4, -0.3]}><cylinderGeometry args={[0.3, 0.24, 0.18, 20]} /><meshStandardMaterial color="#FFFFFF" roughness={0.4} /></mesh>
    <mesh position={[-1.15, 1.5, -0.3]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.26, 16, 10]} /><meshStandardMaterial color="#F4F1E8" roughness={0.95} /></mesh>
  </group>
</group>;
