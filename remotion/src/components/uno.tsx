import React from 'react';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {MARKER} from './estilo2';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/* ---------- câmera com foco: aproxima num ponto e desfoca o fundo ---------- */
export type CamKey = {at: number; x: number; y: number; z: number};
/** estado da câmera no frame f (interpola entre keys com ease) */
export const camAt = (f: number, keys: CamKey[]) => {
  if (f <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.at) {
      const k = interpolate(f, [a.at, b.at], [0, 1], {easing: Easing.inOut(Easing.cubic)});
      return {at: f, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k};
    }
  }
  return keys[keys.length - 1];
};
/** aplica a câmera: o ponto (x,y) vai pro centro da tela com zoom z */
export const Cam: React.FC<{keys: CamKey[]; children: React.ReactNode; cy?: number}> = ({keys, children, cy = 900}) => {
  const f = useCurrentFrame();
  const c = camAt(f, keys);
  return <AbsoluteFill style={{transform: `translate(${540 - c.x * c.z}px, ${cy - c.y * c.z}px) scale(${c.z})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>;
};
/** fundo desfocado conforme o zoom da câmera (profundidade de campo) */
export const DOF: React.FC<{keys: CamKey[]; children: React.ReactNode; k?: number}> = ({keys, children, k = 7}) => {
  const f = useCurrentFrame();
  const z = camAt(f, keys).z;
  return <AbsoluteFill style={{filter: `blur(${Math.max(0, (z - 1) * k)}px)`}}>{children}</AbsoluteFill>;
};

/* ---------- sombra de contato suave ---------- */
export const Contact: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.45}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.09, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(10,6,20,${o}), transparent)`}} />
);

const Hub: React.FC<{cx: number; cy: number; r: number; rot: number}> = ({cx, cy, r, rot}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#1F1D24" {...ink} />
    <circle cx={cx} cy={cy} r={r * 0.58} fill="url(#hubG)" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={cx + Math.cos(rot + i * 1.57) * r * 0.34} cy={cy + Math.sin(rot + i * 1.57) * r * 0.34} r={r * 0.08} fill="#5B5F69" />)}
  </g>
);

/**
 * Uno da firma (hatch quadradinho, genérico, sem logo) com volume: degradê, reflexo, ferrugem.
 * side 'driver' (virado pra direita, porta amarrada com arame) | 'passenger' (virado pra esquerda, sem porta).
 * ladder: escada no teto · crowd: cabeças de pedreiro nas janelas · cement: sacos no teto.
 */
export const UnoCar: React.FC<{w?: number; side?: 'driver' | 'passenger'; ladder?: boolean; crowd?: number; cement?: boolean; speed?: number; smoke?: boolean; dirt?: number}> = ({
  w = 760, side = 'driver', ladder = true, crowd = 0, cement = false, speed = 0, smoke = false, dirt = 0,
}) => {
  const f = useCurrentFrame();
  const rot = f * 0.3 * speed;
  const shake = speed ? Math.sin(f * 1.7) * 1.5 : 0;
  const passenger = side === 'passenger';
  return (
    <svg viewBox="0 0 600 340" width={w} height={(w * 340) / 600} style={{overflow: 'visible', transform: passenger ? 'scaleX(-1)' : 'none'}}>
      <defs>
        <linearGradient id="unoBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#E9E6DF" /><stop offset="1" stopColor="#B9B3A8" /></linearGradient>
        <linearGradient id="unoGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#BFE3F7" /><stop offset="1" stopColor="#5B86A8" /></linearGradient>
        <radialGradient id="hubG"><stop offset="0" stopColor="#E3E6EB" /><stop offset="1" stopColor="#9AA0AA" /></radialGradient>
        <linearGradient id="alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2F4F7" /><stop offset="1" stopColor="#A9B0BA" /></linearGradient>
      </defs>
      <g transform={`translate(0 ${shake})`}>
        {cement && [0, 1, 2].map((i) => <rect key={i} x={150 + i * 92} y={56 - (i % 2) * 6} width={88} height={48} rx={14} fill="#D8CBB0" stroke={INK} strokeWidth={6} />)}
        {/* carroceria quadrada */}
        <path d="M40,250 L40,196 Q40,176 60,172 L120,166 L176,96 Q184,86 198,86 L420,86 Q438,86 446,100 L484,166 L540,174 Q560,178 560,198 L560,250 Q560,262 548,262 L52,262 Q40,262 40,250 Z" fill="url(#unoBody)" {...ink} />
        {/* vidros */}
        <path d="M134,166 L184,104 Q188,98 196,98 L296,98 L296,166 Z" fill="url(#unoGlass)" stroke={INK} strokeWidth={6} />
        <path d="M308,98 L414,98 Q424,98 430,106 L470,166 L308,166 Z" fill="url(#unoGlass)" stroke={INK} strokeWidth={6} />
        {/* cabeças de pedreiro (com capacete) */}
        {Array.from({length: crowd}, (_, i) => {
          const x = 150 + (i % 6) * 52 + (i > 5 ? 26 : 0), y = 150 - (i > 5 ? 30 : 0) + Math.sin(f / 5 + i) * 2;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={24} fill={['#8A5634', '#6E3F22', '#A86A44'][i % 3]} stroke={INK} strokeWidth={5} />
              <path d={`M${x - 26},${y - 6} Q${x},${y - 40} ${x + 26},${y - 6} Z`} fill={['#F5C431', '#F08A2C', '#E9E6E0'][i % 3]} stroke={INK} strokeWidth={5} />
              <circle cx={x + 6} cy={y + 2} r={4} fill={INK} />
            </g>
          );
        })}
        {crowd === 0 && <path d="M150,158 L196,110 L214,110 L168,158 Z M330,158 L360,110 L374,110 L344,158 Z" fill="rgba(255,255,255,0.45)" />}
        <rect x={296} y={98} width={12} height={164} fill="#D8D2C6" stroke={INK} strokeWidth={5} />
        {/* porta: arame (motorista) ou buraco (passageiro) */}
        {passenger ? (
          <g>
            <path d="M310,170 L470,170 L478,254 L310,254 Z" fill="#3B3440" stroke={INK} strokeWidth={6} />
            <path d="M336,190 L400,186 Q410,186 410,196 L410,246 L336,246 Z" fill="#6B5A4A" stroke={INK} strokeWidth={5} />
          </g>
        ) : (
          <g>
            <path d="M300,170 L468,170" stroke="#9AA0AA" strokeWidth={4} />
            <path d="M460,190 C478,196 470,210 486,214 C500,218 494,232 506,236" fill="none" stroke="#7A7F88" strokeWidth={5} />
            <path d="M462,200 C480,206 472,220 488,224" fill="none" stroke="#9AA0AA" strokeWidth={4} />
          </g>
        )}
        {/* volume: reflexo e sombra lateral */}
        <path d="M54,186 L546,190" stroke="rgba(255,255,255,0.9)" strokeWidth={6} strokeLinecap="round" />
        <path d="M44,236 L556,236 L556,252 Q556,260 546,260 L54,260 Q44,260 44,252 Z" fill="rgba(60,50,70,0.18)" />
        {/* ferrugem e sujeira */}
        {[[90, 230, 16], [520, 220, 12], [250, 244, 9], [400, 240, 11]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#B5651D" opacity={0.55} />)}
        {dirt > 0 && <path d="M40,226 Q160,212 300,230 Q440,214 560,228 L560,262 L40,262 Z" fill="#6B4A2E" opacity={dirt} />}
        {/* farol e lanterna */}
        <rect x={536} y={182} width={22} height={20} rx={4} fill="#FFF3B0" stroke={INK} strokeWidth={5} />
        <rect x={42} y={182} width={18} height={22} rx={4} fill="#E5484D" stroke={INK} strokeWidth={5} />
        <rect x={20} y={246} width={30} height={9} rx={4} fill="#8A8F98" stroke={INK} strokeWidth={4} />
        {smoke && [0, 1, 2].map((i) => {
          const tt = ((f + i * 9) % 27) / 27;
          return <circle key={i} cx={14 - tt * 90} cy={250 - tt * 40} r={14 + tt * 30} fill={`rgba(120,120,130,${0.55 * (1 - tt)})`} />;
        })}
        {/* escada de alumínio no teto */}
        {ladder && (
          <g transform="rotate(-3 300 70)">
            <rect x={120} y={64} width={380} height={14} rx={6} fill="url(#alu)" stroke={INK} strokeWidth={5} />
            <rect x={120} y={44} width={380} height={14} rx={6} fill="url(#alu)" stroke={INK} strokeWidth={5} />
            {Array.from({length: 11}, (_, i) => <rect key={i} x={132 + i * 34} y={52} width={8} height={18} fill="#C9CFD8" stroke={INK} strokeWidth={3} />)}
            <path d="M160,80 L170,90 M440,80 L430,90" stroke={INK} strokeWidth={6} />
          </g>
        )}
      </g>
      <Hub cx={140} cy={262} r={44} rot={rot} />
      <Hub cx={462} cy={262} r={44} rot={rot} />
    </svg>
  );
};

/** caminhonete zero, enorme e brilhante (genérica, sem marca), virada pra direita */
export const Caminhonete: React.FC<{w?: number; mud?: number; sink?: number; spin?: boolean}> = ({w = 900, mud = 0, sink = 0, spin}) => {
  const f = useCurrentFrame();
  const rot = spin ? f * 0.9 : 0;
  return (
    <svg viewBox="0 0 800 380" width={w} height={(w * 380) / 800} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="pickBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4C6FA8" /><stop offset="0.5" stopColor="#253F70" /><stop offset="1" stopColor="#14233F" /></linearGradient>
        <linearGradient id="pickGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9CC4E8" /><stop offset="1" stopColor="#2F4A68" /></linearGradient>
      </defs>
      <g transform={`translate(0 ${sink})`}>
        <path d="M30,250 L30,170 Q30,150 52,150 L330,150 L330,110 Q330,92 350,92 L520,92 Q548,92 566,118 L604,160 L740,172 Q770,176 770,206 L770,262 Q770,276 756,276 L44,276 Q30,276 30,262 Z" fill="url(#pickBody)" {...ink} />
        <path d="M350,104 L516,104 Q534,104 546,120 L578,160 L350,160 Z" fill="url(#pickGlass)" stroke={INK} strokeWidth={6} />
        <path d="M370,150 L410,110 L428,110 L388,150 Z" fill="rgba(255,255,255,0.5)" />
        <path d="M46,190 L756,196" stroke="rgba(255,255,255,0.55)" strokeWidth={7} strokeLinecap="round" />
        <path d="M330,160 L330,270" stroke={INK} strokeWidth={5} />
        <rect x={740} y={188} width={30} height={22} rx={5} fill="#FFF3B0" stroke={INK} strokeWidth={5} />
        <rect x={732} y={236} width={44} height={20} rx={6} fill="#D8DDE5" stroke={INK} strokeWidth={5} />
        <rect x={36} y={240} width={40} height={20} rx={6} fill="#D8DDE5" stroke={INK} strokeWidth={5} />
        {mud > 0 && <path d="M30,226 Q200,200 400,232 Q600,206 770,226 L770,276 L30,276 Z" fill="#6B4A2E" opacity={mud} />}
      </g>
      {[170, 640].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={286 + sink} r={62} fill="#1F1D24" {...ink} />
          <circle cx={cx} cy={286 + sink} r={36} fill="#C9CFD8" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={cx} y1={286 + sink} x2={cx + Math.cos(rot + i * 1.26) * 32} y2={286 + sink + Math.sin(rot + i * 1.26) * 32} stroke="#7A808A" strokeWidth={6} />)}
          {spin && [0, 1, 2].map((i) => <circle key={i} cx={cx - 70 - ((f * 9 + i * 20) % 90)} cy={250 + sink - ((f * 5 + i * 15) % 60)} r={12} fill="#6B4A2E" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
    </svg>
  );
};

/** guincho (genérico) */
export const Guincho: React.FC<{w?: number; spin?: boolean}> = ({w = 700, spin}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 700 320" width={w} height={(w * 320) / 700} style={{overflow: 'visible'}}>
      <path d="M20,240 L20,140 L300,140 L300,240 Z" fill="#F5C431" {...ink} />
      <path d="M300,240 L300,90 Q300,70 320,70 L460,70 Q490,70 504,96 L540,150 L640,160 Q668,164 668,192 L668,240 Z" fill="#F08A2C" {...ink} />
      <path d="M330,90 L456,90 Q474,90 484,106 L510,150 L330,150 Z" fill="#9FC6E6" stroke={INK} strokeWidth={6} />
      <path d="M60,140 L180,40 L200,52 L90,140" fill="#8A8F98" stroke={INK} strokeWidth={6} />
      <rect x={430} y={50} width={60} height={20} rx={6} fill={f % 20 < 10 ? '#FFB020' : '#7A5A20'} stroke={INK} strokeWidth={5} />
      {[110, 560].map((cx) => <circle key={cx} cx={cx} cy={250} r={52} fill="#1F1D24" stroke={INK} strokeWidth={7} />)}
      {spin && [0, 1, 2].map((i) => <circle key={i} cx={40 - ((f * 9 + i * 20) % 90)} cy={230 - ((f * 5 + i * 15) % 60)} r={12} fill="#6B4A2E" stroke={INK} strokeWidth={3} />)}
    </svg>
  );
};

/** trator (genérico) */
export const Trator: React.FC<{w?: number; spin?: boolean}> = ({w = 600, spin}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 600 380" width={w} height={(w * 380) / 600} style={{overflow: 'visible'}}>
      <path d="M120,250 L120,170 L330,170 L330,80 L470,80 L470,250 Z" fill="#3DAA4F" {...ink} />
      <path d="M350,100 L450,100 L450,170 L350,170 Z" fill="#9FC6E6" stroke={INK} strokeWidth={6} />
      <rect x={150} y={110} width={24} height={60} fill="#5B5F69" stroke={INK} strokeWidth={5} />
      {spin && [0, 1].map((i) => <circle key={i} cx={162} cy={96 - ((f * 3 + i * 25) % 50)} r={12 + ((f + i * 10) % 20)} fill="rgba(80,80,90,0.5)" />)}
      <circle cx={400} cy={270} r={100} fill="#1F1D24" stroke={INK} strokeWidth={8} />
      <circle cx={400} cy={270} r={50} fill="#F5C431" stroke={INK} strokeWidth={6} />
      <circle cx={170} cy={300} r={60} fill="#1F1D24" stroke={INK} strokeWidth={8} />
      <circle cx={170} cy={300} r={28} fill="#F5C431" stroke={INK} strokeWidth={5} />
      {spin && [0, 1, 2].map((i) => <circle key={i} cx={290 - ((f * 9 + i * 20) % 90)} cy={300 - ((f * 5 + i * 15) % 60)} r={12} fill="#6B4A2E" stroke={INK} strokeWidth={3} />)}
    </svg>
  );
};

/** rua de barro com chuva (o barro fica no chão; poças com reflexo) */
export const MudRoad: React.FC<{rain?: boolean}> = ({rain = true}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#5A6578, #8A93A3 55%, #9AA2B0)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d="M-40,1100 Q240,820 560,880 Q860,820 1120,1000 L1120,1300 L-40,1300 Z" fill="#59665A" />
        {Array.from({length: 18}, (_, i) => (
          <g key={i} opacity={0.75}>
            <rect x={(i % 9) * 124 - 10} y={930 + Math.floor(i / 9) * 110 + Math.abs((i % 9) - 4) * 18} width={110} height={92} fill={['#C98A5E', '#8FA3B8', '#D9C9A3', '#A7B48C'][i % 4]} stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <rect x={0} y={1280} width={1080} height={640} fill="#7A5434" />
        <path d="M0,1280 Q540,1250 1080,1290" stroke={INK} strokeWidth={8} fill="none" />
        {[[160, 1520, 180], [720, 1640, 220], [430, 1760, 150]].map(([x, y, w], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.16} fill="#8FA0B5" opacity={0.6} />)}
        {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={(i * 97) % 1080} cy={1320 + ((i * 53) % 560)} rx={30} ry={8} fill="#5E3F25" opacity={0.6} />)}
      </svg>
      {rain && (
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {Array.from({length: 70}, (_, i) => {
            const x = ((i * 157) % 1180) - 50, y = ((i * 263 + f * 38) % 2000) - 80;
            return <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 70} stroke="rgba(230,240,255,0.55)" strokeWidth={4} strokeLinecap="round" />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** ladeira do morro (rua inclinada) de dia */
export const Ladeira: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(#8EC3E6, #D8EDF7 60%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <circle cx={880} cy={260} r={90} fill="#FFE07A" />
      <path d="M-40,1300 Q300,900 700,700 Q900,600 1120,560 L1120,1200 L-40,1700 Z" fill="#6E8A5E" />
      {Array.from({length: 14}, (_, i) => {
        const row = i % 2, col = Math.floor(i / 2);
        const x = col * 165 - 20 + row * 70;
        const roadY = 1560 - (x + 80 + 40) * 0.655;
        const h = 120 + ((i * 37) % 50);
        const base = roadY - 10 - row * 150;
        return (
          <g key={i}>
            <rect x={x} y={base - h} width={150} height={h} fill={['#E8735A', '#5BB0D9', '#F2C14E', '#8BC48A', '#E9A0B8', '#B784D9', '#F0A04B'][i % 7]} stroke={INK} strokeWidth={4} />
            <rect x={x + 30} y={base - h + 30} width={36} height={32} fill="#3B4A66" stroke={INK} strokeWidth={3} />
            <rect x={x + 90} y={base - h + 30} width={36} height={32} fill="#3B4A66" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      <path d="M-40,1860 L1120,1080 L1120,1960 L-40,1960 Z" fill="#55684A" />
      <path d="M-40,1560 L1120,800 L1120,1100 L-40,1880 Z" fill="#5F6470" stroke={INK} strokeWidth={8} />
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${60 + i * 190},${1660 - i * 125} l100,-66`} stroke="#F5C431" strokeWidth={14} strokeLinecap="round" />)}
    </svg>
  </AbsoluteFill>
);

/** placa à mão (Permanent Marker) */
export const HandSign: React.FC<{text: string; w?: number; color?: string; bg?: string; r?: number}> = ({text, w = 420, color = '#C0392B', bg = '#F4ECD8', r = -4}) => (
  <div style={{width: w, background: bg, border: `7px solid ${INK}`, borderRadius: 10, padding: '12px 10px', textAlign: 'center', fontFamily: MARKER, fontSize: w * 0.13, color, transform: `rotate(${r}deg)`, lineHeight: 1.1}}>{text}</div>
);
