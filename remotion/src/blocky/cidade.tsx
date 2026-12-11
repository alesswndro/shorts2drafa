import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {extend} from '@react-three/fiber';
extend({RoundedBoxGeometry});

type V3 = [number, number, number];

/** bloco com cantos arredondados (visual de brinquedo) */
export const B: React.FC<{p: V3; s: V3; c: string; r?: V3; round?: number; rough?: number; emissive?: string; ei?: number; shadow?: boolean; opacity?: number; metal?: number}> = ({p, s, c, r = [0, 0, 0], round = 0.08, rough = 0.6, emissive, ei = 0, shadow = true, opacity, metal = 0}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
    {/* @ts-ignore */}
    <roundedBoxGeometry args={[...s, 2, Math.min(round, Math.min(...s) * 0.45)]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={emissive ?? '#000'} emissiveIntensity={ei} transparent={opacity !== undefined} opacity={opacity ?? 1} />
  </mesh>
);

/** textura de texto (placas) */
const texCache = new Map<string, THREE.CanvasTexture>();
export const textTex = (text: string, bg: string, fg: string, w = 512, h = 128, font = 'Lilita One') => {
  const k = [text, bg, fg, w, h, font].join('|');
  if (texCache.has(k)) return texCache.get(k)!;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = text.split('\n');
  const fs = Math.min(h / lines.length * 0.72, w / Math.max(...lines.map((l) => l.length)) * 1.6);
  ctx.font = `${fs}px "${font}", sans-serif`;
  lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(k, t); return t;
};
export const Placa: React.FC<{p: V3; w: number; h: number; text: string; bg: string; fg: string; r?: V3; frame?: string}> = ({p, w, h, text, bg, fg, r = [0, 0, 0], frame = '#3A3340'}) => (
  <group position={p} rotation={r}>
    <B p={[0, 0, -0.04]} s={[w + 0.12, h + 0.12, 0.08]} c={frame} round={0.03} />
    <mesh position={[0, 0, 0.005]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={textTex(text, bg, fg, 512, Math.round((512 * h) / w))} roughness={0.7} /></mesh>
  </group>
);

/** câmera animada: posição e alvo */
export const CamRig: React.FC<{pos: V3; look: V3; fov?: number}> = ({pos, look, fov = 40}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  camera.lookAt(...look);
  return null;
};

/** luz do dia bonita: céu/chão + sol quente com sombra suave */
export const Luz: React.FC<{sun?: V3; warm?: string; inside?: boolean; night?: boolean}> = ({sun = [12, 18, 10], warm = '#FFF1D6', inside, night}) => (
  <>
    <hemisphereLight args={[night ? '#5B6BA8' : '#CFE8FF', night ? '#1E2238' : '#8DBF6A', inside ? 0.9 : night ? 0.5 : 0.75]} />
    <directionalLight position={sun} intensity={night ? 0.5 : inside ? 1.1 : 2.1} color={night ? '#AFC2FF' : warm} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004}
      shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-far={80} />
  </>
);

/** árvore de blocos */
export const Arvore: React.FC<{p: V3; s?: number; tone?: number}> = ({p, s = 1, tone = 0}) => {
  const g = ['#5DAA4E', '#4E9A45', '#6BBF5A'][tone % 3];
  return (
    <group position={p} scale={s}>
      <B p={[0, 1.1, 0]} s={[0.5, 2.2, 0.5]} c="#8A5A34" round={0.06} />
      <B p={[0, 2.8, 0]} s={[2.2, 1.6, 2.2]} c={g} round={0.3} />
      <B p={[0.15, 3.9, -0.1]} s={[1.5, 1.1, 1.5]} c={g} round={0.28} />
      <B p={[-0.5, 2.5, 0.6]} s={[1, 0.9, 1]} c={g} round={0.25} />
    </group>
  );
};
export const Arbusto: React.FC<{p: V3; s?: number; flor?: string}> = ({p, s = 1, flor}) => (
  <group position={p} scale={s}>
    <B p={[0, 0.4, 0]} s={[1.2, 0.8, 0.9]} c="#4E9A45" round={0.28} />
    {flor && [[-0.3, 0.8, 0.35], [0.25, 0.75, 0.4], [0.05, 0.85, -0.1]].map((q, i) => <B key={i} p={q as V3} s={[0.16, 0.16, 0.16]} c={flor} round={0.05} shadow={false} />)}
  </group>
);

/** cerquinha branca */
export const Cerca: React.FC<{p: V3; n?: number; r?: number}> = ({p, n = 6, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    {Array.from({length: n}, (_, i) => <B key={i} p={[i * 0.5, 0.45, 0]} s={[0.14, 0.9, 0.08]} c="#FAF7F0" round={0.04} />)}
    <B p={[(n - 1) * 0.25, 0.62, 0]} s={[n * 0.5, 0.1, 0.06]} c="#FAF7F0" round={0.03} />
    <B p={[(n - 1) * 0.25, 0.3, 0]} s={[n * 0.5, 0.1, 0.06]} c="#FAF7F0" round={0.03} />
  </group>
);

/** janela com moldura, vidro e parapeito; luz opcional */
const Janela: React.FC<{p: V3; w?: number; h?: number; lit?: boolean; flower?: boolean}> = ({p, w = 1, h = 1, lit, flower}) => (
  <group position={p}>
    <B p={[0, 0, 0]} s={[w + 0.2, h + 0.2, 0.1]} c="#FFFFFF" round={0.04} />
    <B p={[0, 0, 0.04]} s={[w, h, 0.06]} c={lit ? '#FFE9A8' : '#9CCBE8'} round={0.02} emissive={lit ? '#FFD36B' : '#1B3A55'} ei={lit ? 0.6 : 0.1} rough={0.15} />
    <B p={[0, 0, 0.09]} s={[0.06, h, 0.04]} c="#FFFFFF" round={0.01} />
    <B p={[0, 0, 0.09]} s={[w, 0.06, 0.04]} c="#FFFFFF" round={0.01} />
    <B p={[0, -h / 2 - 0.12, 0.1]} s={[w + 0.35, 0.1, 0.25]} c="#FFFFFF" round={0.03} />
    {flower && <><B p={[0, -h / 2 - 0.02, 0.18]} s={[w, 0.18, 0.2]} c="#B5462E" round={0.03} />{[-0.3, 0, 0.3].map((x) => <B key={x} p={[x * w, -h / 2 + 0.14, 0.18]} s={[0.18, 0.18, 0.18]} c={['#FF6FA3', '#FFD23F', '#FF8A3D'][Math.round(x * 10) % 3 >= 0 ? Math.abs(Math.round(x * 10)) % 3 : 0]} round={0.06} shadow={false} />)}</>}
  </group>
);

/** telhado de duas águas (prisma) */
const Telhado: React.FC<{p: V3; w: number; d: number; h: number; c: string}> = ({p, w, d, h, c}) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.3, 0); sh.lineTo(w / 2 + 0.3, 0); sh.lineTo(0, h); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: d + 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2});
    g.translate(0, 0, -(d + 0.6) / 2); return g;
  }, [w, d, h]);
  return <mesh geometry={geo} position={p} castShadow receiveShadow><meshStandardMaterial color={c} roughness={0.7} /></mesh>;
};

/** casa de subúrbio */
export const Casa: React.FC<{p: V3; r?: number; c: string; roof?: string; door?: string; w?: number; d?: number; h?: number; num?: string; lit?: boolean; garage?: boolean; chimney?: boolean}> = ({
  p, r = 0, c, roof = '#C2543B', door = '#2E6A8E', w = 6, d = 5, h = 3.2, num, lit, garage, chimney = true,
}) => (
  <group position={p} rotation={[0, r, 0]}>
    {/* base / rodapé */}
    <B p={[0, 0.15, 0]} s={[w + 0.3, 0.3, d + 0.3]} c="#D9D3C7" round={0.05} />
    <B p={[0, h / 2 + 0.3, 0]} s={[w, h, d]} c={c} round={0.06} rough={0.85} />
    {/* faixa branca no beiral */}
    <B p={[0, h + 0.32, 0]} s={[w + 0.25, 0.18, d + 0.25]} c="#FFFFFF" round={0.04} />
    <Telhado p={[0, h + 0.4, 0]} w={w} d={d} h={h * 0.62} c={roof} />
    {chimney && <B p={[w * 0.28, h + 1.6, -d * 0.15]} s={[0.6, 1.4, 0.6]} c="#A9584A" round={0.05} />}
    {/* porta + degrau + luminária */}
    <B p={[-w * 0.18, 1.35, d / 2 + 0.03]} s={[1.05, 2.1, 0.1]} c={door} round={0.05} />
    <B p={[-w * 0.18 + 0.32, 1.3, d / 2 + 0.11]} s={[0.1, 0.1, 0.08]} c="#F2C14E" round={0.03} metal={0.6} rough={0.3} />
    <B p={[-w * 0.18, 0.18, d / 2 + 0.45]} s={[1.6, 0.25, 0.8]} c="#CFC8BA" round={0.04} />
    <B p={[-w * 0.18 + 0.8, 2.25, d / 2 + 0.1]} s={[0.18, 0.28, 0.14]} c="#FFE7A0" round={0.04} emissive="#FFD36B" ei={0.8} shadow={false} />
    {/* janelas */}
    <Janela p={[w * 0.2, 1.9, d / 2 + 0.06]} w={1.3} h={1.1} lit={lit} flower />
    <Janela p={[-w * 0.36, 1.9, d / 2 + 0.06]} w={0.7} h={0.9} lit={lit} />
    {garage && <B p={[w * 0.2, 1.0, d / 2 + 0.04]} s={[1.9, 1.5, 0.06]} c="#EDEAE3" round={0.03} />}
    {num && <Placa p={[-w * 0.18, 2.62, d / 2 + 0.1]} w={0.5} h={0.28} text={num} bg="#FFFFFF" fg="#2B2733" frame="#2B2733" />}
    {/* caminho até a calçada */}
    <B p={[-w * 0.18, 0.04, d / 2 + 1.6]} s={[1.1, 0.06, 2]} c="#D8D1C2" round={0.02} />
  </group>
);

/** rua com calçada, meio-fio, faixa amarela tracejada */
export const Rua: React.FC<{len?: number; z?: number; crosswalk?: number}> = ({len = 80, z = 0, crosswalk}) => (
  <group position={[0, 0, z]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#7DBB5C" roughness={1} /></mesh>
    <B p={[0, 0.0, 0]} s={[len, 0.06, 6]} c="#4B4F5A" round={0.02} rough={0.95} shadow={false} />
    {Array.from({length: Math.floor(len / 3)}, (_, i) => <B key={i} p={[-len / 2 + i * 3 + 1, 0.05, 0]} s={[1.4, 0.02, 0.18]} c="#F5C431" round={0.01} shadow={false} />)}
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <B p={[0, 0.12, sd * 3.6]} s={[len, 0.24, 1.2]} c="#D9D5CC" round={0.04} />
        <B p={[0, 0.14, sd * 3.02]} s={[len, 0.28, 0.12]} c="#F0EDE6" round={0.03} />
      </group>
    ))}
    {crosswalk !== undefined && Array.from({length: 6}, (_, i) => <B key={i} p={[crosswalk, 0.05, -2.5 + i]} s={[1.6, 0.02, 0.55]} c="#FFFFFF" round={0.01} shadow={false} />)}
  </group>
);

/** poste de luz */
export const Poste: React.FC<{p: V3; r?: number}> = ({p, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 2.2, 0]} s={[0.18, 4.4, 0.18]} c="#3A3D45" round={0.05} metal={0.4} />
    <B p={[0.5, 4.35, 0]} s={[1.1, 0.12, 0.14]} c="#3A3D45" round={0.04} />
    <B p={[0.95, 4.2, 0]} s={[0.4, 0.2, 0.3]} c="#FFF4C8" round={0.06} emissive="#FFE08A" ei={0.5} shadow={false} />
  </group>
);
export const Hidrante: React.FC<{p: V3}> = ({p}) => (
  <group position={p}><B p={[0, 0.35, 0]} s={[0.35, 0.7, 0.35]} c="#E5484D" round={0.12} /><B p={[0, 0.75, 0]} s={[0.28, 0.14, 0.28]} c="#E5484D" round={0.08} /></group>
);
export const Caixinha: React.FC<{p: V3; c?: string}> = ({p, c = '#2B9FE6'}) => (
  <group position={p}><B p={[0, 0.5, 0]} s={[0.1, 1, 0.1]} c="#6B4A2E" round={0.03} /><B p={[0, 1.1, 0]} s={[0.35, 0.3, 0.55]} c={c} round={0.1} /><B p={[0.18, 1.25, 0.1]} s={[0.04, 0.2, 0.06]} c="#E5484D" round={0.01} /></group>
);
export const Nuvem: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <group position={[p[0] + f * 0.01, p[1], p[2]]} scale={s}>
      <B p={[0, 0, 0]} s={[3, 1, 1.6]} c="#FFFFFF" round={0.45} shadow={false} rough={1} emissive="#FFFFFF" ei={0.55} />
      <B p={[0.6, 0.55, 0]} s={[1.8, 1, 1.4]} c="#FFFFFF" round={0.45} shadow={false} rough={1} emissive="#FFFFFF" ei={0.55} />
      <B p={[-0.9, 0.35, 0.1]} s={[1.3, 0.8, 1.2]} c="#FFFFFF" round={0.38} shadow={false} rough={1} emissive="#FFFFFF" ei={0.55} />
    </group>
  );
};

/** semáforo */
export const Semaforo: React.FC<{p: V3; r?: number; state?: 'red' | 'green'}> = ({p, r = 0, state = 'red'}) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 2, 0]} s={[0.2, 4, 0.2]} c="#2F3238" round={0.05} />
    <B p={[0, 4.4, 0.1]} s={[0.6, 1.6, 0.45]} c="#2F3238" round={0.1} />
    {(['red', 'yellow', 'green'] as const).map((k, i) => (
      <B key={k} p={[0, 4.9 - i * 0.5, 0.35]} s={[0.36, 0.36, 0.08]} c={k === state ? ({red: '#FF4040', yellow: '#FFD23F', green: '#3DDC6B'} as const)[k] : '#4A4D55'} emissive={k === state ? ({red: '#FF2020', yellow: '#FFC000', green: '#20C050'} as const)[k] : '#000'} ei={k === state ? 1.4 : 0} round={0.15} shadow={false} />
    ))}
  </group>
);

/** moto de blocos */
export const Moto: React.FC<{p: V3; r?: number; c?: string}> = ({p, r = 0, c = '#E5484D'}) => (
  <group position={p} rotation={[0, r, 0]}>
    {[-1, 1].map((x) => <mesh key={x} position={[x * 1.1, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.35, 20]} /><meshStandardMaterial color="#1F1D24" roughness={0.8} /></mesh>)}
    <B p={[0, 1.15, 0]} s={[2.0, 0.55, 0.5]} c={c} round={0.15} />
    <B p={[-0.3, 1.5, 0]} s={[0.9, 0.2, 0.55]} c="#2B2733" round={0.08} />
    <B p={[1.1, 1.7, 0]} s={[0.15, 0.9, 0.15]} c="#A9B0BA" round={0.04} metal={0.6} />
    <B p={[1.1, 2.15, 0]} s={[0.15, 0.12, 1.1]} c="#2B2733" round={0.04} />
    {/* bag de entrega */}
    <B p={[-1.1, 1.9, 0]} s={[0.9, 0.9, 0.9]} c="#E5484D" round={0.12} />
    <B p={[-1.1, 1.9, 0.46]} s={[0.6, 0.3, 0.02]} c="#FFFFFF" round={0.02} />
  </group>
);

/** bloco de gelo em volta de alguém */
export const Gelo: React.FC<{p: V3; s: V3; k?: number}> = ({p, s, k = 1}) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...s)), [s]);
  if (k <= 0) return null;
  return (
    <group position={[p[0], p[1] + (s[1] * k) / 2, p[2]]} scale={[1, k, 1]}>
      <mesh><boxGeometry args={s} /><meshStandardMaterial color="#BFEFFF" transparent opacity={0.5} roughness={0.08} metalness={0.1} emissive="#7FD8FF" emissiveIntensity={0.3} depthWrite={false} /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color="#FFFFFF" /></lineSegments>
      <B p={[s[0] * 0.25, s[1] * 0.3, s[2] / 2 + 0.01]} s={[0.08, s[1] * 0.4, 0.02]} c="#FFFFFF" r={[0, 0, 0.4]} round={0.01} shadow={false} opacity={0.7} />
    </group>
  );
};

/** teia (fios brancos) no canto */
export const Teia: React.FC<{p: V3; s?: number; r?: V3}> = ({p, s = 1, r = [0, 0, 0]}) => (
  <group position={p} scale={s} rotation={r}>
    {[0, 0.4, 0.8, 1.2].map((a, i) => <B key={i} p={[Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0]} s={[1.3, 0.025, 0.02]} r={[0, 0, a]} c="#F4F4F4" round={0.005} shadow={false} opacity={0.85} />)}
    {[0.35, 0.7, 1.05].map((rr, i) => <mesh key={i} rotation={[0, 0, 0]}><torusGeometry args={[rr, 0.012, 4, 24, Math.PI / 2]} /><meshBasicMaterial color="#F4F4F4" transparent opacity={0.8} /></mesh>)}
  </group>
);

/** quarto: paredes, chão de madeira, cama, criado-mudo com despertador, janela, pôster, tapete */
export const Quarto: React.FC<{night?: boolean; ring?: boolean; poster?: string; wall?: string; dusty?: boolean; sleeper?: boolean; blanket?: string}> = ({night, ring, poster = 'GOL!', wall = '#BFD9F2', dusty, sleeper, blanket = '#E5484D'}) => {
  const f = useCurrentFrame();
  const sh = ring ? Math.sin(f * 2.2) * 0.06 : 0;
  return (
    <group>
      <B p={[0, -0.05, 0]} s={[14, 0.1, 12]} c={dusty ? '#A89A88' : '#C99A6B'} round={0.02} rough={0.9} />
      {Array.from({length: 12}, (_, i) => <B key={i} p={[-6.5 + i * 1.18, 0.005, 0]} s={[0.03, 0.01, 12]} c="#A87D52" round={0.005} shadow={false} />)}
      <B p={[0, 3.5, -6]} s={[14, 7, 0.2]} c={wall} round={0.02} rough={0.9} />
      <B p={[-7, 3.5, 0]} s={[0.2, 7, 12]} c={wall} round={0.02} rough={0.9} />
      <B p={[0, 0.25, -5.85]} s={[14, 0.5, 0.1]} c="#FFFFFF" round={0.02} />
      {/* janela */}
      <B p={[2.5, 3.8, -5.88]} s={[2.6, 2.2, 0.12]} c="#FFFFFF" round={0.04} />
      <B p={[2.5, 3.8, -5.8]} s={[2.3, 1.9, 0.06]} c={night ? '#2A3466' : '#9FD3F2'} emissive={night ? '#101840' : '#7FC4F0'} ei={night ? 0.2 : 0.5} round={0.02} />
      <B p={[2.5, 3.8, -5.75]} s={[0.08, 1.9, 0.05]} c="#FFFFFF" round={0.01} />
      <B p={[1.0, 3.8, -5.7]} s={[0.6, 2.6, 0.12]} c="#E86F9E" round={0.05} />
      <B p={[4.0, 3.8, -5.7]} s={[0.6, 2.6, 0.12]} c="#E86F9E" round={0.05} />
      {/* pôster */}
      <Placa p={[-3.2, 4.2, -5.85]} w={1.6} h={2.1} text={poster} bg="#2B9FE6" fg="#FFFFFF" r={[0, 0, 0.05]} frame="#FFFFFF" />
      {/* tapete */}
      <B p={[0.5, 0.02, 1.2]} s={[4.5, 0.04, 3]} c="#F2C14E" round={0.02} rough={1} shadow={false} />
      {/* cama */}
      <group position={[-3.2, 0, -2.5]}>
        <B p={[0, 0.5, 0]} s={[3, 0.6, 5]} c="#8A5A34" round={0.08} />
        <B p={[0, 1.6, -2.45]} s={[3.2, 2.4, 0.3]} c="#8A5A34" round={0.1} />
        <B p={[0, 1.0, 0]} s={[2.8, 0.45, 4.8]} c="#FFFFFF" round={0.15} />
        <B p={[0, sleeper ? 1.2 : 1.25, -1.7]} s={[2.0, sleeper ? 0.22 : 0.4, 1.0]} c="#FFFFFF" round={0.1} />
        {sleeper ? <>
          <B p={[0, 1.6, 0.1]} s={[2.95, 0.75, 2.7]} c={blanket} round={0.3} />
          <B p={[0, 1.66, -1.2]} s={[2.97, 0.66, 0.4]} c="#FFFFFF" round={0.25} />
        </> : <>
          <B p={[0, 1.32, 0.9]} s={[2.95, 0.3, 3.2]} c={blanket} round={0.15} />
          <B p={[0, 1.33, -0.3]} s={[2.97, 0.32, 0.4]} c="#FFFFFF" round={0.15} />
        </>}
      </group>
      {/* criado-mudo + despertador */}
      <group position={[-0.9, 0, -4.4]}>
        <B p={[0, 0.65, 0]} s={[1.2, 1.3, 1]} c="#A87D52" round={0.08} />
        <B p={[0, 0.8, 0.51]} s={[0.9, 0.08, 0.02]} c="#6B4A2E" round={0.01} />
        <group position={[sh, 1.55 + Math.abs(sh) * 2, 0]} rotation={[0, 0, sh * 2]}>
          <B p={[0, 0, 0]} s={[0.7, 0.5, 0.35]} c="#E5484D" round={0.12} />
          <mesh position={[0, 0, 0.18]}><planeGeometry args={[0.5, 0.3]} /><meshStandardMaterial map={textTex('07:00', '#14121A', '#FF4A4A', 256, 150)} emissive="#FF2A2A" emissiveIntensity={0.25} /></mesh>
          {[-0.22, 0.22].map((x) => <B key={x} p={[x, 0.32, 0]} s={[0.2, 0.12, 0.2]} c="#F2C14E" round={0.06} metal={0.5} />)}
        </group>
      </group>
      {dusty && <><Teia p={[-6.85, 6.2, -5.85]} s={1.4} /><Teia p={[-3.2, 3.2, -4.9]} s={1.2} r={[0, 0, Math.PI / 2]} /><Teia p={[-6.85, 0.1, -5.85]} s={1.2} r={[0, 0, -Math.PI / 2]} /><Teia p={[-0.9, 1.4, -3.85]} s={0.6} /></>}
    </group>
  );
};
