import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, HAND} from '../theme';

const INK = C.ink;
const ink = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** roda com aro e raios girando */
const Wheel: React.FC<{cx: number; cy: number; r: number; rot: number; rim?: string}> = ({cx, cy, r, rot, rim = '#C9CDD6'}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#24222C" {...ink} />
    <circle cx={cx} cy={cy} r={r * 0.62} fill={rim} stroke={INK} strokeWidth={5} />
    {Array.from({length: 5}, (_, i) => {
      const a = rot + (i * Math.PI * 2) / 5;
      return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 0.58} y2={cy + Math.sin(a) * r * 0.58} stroke="#8A8F98" strokeWidth={7} strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r * 0.16} fill="#5B5F69" stroke={INK} strokeWidth={4} />
  </g>
);

/** roda esportiva preta de muitos raios com pinça vermelha (estilo GLI) */
const SportWheel: React.FC<{cx: number; cy: number; r: number; rot: number}> = ({cx, cy, r, rot}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#1B1A21" {...ink} />
    <circle cx={cx} cy={cy} r={r * 0.74} fill="#2A2933" stroke="#0E0D12" strokeWidth={3} />
    <path d={`M${cx + r * 0.36},${cy - r * 0.5} A${r * 0.62},${r * 0.62} 0 0 1 ${cx + r * 0.62},${cy + r * 0.05} L${cx + r * 0.44},${cy + r * 0.05} A${r * 0.44},${r * 0.44} 0 0 0 ${cx + r * 0.26},${cy - r * 0.36} Z`} fill="#D7262E" stroke={INK} strokeWidth={3} />
    {Array.from({length: 10}, (_, i) => {
      const a = rot + (i * Math.PI * 2) / 10;
      const b = a + 0.18;
      return <path key={i} d={`M${cx + Math.cos(a) * r * 0.14},${cy + Math.sin(a) * r * 0.14} L${cx + Math.cos(a) * r * 0.72},${cy + Math.sin(a) * r * 0.72} L${cx + Math.cos(b) * r * 0.72},${cy + Math.sin(b) * r * 0.72} Z`} fill="#4A4955" />;
    })}
    <circle cx={cx} cy={cy} r={r * 0.15} fill="#3A3944" stroke={INK} strokeWidth={4} />
  </g>
);

/**
 * Sedã esportivo de perfil no estilo Jetta GLI (sem logo): vermelho, teto preto, caimento cupê,
 * rodas pretas com pinça vermelha, farol LED fino com filete vermelho, saia preta. viewBox 0 0 640 260.
 * lowered 0..1+ · sticker no vidro traseiro · pops (fogo no escape) · speed (giro das rodas)
 */
export const Sedan: React.FC<{w?: number; color?: string; lowered?: number; sticker?: string; pops?: boolean; speed?: number; shine?: boolean; style?: React.CSSProperties}> = ({
  w = 640, color = '#D7262E', lowered = 1, sticker, pops, speed = 0, shine = true, style,
}) => {
  const f = useCurrentFrame();
  const dy = lowered * 20;
  const rot = f * 0.35 * speed;
  const pop = pops && f % 9 < 4;
  const dark = '#9E1A20';
  return (
    <svg viewBox="0 0 640 260" width={w} height={(w * 260) / 640} style={{overflow: 'visible', ...style}}>
      <ellipse cx={320} cy={238} rx={300} ry={14} fill="rgba(0,0,0,0.35)" />
      <SportWheel cx={146} cy={196} r={46} rot={rot} />
      <SportWheel cx={504} cy={196} r={46} rot={rot} />
      <g transform={`translate(0 ${dy})`}>
        {/* carroceria com caixas de roda recortadas (rebaixado = roda entra no para-lama) */}
        <path d="M30,150 Q28,122 50,114 L118,104 Q132,100 148,92 L226,50 Q262,38 310,38 L370,40 Q410,44 444,66 L512,104 L598,112 Q620,118 618,140 L614,166 Q612,176 600,178 L560,178 A56,56 0 0 0 448,178 L202,178 A56,56 0 0 0 90,178 L40,178 Q30,176 30,164 Z" fill={color} {...ink} />
        {/* teto preto + vidros escurecidos */}
        <path d="M150,92 L226,52 Q262,40 310,40 L370,42 Q410,46 444,68 L476,94 L156,94 Z" fill="#141319" {...ink} />
        <path d="M172,90 L230,58 Q264,48 300,48 L310,48 L310,90 Z" fill="#2F3A4C" stroke="#141319" strokeWidth={4} />
        <path d="M322,48 L368,50 Q404,54 432,72 L460,90 L322,90 Z" fill="#2F3A4C" stroke="#141319" strokeWidth={4} />
        {shine && <path d="M196,86 L232,62 L250,60 L214,86 Z M342,86 L362,54 L378,54 L358,86 Z" fill="rgba(255,255,255,0.35)" />}
        <path d="M444,92 L470,86 Q478,94 472,102 L448,102 Z" fill="#141319" stroke={INK} strokeWidth={4} />
        {/* vincos e reflexos */}
        <path d="M44,128 Q300,116 606,124" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={5} />
        <path d="M206,150 Q330,146 444,150" fill="none" stroke={dark} strokeWidth={4} />
        <path d="M300,102 Q450,98 560,110" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={10} strokeLinecap="round" />
        <rect x={244} y={110} width={30} height={6} rx={3} fill={dark} />
        <rect x={392} y={110} width={30} height={6} rx={3} fill={dark} />
        <path d="M206,170 L444,170 L440,178 L210,178 Z" fill="#141319" />
        {/* farol LED + filete vermelho, lanterna */}
        <path d="M566,112 L610,120 L606,128 L564,122 Z" fill="#EAF6FF" stroke={INK} strokeWidth={4} />
        <path d="M598,134 L616,136" stroke="#FF2A2A" strokeWidth={4} strokeLinecap="round" />
        <path d="M600,146 L616,146 L614,160 L598,158 Z" fill="#141319" />
        <path d="M30,118 L60,112 L58,124 L30,128 Z" fill="#FF3B3B" stroke={INK} strokeWidth={4} />
        <path d="M60,116 L110,106" stroke="#FF3B3B" strokeWidth={3} />
        {sticker && (
          <text x={246} y={82} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#F5C431" stroke={INK} strokeWidth={4} paintOrder="stroke">{sticker}</text>
        )}
        <rect x={548} y={128} width={30} height={12} rx={3} fill="#141319" />
        <text x={563} y={138} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={11} fill="#FF3B3B">GLI</text>
        <rect x={14} y={162} width={32} height={10} rx={5} fill="#B8BEC8" stroke={INK} strokeWidth={4} />
        {pop && (
          <g>
            <path d="M14,166 L-34,146 L-18,166 L-44,184 L14,170 Z" fill="#FFB020" stroke={INK} strokeWidth={4} />
            <path d="M10,166 L-18,158 L-8,166 L-22,174 Z" fill="#FFF3B0" />
          </g>
        )}
      </g>
    </svg>
  );
};

/** carro popular comum (hatch bege) */
export const Hatch: React.FC<{w?: number; color?: string}> = ({w = 420, color = '#D9C9A3'}) => (
  <svg viewBox="0 0 420 220" width={w} height={(w * 220) / 420} style={{overflow: 'visible'}}>
    <ellipse cx={210} cy={204} rx={190} ry={12} fill="rgba(0,0,0,0.3)" />
    <path d="M30,150 L36,112 Q40,96 70,92 L110,88 Q140,44 190,40 L300,40 Q340,44 360,92 L392,104 Q404,112 400,150 Z" fill={color} {...ink} />
    <path d="M124,88 Q150,54 190,50 L240,50 L240,88 Z M250,50 L298,50 Q326,56 344,88 L250,88 Z" fill="#9FC6E6" {...ink} />
    <Wheel cx={110} cy={160} r={38} rot={0} rim="#AEB4BF" />
    <Wheel cx={320} cy={160} r={38} rot={0} rim="#AEB4BF" />
  </svg>
);

/** esportivo vermelho genérico (sem marca), virado pra direita */
export const SportsCar: React.FC<{w?: number; flip?: boolean; color?: string}> = ({w = 640, flip, color = '#F5C431'}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 640 230" width={w} height={(w * 230) / 640} style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : 'none'}}>
      <ellipse cx={320} cy={212} rx={300} ry={14} fill="rgba(0,0,0,0.35)" />
      <path d="M30,150 Q26,120 70,112 L190,96 Q250,58 330,56 L410,60 Q470,72 560,108 Q620,118 616,150 L610,170 L34,170 Z" fill={color} {...ink} />
      <path d="M232,94 Q270,70 330,68 L400,72 Q440,80 470,100 Z" fill="#2B2F3A" {...ink} />
      <path d="M262,92 L292,74 L310,74 L282,92 Z" fill="rgba(255,255,255,0.45)" />
      <path d="M70,130 L600,124" stroke="rgba(255,255,255,0.3)" strokeWidth={6} />
      <path d="M576,116 L606,124 L600,136 L574,130 Z" fill="#FFF3B0" stroke={INK} strokeWidth={5} />
      <path d="M40,104 L110,100 L106,112 L42,116 Z" fill="#C79A12" stroke={INK} strokeWidth={5} />
      <Wheel cx={150} cy={180} r={42} rot={f * 0.3} rim="#2B2A33" />
      <Wheel cx={500} cy={180} r={42} rot={f * 0.3} rim="#2B2A33" />
    </svg>
  );
};

/** quebra-molas com cara de vilão */
export const SpeedBump: React.FC<{w?: number; angry?: boolean}> = ({w = 520, angry = true}) => (
  <svg viewBox="0 0 520 140" width={w} height={(w * 140) / 520} style={{overflow: 'visible'}}>
    <path d="M0,130 Q260,-10 520,130 Z" fill="#F5C431" {...ink} />
    {[90, 200, 310, 420].map((x, i) => <path key={i} d={`M${x},${118 - Math.sin((x / 520) * Math.PI) * 70} l40,-8 l0,30 l-40,8 Z`} fill={INK} opacity={0.85} />)}
    {angry && (
      <g>
        <circle cx={220} cy={82} r={16} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={300} cy={82} r={16} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={226} cy={86} r={7} fill={INK} />
        <circle cx={294} cy={86} r={7} fill={INK} />
        <path d="M196,56 L240,72 M324,56 L280,72" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M236,114 Q260,98 284,114" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      </g>
    )}
  </svg>
);

/** semáforo: state 'red' | 'yellow' | 'green' */
export const TrafficLight: React.FC<{state: 'red' | 'yellow' | 'green'; h?: number}> = ({state, h = 520}) => (
  <svg viewBox="0 0 120 520" width={(h * 120) / 520} height={h} style={{overflow: 'visible'}}>
    <rect x={50} y={250} width={20} height={270} fill="#3B3A44" stroke={INK} strokeWidth={5} />
    <rect x={10} y={10} width={100} height={250} rx={24} fill="#2B2A33" {...ink} />
    {(['red', 'yellow', 'green'] as const).map((c, i) => {
      const on = c === state;
      const col = {red: '#FF4D4D', yellow: '#FFC93C', green: '#3DDC84'}[c];
      return (
        <g key={c}>
          {on && <circle cx={60} cy={55 + i * 78} r={46} fill={col} opacity={0.35} />}
          <circle cx={60} cy={55 + i * 78} r={30} fill={on ? col : '#4A4953'} stroke={INK} strokeWidth={5} />
        </g>
      );
    })}
  </svg>
);

/** fachada da padaria */
export const Padaria: React.FC<{w?: number}> = ({w = 520}) => (
  <svg viewBox="0 0 520 520" width={w} height={w} style={{overflow: 'visible'}}>
    <rect x={20} y={120} width={480} height={390} fill="#F2E3C4" {...ink} />
    <path d="M0,120 L520,120 L500,40 L20,40 Z" fill="#C0392B" {...ink} />
    <text x={260} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">PADARIA</text>
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${20 + i * 96},120 q48,46 96,0`} fill={i % 2 ? '#fff' : '#E5484D'} stroke={INK} strokeWidth={5} />)}
    <rect x={60} y={230} width={180} height={150} fill="#9FC6E6" {...ink} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={100 + i * 50} cy={350} rx={22} ry={14} fill="#D9A15E" stroke={INK} strokeWidth={4} />)}
    <rect x={300} y={240} width={150} height={270} fill="#8E5E36" {...ink} />
    <circle cx={430} cy={380} r={8} fill="#F5C431" />
  </svg>
);

/** turbo (caracol) */
export const Turbo: React.FC<{w?: number; spin?: number}> = ({w = 260, spin = 0}) => (
  <svg viewBox="0 0 260 260" width={w} height={w} style={{overflow: 'visible'}}>
    <circle cx={130} cy={130} r={96} fill="#B8BEC8" {...ink} />
    <g transform={`rotate(${spin} 130 130)`}>
      {Array.from({length: 8}, (_, i) => <path key={i} d="M130,130 Q170,80 150,44" fill="none" stroke="#5B5F69" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 45} 130 130)`} />)}
    </g>
    <circle cx={130} cy={130} r={22} fill="#E8B923" stroke={INK} strokeWidth={6} />
    <rect x={200} y={110} width={60} height={40} rx={8} fill="#B8BEC8" {...ink} />
  </svg>
);

/** celular com conversa de WhatsApp */
export const ZapPhone: React.FC<{w?: number; contact: string; msgs: {t: string; at: number; me?: boolean; big?: boolean}[]}> = ({w = 520, contact, msgs}) => {
  const f = useCurrentFrame();
  return (
    <div style={{width: w, height: w * 1.75, background: '#1E1B28', border: `9px solid ${INK}`, borderRadius: 60, padding: 20, boxSizing: 'border-box'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 38, overflow: 'hidden', background: '#ECE5DD', fontFamily: FONT}}>
        <div style={{background: '#075E54', color: '#fff', fontSize: 44, fontWeight: 700, padding: '26px 28px', display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 54, height: 54, borderRadius: 27, background: '#9AA3AE'}} />{contact}
        </div>
        <div style={{padding: 20, display: 'flex', flexDirection: 'column', gap: 16}}>
          {msgs.map((m, i) => (f >= m.at ? (
            <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '86%', background: m.me ? '#DCF8C6' : '#fff', borderRadius: 18, padding: '12px 18px', fontSize: m.big ? 78 : 46, fontWeight: m.big ? 700 : 500, color: m.big ? '#C0392B' : INK, boxShadow: '0 3px 0 rgba(0,0,0,0.15)', transform: `scale(${Math.min(1, 0.6 + (f - m.at) * 0.08)})`, transformOrigin: m.me ? 'right' : 'left'}}>{m.t}</div>
          ) : null))}
        </div>
      </div>
    </div>
  );
};

/**
 * Rua de comunidade à noite, estilo mais refinado: céu em degradê com estrelas e lua com brilho,
 * morro ao fundo com casinhas empilhadas e janelas acesas, varal de luzes coloridas, poste com halo,
 * calçada e asfalto com reflexo. depth: deslocamento de paralaxe externo.
 */
export const NightStreet: React.FC<{sky?: 'night' | 'dusk' | 'day'; lights?: boolean; hill?: boolean}> = ({sky = 'night', lights = true, hill = true}) => {
  const f = useCurrentFrame();
  const bg = sky === 'night' ? 'linear-gradient(#141A3A, #2C2660 45%, #5A3A72 75%, #8A4E6E)' : sky === 'dusk' ? 'linear-gradient(#3A2E6A, #C0566E 55%, #F2A66A)' : 'linear-gradient(#7FB6DE, #CFE6F2 65%)';
  const houses = ['#E8735A', '#5BB0D9', '#F2C14E', '#8BC48A', '#E9A0B8', '#B784D9', '#F0A04B'];
  return (
    <AbsoluteFill style={{background: bg}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {sky !== 'day' && Array.from({length: 40}, (_, i) => (
          <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 700} r={(i % 3) + 1.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin((f + i * 13) / 30))} />
        ))}
        {sky === 'night' && (
          <g>
            <circle cx={820} cy={230} r={150} fill="rgba(255,240,200,0.10)" />
            <circle cx={820} cy={230} r={96} fill="rgba(255,240,200,0.18)" />
            <circle cx={820} cy={230} r={66} fill="#FFF3D1" />
          </g>
        )}
        {hill && (
          <g>
            <path d="M-40,1000 Q200,620 540,680 Q860,620 1120,900 L1120,1250 L-40,1250 Z" fill={sky === 'day' ? '#7A8C6A' : '#2A2445'} />
            {Array.from({length: 36}, (_, i) => {
              const col = i % 9, row = Math.floor(i / 9);
              const x = col * 124 - 20 + (row % 2) * 50;
              const y = 780 + row * 100 + Math.abs(col - 4) * 26;
              const lit = (i * 7) % 3 !== 0;
              return (
                <g key={i}>
                  <rect x={x} y={y} width={110} height={92} rx={4} fill={houses[i % houses.length]} stroke={INK} strokeWidth={4} opacity={sky === 'day' ? 0.9 : 0.6} />
                  <rect x={x + 18} y={y + 22} width={30} height={30} rx={3} fill={lit && sky !== 'day' ? '#FFD97A' : '#3B4A6B'} stroke={INK} strokeWidth={3} />
                  {lit && sky !== 'day' && <rect x={x + 10} y={y + 14} width={46} height={46} rx={8} fill="rgba(255,217,122,0.25)" />}
                  <rect x={x + 64} y={y + 40} width={26} height={52} fill="#5A3A2A" stroke={INK} strokeWidth={3} />
                </g>
              );
            })}
          </g>
        )}
        {/* calçada + rua */}
        <rect x={0} y={1250} width={1080} height={110} fill="#8A8F98" />
        <rect x={0} y={1250} width={1080} height={14} fill="#B8BEC8" />
        <rect x={0} y={1360} width={1080} height={560} fill={sky === 'day' ? '#5F6470' : '#2F3140'} />
        <line x1={0} y1={1360} x2={1080} y2={1360} stroke={INK} strokeWidth={8} />
        {Array.from({length: 7}, (_, i) => <rect key={i} x={i * 180 + 20} y={1650} width={110} height={16} rx={6} fill="#F5C431" opacity={0.9} />)}
        {/* poste com halo */}
        <rect x={60} y={760} width={22} height={600} fill="#4A4953" stroke={INK} strokeWidth={5} />
        <path d="M71,770 Q120,730 180,760" fill="none" stroke="#4A4953" strokeWidth={12} />
        <circle cx={186} cy={780} r={sky === 'day' ? 0 : 130} fill="rgba(255,226,140,0.12)" />
        <ellipse cx={186} cy={776} rx={30} ry={16} fill={sky === 'day' ? '#B8BEC8' : '#FFE38C'} stroke={INK} strokeWidth={5} />
      </svg>
      {lights && (
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <path d="M-20,820 Q540,940 1100,820" fill="none" stroke="#1E1B28" strokeWidth={4} />
          {Array.from({length: 16}, (_, i) => {
            const x = -20 + (i + 0.5) * (1120 / 16);
            const tt = (x + 20) / 1120;
            const y = 820 + 4 * 120 * tt * (1 - tt) + 14;
            const col = ['#FF5A5F', '#F5C431', '#5BE08A', '#5BB0D9', '#E86A9A'][i % 5];
            const on = Math.sin((f + i * 11) / 8) > -0.6;
            return (
              <g key={i}>
                {on && <circle cx={x} cy={y} r={20} fill={col} opacity={0.3} />}
                <circle cx={x} cy={y} r={9} fill={on ? col : '#55505F'} stroke="#1E1B28" strokeWidth={3} />
              </g>
            );
          })}
        </svg>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(10,6,30,0.45))'}} />
    </AbsoluteFill>
  );
};

/** sombra de chão suave pra personagens */
export const Shadow: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.12, borderRadius: '50%', background: 'rgba(0,0,0,0.32)', filter: 'blur(3px)'}} />
);

/** etiqueta de nome (estilo "ESSE É O...") */
export const NameTag: React.FC<{at: number; x: number; y: number; title?: string; name: string; color?: string; r?: number}> = ({at, x, y, title, name, color = '#F5C431', r = -5}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = Math.min(1, (f - at) / 6) * (1 + 0.12 * Math.max(0, 1 - (f - at) / 10));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${s})`, fontFamily: FONT, fontWeight: 700, textAlign: 'center'}}>
      {title && <div style={{fontSize: 40, color: '#fff', WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>{title}</div>}
      <div style={{background: color, border: `8px solid ${INK}`, borderRadius: 20, padding: '4px 30px', fontSize: 92, color: INK, lineHeight: 1.05, boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>{name}</div>
    </div>
  );
};

/** documento/orçamento (papel com título, linhas e valor) */
export const Orcamento: React.FC<{w?: number; title: string; lines: string[]; total: string}> = ({w = 640, title, lines, total}) => (
  <div style={{width: w, background: '#FBFBF6', border: `9px solid ${INK}`, borderRadius: 10, padding: '30px 40px', boxSizing: 'border-box', fontFamily: FONT, boxShadow: '0 14px 0 rgba(0,0,0,0.3)'}}>
    <div style={{fontSize: 58, fontWeight: 700, color: INK, borderBottom: `6px solid ${INK}`, paddingBottom: 10}}>{title}</div>
    {lines.map((l, i) => <div key={i} style={{fontSize: 40, fontFamily: HAND, color: '#2A3A8C', marginTop: 12}}>{l}</div>)}
    <div style={{fontSize: 72, fontWeight: 700, color: '#C0392B', marginTop: 20}}>{total}</div>
  </div>
);
