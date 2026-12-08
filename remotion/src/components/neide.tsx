import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {F2, MARKER, P2} from './estilo2';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** sala da Dona Neide: parede com degradê, janela, quadro de santo/família, sofá com volume, TV, planta. tv: liga novela */
export const SalaNeide: React.FC<{tv?: boolean; night?: boolean}> = ({tv = false, night = false}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: night ? 'linear-gradient(#3B3A5C,#2A2944)' : 'linear-gradient(#F6D8B8,#EBC39C 70%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sofaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8553D" /><stop offset="1" stopColor="#8E3426" /></linearGradient>
          <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C99A6B" /><stop offset="1" stopColor="#A4774C" /></linearGradient>
          <radialGradient id="lampG"><stop offset="0" stopColor="rgba(255,240,190,0.55)" /><stop offset="1" stopColor="rgba(255,240,190,0)" /></radialGradient>
        </defs>
        {/* papel de parede listrado */}
        {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 80} y={0} width={36} height={1300} fill="rgba(255,255,255,0.12)" />)}
        {/* janela */}
        <rect x={90} y={300} width={330} height={380} rx={10} fill={night ? '#1B2148' : '#9FD3EE'} {...ink} />
        <path d="M255,300 L255,680 M90,490 L420,490" stroke={INK} strokeWidth={8} />
        <path d="M70,280 Q150,420 120,700 L60,700 Z M440,280 Q360,420 390,700 L450,700 Z" fill="#E86F9E" {...ink} />
        {/* quadros */}
        <rect x={600} y={330} width={180} height={220} rx={8} fill="#F4ECD8" stroke="#9A6A2E" strokeWidth={14} />
        <circle cx={690} cy={420} r={46} fill="#F2C14E" opacity={0.7} />
        <rect x={830} y={380} width={150} height={120} rx={8} fill="#BFE3F7" stroke="#9A6A2E" strokeWidth={12} />
        {/* chão */}
        <rect x={0} y={1300} width={1080} height={620} fill="url(#floorG)" />
        <path d="M0,1300 L1080,1300" stroke={INK} strokeWidth={8} />
        <ellipse cx={540} cy={1480} rx={420} ry={70} fill="#7FA6C9" opacity={0.75} {...ink} />
        {/* TV no rack (direita) */}
        <rect x={760} y={1120} width={300} height={190} fill="#8A5A34" {...ink} />
        <rect x={780} y={860} width={260} height={180} rx={10} fill="#1E1B28" {...ink} />
        <rect x={796} y={876} width={228} height={148} rx={4} fill={tv ? ['#E86F9E', '#F2C14E', '#5BB0D9'][Math.floor(f / 20) % 3] : '#3A3A48'} />
        {tv && <g><circle cx={870} cy={950} r={28} fill="#FFE0C0" stroke={INK} strokeWidth={4} /><circle cx={950} cy={950} r={28} fill="#C68B5E" stroke={INK} strokeWidth={4} /><path d="M880,925 Q910,890 940,925" fill="none" stroke="#E5484D" strokeWidth={6} opacity={(f % 30) < 15 ? 1 : 0} /></g>}
        <rect x={880} y={1040} width={60} height={80} fill="#2B2A33" {...ink} />
        {/* planta */}
        <rect x={30} y={1150} width={110} height={150} rx={14} fill="#C0673A" {...ink} />
        {[-50, -20, 10, 40].map((a, i) => <ellipse key={i} cx={85 + a * 1.2} cy={1080 - Math.abs(a)} rx={26} ry={70} fill="#4E9A5B" transform={`rotate(${a} ${85 + a * 1.2} ${1080 - Math.abs(a)})`} {...ink} />)}
        {/* sofá */}
        <path d="M150,1000 Q150,930 220,930 L700,930 Q770,930 770,1000 L770,1110 L150,1110 Z" fill="url(#sofaG)" {...ink} />
        <rect x={110} y={1060} width={700} height={180} rx={40} fill="url(#sofaG)" {...ink} />
        <path d="M150,1080 L770,1080" stroke="rgba(255,255,255,0.35)" strokeWidth={10} strokeLinecap="round" />
        <rect x={140} y={1240} width={30} height={60} fill="#4A2A1A" {...ink} />
        <rect x={750} y={1240} width={30} height={60} fill="#4A2A1A" {...ink} />
        {/* paninho de crochê */}
        <path d="M380,930 L540,930 L520,990 L400,990 Z" fill="#FFFFFF" {...ink} />
        {night && <circle cx={900} cy={950} r={300} fill="url(#lampG)" />}
      </svg>
    </AbsoluteFill>
  );
};

/** celular grande de app de conversa genérico (sem marca). children = conteúdo do chat */
export const Celular: React.FC<{w?: number; title?: string; sub?: string; children?: React.ReactNode; airplane?: boolean; clock?: string}> = ({w = 720, title = 'FAMÍLIA ABENÇOADA', sub = '47 participantes', children, airplane, clock = '05:12'}) => (
  <div style={{width: w, height: w * 1.85, background: 'linear-gradient(135deg,#3A3746,#16141D)', border: `10px solid ${INK}`, borderRadius: w * 0.1, padding: w * 0.03, boxSizing: 'border-box', boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.12)'}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.075, overflow: 'hidden', background: 'linear-gradient(#EFE7DB,#E4DACB)', fontFamily: F2}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: `${w * 0.02}px ${w * 0.06}px`, background: '#1F7A5C', color: '#fff', fontSize: w * 0.04}}>
        <span>{clock}</span><span>{airplane ? '✈' : '▮▮▮'} {airplane ? '' : '87%'}</span>
      </div>
      <div style={{background: '#22906C', color: '#fff', padding: `${w * 0.025}px ${w * 0.04}px`, display: 'flex', alignItems: 'center', gap: w * 0.03, borderBottom: `5px solid ${INK}`}}>
        <div style={{width: w * 0.1, height: w * 0.1, borderRadius: '50%', background: '#F2C14E', border: `4px solid ${INK}`}} />
        <div>
          <div style={{fontSize: w * 0.058}}>{title}</div>
          <div style={{fontSize: w * 0.034, opacity: 0.85}}>{sub}</div>
        </div>
      </div>
      <div style={{padding: w * 0.035, display: 'flex', flexDirection: 'column', gap: w * 0.025}}>{children}</div>
    </div>
  </div>
);

/** balão de mensagem */
export const Bolha: React.FC<{who?: string; children: React.ReactNode; w?: number; me?: boolean; s?: number}> = ({who, children, w = 720, me, s = 1}) => (
  <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '88%', background: me ? '#D4F5C0' : '#fff', border: `4px solid ${INK}`, borderRadius: 22, padding: `${w * 0.018}px ${w * 0.03}px`, fontSize: w * 0.05, color: INK, transform: `scale(${s})`, transformOrigin: me ? 'right top' : 'left top', boxShadow: '0 5px 0 rgba(0,0,0,0.15)'}}>
    {who && <div style={{fontSize: w * 0.034, color: '#C0397A'}}>{who}</div>}
    {children}
  </div>
);

/** áudio de conversa: avatar, play, ondinha com progresso, duração */
export const AudioMsg: React.FC<{w?: number; progress?: number; dur: string; playing?: boolean}> = ({w = 720, progress = 0, dur, playing}) => {
  const f = useCurrentFrame();
  const n = 26;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: w * 0.025, width: w * 0.8}}>
      <div style={{width: w * 0.11, height: w * 0.11, flex: 'none', borderRadius: '50%', background: '#E86F9E', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: w * 0.06}}>N</div>
      <div style={{fontSize: w * 0.07, color: '#5B6E8A'}}>{playing ? '❚❚' : '▶'}</div>
      <svg width={w * 0.45} height={w * 0.09} viewBox={`0 0 ${n * 10} 60`}>
        {Array.from({length: n}, (_, i) => {
          const h = 12 + Math.abs(Math.sin(i * 1.7) * 36) + (playing && i / n < progress + 0.05 && i / n > progress - 0.08 ? Math.sin(f / 2 + i) * 8 : 0);
          return <rect key={i} x={i * 10 + 2} y={30 - h / 2} width={6} height={h} rx={3} fill={i / n <= progress ? '#22906C' : '#A9B3C0'} />;
        })}
      </svg>
      <div style={{fontSize: w * 0.045, color: '#5B6E8A'}}>{dur}</div>
    </div>
  );
};

/** imagem de "bom dia" com flor brilhante (gif) */
export const FlorBomDia: React.FC<{w?: number}> = ({w = 560}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'relative', width: w, height: w * 0.8, borderRadius: 18, overflow: 'hidden', border: `5px solid ${INK}`, background: `linear-gradient(${f * 3}deg,#FF9AC8,#FFE08A,#9AD8FF)`}}>
      <svg viewBox="0 0 400 320" width={w} height={w * 0.8} style={{position: 'absolute'}}>
        <path d="M200,300 Q190,240 200,180" stroke="#3E8E4E" strokeWidth={10} fill="none" />
        <ellipse cx={168} cy={250} rx={34} ry={14} fill="#4FAF5E" transform="rotate(-30 168 250)" stroke={INK} strokeWidth={4} />
        {Array.from({length: 8}, (_, i) => <ellipse key={i} cx={200 + Math.cos(i * 0.785 + f / 30) * 44} cy={140 + Math.sin(i * 0.785 + f / 30) * 44} rx={34} ry={22} transform={`rotate(${i * 45 + f * 1.7} ${200 + Math.cos(i * 0.785 + f / 30) * 44} ${140 + Math.sin(i * 0.785 + f / 30) * 44})`} fill={i % 2 ? '#FF4F9A' : '#FF7AB8'} stroke={INK} strokeWidth={4} />)}
        <circle cx={200} cy={140} r={26} fill="#FFD23F" stroke={INK} strokeWidth={5} />
        {Array.from({length: 14}, (_, i) => {
          const tw = (Math.sin(f / 3 + i * 2.1) + 1) / 2;
          const x = (i * 71) % 380 + 10, y = (i * 53) % 300 + 10;
          return <path key={i} d={`M${x},${y - 12 * tw} L${x + 3},${y} L${x},${y + 12 * tw} L${x - 3},${y} Z M${x - 12 * tw},${y} L${x},${y - 3} L${x + 12 * tw},${y} L${x},${y + 3} Z`} fill="#fff" />;
        })}
      </svg>
      <div style={{position: 'absolute', bottom: w * 0.04, width: '100%', textAlign: 'center', fontFamily: MARKER, fontSize: w * 0.13, color: '#FFE45C', WebkitTextStroke: `${w * 0.012}px #B0207A`, paintOrder: 'stroke fill', textShadow: `0 0 ${10 + 8 * Math.sin(f / 3)}px #fff`}}>Bom Dia!</div>
    </div>
  );
};

/** geladeira (queimada: fumaça e faísca) */
export const Geladeira: React.FC<{w?: number; burnt?: boolean}> = ({w = 360, burnt}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 300 560" width={w} height={(w * 560) / 300} style={{overflow: 'visible'}}>
      <defs><linearGradient id="gelG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#E3E7EC" /><stop offset="1" stopColor="#BFC6CF" /></linearGradient></defs>
      <rect x={20} y={20} width={260} height={520} rx={26} fill={burnt ? '#9A9AA2' : 'url(#gelG)'} {...ink} />
      <path d="M20,210 L280,210" stroke={INK} strokeWidth={7} />
      <rect x={236} y={80} width={14} height={90} rx={7} fill="#8A929C" {...ink} />
      <rect x={236} y={250} width={14} height={120} rx={7} fill="#8A929C" {...ink} />
      <path d="M44,40 L60,180" stroke="rgba(255,255,255,0.8)" strokeWidth={10} strokeLinecap="round" />
      {burnt && <path d="M60,300 Q100,260 140,320 Q180,270 220,330 L220,420 L60,420 Z" fill="#2B2730" opacity={0.6} />}
      {burnt && [0, 1, 2, 3].map((i) => {
        const tt = ((f + i * 11) % 44) / 44;
        return <circle key={i} cx={150 + Math.sin(i * 2 + tt * 4) * 30} cy={10 - tt * 220} r={30 + tt * 60} fill={`rgba(70,70,80,${0.65 * (1 - tt)})`} />;
      })}
      {burnt && f % 12 < 4 && <path d="M260,120 L300,100 L282,130 L318,124" fill="none" stroke="#FFD23F" strokeWidth={8} />}
    </svg>
  );
};

/** relógio digital grande */
export const Relogio: React.FC<{t: string; w?: number; color?: string}> = ({t, w = 640, color = '#7CFFB2'}) => (
  <div style={{width: w, background: 'linear-gradient(#2A2733,#121018)', border: `10px solid ${INK}`, borderRadius: 34, padding: '20px 0', textAlign: 'center', fontFamily: F2, fontSize: w * 0.3, color, textShadow: `0 0 24px ${color}`, letterSpacing: 6}}>{t}</div>
);

/** botão modo avião */
export const ModoAviao: React.FC<{on: boolean; w?: number}> = ({on, w = 520}) => (
  <div style={{width: w, height: w, borderRadius: w * 0.22, background: on ? 'linear-gradient(#FFB020,#F08A2C)' : 'linear-gradient(#5B5F69,#3A3D45)', border: `10px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on ? `0 0 60px ${P2.yellow}` : 'none'}}>
    <svg viewBox="0 0 100 100" width={w * 0.62} height={w * 0.62}>
      <path d="M50,6 Q56,6 56,18 L56,38 L92,58 L92,68 L56,56 L56,80 L68,90 L68,96 L50,90 L32,96 L32,90 L44,80 L44,56 L8,68 L8,58 L44,38 L44,18 Q44,6 50,6 Z" fill="#fff" stroke={INK} strokeWidth={4} />
    </svg>
  </div>
);

/** porta (arrombada voa) */
export const Porta: React.FC<{w?: number; broken?: number}> = ({w = 420, broken = 0}) => (
  <svg viewBox="0 0 300 600" width={w} height={w * 2} style={{overflow: 'visible'}}>
    <rect x={0} y={0} width={300} height={600} fill="#2B2730" {...ink} />
    <g transform={`rotate(${-broken * 70} 0 600) translate(${broken * -40} 0)`}>
      <rect x={10} y={10} width={280} height={590} fill="#9A6A3E" {...ink} />
      <rect x={50} y={60} width={200} height={200} fill="#B07E50" stroke={INK} strokeWidth={5} />
      <rect x={50} y={320} width={200} height={220} fill="#B07E50" stroke={INK} strokeWidth={5} />
      <circle cx={250} cy={310} r={14} fill="#F2C14E" stroke={INK} strokeWidth={5} />
    </g>
  </svg>
);
