import React from 'react';
import {C} from '../theme';
import {BikeFrame} from './BikeRide';

export type Expr = 'neutral' | 'sad' | 'surprised' | 'happy' | 'worried' | 'serious' | 'determined' | 'scream';

export type PersonProps = {
  skin?: string;
  hat?: 'rafaCap' | 'scarf' | 'cap' | 'straw' | 'flat' | 'curlers' | 'none';
  apron?: string;
  shades?: boolean;
  shade?: boolean;
  mouthOpen?: boolean; // falando (alternar por frame no chamador)
  glasses?: 'eyes' | 'head'; // óculos de grau no rosto ou esquecido na cabeça
  chain?: boolean;
  wink?: boolean;
  hatColor?: string;
  hair?: 'short' | 'puffs' | 'bun' | 'none';
  hairColor?: string;
  shirt?: string;
  bottom?: 'shorts' | 'skirt';
  bottomColor?: string;
  backpack?: boolean;
  suspenders?: boolean;
  bag?: boolean;
  expr?: Expr;
  look?: [number, number]; // -1..1
  blink?: boolean;
  armUp?: 'none' | 'left' | 'right' | 'both'; // braço levantado (direita da tela = 'right')
  holdPhone?: boolean;
  width?: number;
  style?: React.CSSProperties;
};

const S = 9; // espessura do contorno no viewBox (400 de largura)

const Brows: React.FC<{expr: Expr}> = ({expr}) => {
  // [dy interno, dy externo]
  const m: Record<Expr, [number, number]> = {
    neutral: [0, 0],
    happy: [-6, -2],
    surprised: [-18, -12],
    sad: [-14, 6],
    worried: [-16, 4],
    serious: [8, -2],
    determined: [12, -4],
    scream: [-26, -18],
  };
  const [i, o] = m[expr];
  return (
    <g stroke={C.ink} strokeWidth={14} strokeLinecap="round" fill="none">
      <path d={`M112,${196 + o} Q140,${186 + (o + i) / 2 - 6} 168,${196 + i}`} />
      <path d={`M232,${196 + i} Q260,${186 + (o + i) / 2 - 6} 288,${196 + o}`} />
    </g>
  );
};

const Mouth: React.FC<{expr: Expr}> = ({expr}) => {
  const p = {stroke: C.ink, strokeWidth: S, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (expr) {
    case 'happy':
      return (
        <g>
          <path d="M160,322 Q200,362 240,322 Z" fill="#2A1A1A" {...p} />
          <rect x={180} y={322} width={40} height={11} rx={3} fill="#fff" />
        </g>
      );
    case 'surprised':
      return <ellipse cx={200} cy={338} rx={18} ry={24} fill="#2A1A1A" {...p} />;
    case 'scream':
      return (
        <g>
          <ellipse cx={200} cy={340} rx={40} ry={52} fill="#2A1A1A" {...p} />
          <ellipse cx={200} cy={370} rx={24} ry={14} fill="#D9545A" />
        </g>
      );
    case 'sad':
      return <path d="M170,342 Q200,318 230,342" fill="none" {...p} />;
    case 'worried':
      return <path d="M168,336 Q184,326 200,336 Q216,346 232,334" fill="none" {...p} />;
    case 'serious':
      return <path d="M176,334 L224,334" fill="none" {...p} />;
    case 'determined':
      return <path d="M172,330 Q200,344 228,330" fill="none" {...p} />;
    default:
      return <path d="M178,330 Q200,342 222,330" fill="none" {...p} />;
  }
};

export const Person: React.FC<PersonProps> = ({
  skin = C.skin,
  hat = 'none',
  hatColor = '#D9343C',
  hair = 'none',
  hairColor = '#1E1B26',
  shirt = C.teal,
  bottom = 'shorts',
  bottomColor = '#3E5BA0',
  backpack = false,
  suspenders = false,
  bag = false,
  expr = 'neutral',
  look = [0, 0],
  blink = false,
  armUp = 'none',
  holdPhone = false,
  apron,
  shades = false,
  shade = false,
  mouthOpen = false,
  glasses,
  chain = false,
  wink = false,
  width = 400,
  style,
}) => {
  const ink = {stroke: C.ink, strokeWidth: S, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const px = look[0] * 13;
  const py = look[1] * 10;
  const eye = (cx: number) =>
    blink ? (
      <path d={`M${cx - 30},252 Q${cx},266 ${cx + 30},252`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    ) : (
      <g>
        <circle cx={cx} cy={252} r={expr === 'scream' ? 48 : 38} fill="#fff" {...ink} />
        <circle cx={cx + px} cy={254 + py} r={expr === 'scream' ? 13 : 19} fill={C.ink} />
        <circle cx={cx + px - 7} cy={246 + py} r={6.5} fill="#fff" />
      </g>
    );
  const legBottom = bottom === 'skirt' ? 780 : 768;
  return (
    <svg viewBox="0 0 400 820" width={width} height={(width * 820) / 400} style={{overflow: 'visible', ...style}}>
      {/* mochila atrás */}
      {backpack && (
        <g>
          <rect x={52} y={332} width={296} height={318} rx={42} fill={C.orange} {...ink} />
          <rect x={52} y={410} width={296} height={22} fill="#C9601A" />
        </g>
      )}
      {/* pernas */}
      <rect x={150} y={590} width={36} height={legBottom - 590} rx={10} fill={skin} {...ink} />
      <rect x={214} y={590} width={36} height={legBottom - 590} rx={10} fill={skin} {...ink} />
      <path d={`M134,${legBottom - 6} h58 v26 h-66 q-4,-26 8,-26 Z`} fill={bottom === 'skirt' ? '#4A2E22' : '#fff'} {...ink} />
      <path d={`M208,${legBottom - 6} h58 q12,0 8,26 h-66 Z`} fill={bottom === 'skirt' ? '#4A2E22' : '#fff'} {...ink} />
      {/* parte de baixo */}
      {bottom === 'shorts' ? (
        <path d="M128,540 L272,540 L282,640 L210,640 L200,600 L190,640 L118,640 Z" fill={bottomColor} {...ink} />
      ) : (
        <path d="M130,520 L270,520 L312,700 L88,700 Z" fill={bottomColor} {...ink} />
      )}
      {/* braços */}
      {armUp === 'left' || armUp === 'both' ? (
        <rect x={60} y={150} width={50} height={250} rx={25} fill={skin} {...ink} transform="rotate(-12 85 390)" />
      ) : (
        <rect x={84} y={380} width={50} height={230} rx={25} fill={skin} {...ink} transform="rotate(8 109 390)" />
      )}
      {armUp === 'right' || armUp === 'both' ? (
        <rect x={290} y={150} width={50} height={250} rx={25} fill={skin} {...ink} transform="rotate(12 315 390)" />
      ) : holdPhone ? (
        <rect x={268} y={300} width={50} height={130} rx={25} fill={skin} {...ink} transform="rotate(-25 293 420)" />
      ) : (
        <rect x={266} y={380} width={50} height={230} rx={25} fill={skin} {...ink} transform="rotate(-8 291 390)" />
      )}
      {/* tronco */}
      <path d="M124,382 Q124,366 142,366 L258,366 Q276,366 276,382 L282,560 L118,560 Z" fill={shirt} {...ink} />
      {shade && <path d="M222,370 L258,370 Q272,370 272,384 L278,556 L232,556 Q246,470 222,370 Z" fill="rgba(25,15,45,0.22)" />}
      {shade && <path d="M134,386 Q138,374 150,372 L160,372 Q146,430 146,520 L126,520 Z" fill="rgba(255,255,255,0.18)" />}
      {chain && (
        <g>
          <path d="M150,372 Q200,450 250,372" fill="none" stroke="#E8B923" strokeWidth={12} strokeLinecap="round" strokeDasharray="6 8" />
          <circle cx={200} cy={430} r={20} fill="#F5C431" stroke={C.ink} strokeWidth={6} />
        </g>
      )}
      {apron && (
        <g>
          <path d="M146,410 L254,410 L268,600 L132,600 Z" fill={apron} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
          <rect x={176} y={470} width={48} height={34} rx={6} fill="rgba(0,0,0,0.12)" />
        </g>
      )}
      {suspenders && (
        <g stroke="#3B3A44" strokeWidth={16} strokeLinecap="round">
          <line x1={160} y1={372} x2={160} y2={548} />
          <line x1={240} y1={372} x2={240} y2={548} />
          <line x1={146} y1={470} x2={254} y2={470} stroke="#4A4953" strokeWidth={22} />
        </g>
      )}
      {bag && (
        <g>
          <line x1={140} y1={372} x2={262} y2={520} stroke={C.ink} strokeWidth={8} />
          <rect x={246} y={500} width={58} height={50} rx={10} fill="#5A3A2A" {...ink} />
        </g>
      )}
      {/* cabelo atrás */}
      {hair === 'puffs' && (
        <g fill={hairColor} {...ink}>
          <circle cx={78} cy={140} r={48} />
          <circle cx={322} cy={140} r={48} />
        </g>
      )}
      {hair === 'bun' && <circle cx={200} cy={70} r={46} fill={hairColor} {...ink} />}
      {/* cabeça */}
      <circle cx={200} cy={236} r={150} fill={skin} {...ink} />
      {shade && <path d="M258,98 A150,150 0 0 1 258,374 A170,170 0 0 0 258,98 Z" fill="rgba(25,15,45,0.25)" />}
      {shade && <path d="M210,94 A150,150 0 0 1 345,250 A150,150 0 0 1 200,386 A160,155 0 0 0 210,94 Z" fill="rgba(25,15,45,0.16)" />}
      {shade && <ellipse cx={128} cy={150} rx={44} ry={26} fill="rgba(255,255,255,0.22)" transform="rotate(-35 128 150)" />}
      {hair === 'short' && <path d="M58,210 Q70,92 200,86 Q330,92 342,210 Q300,150 200,150 Q100,150 58,210 Z" fill={hairColor} {...ink} />}
      {hair === 'puffs' && <path d="M60,205 Q72,96 200,88 Q328,96 340,205 Q290,140 200,142 Q110,140 60,205 Z" fill={hairColor} {...ink} />}
      {hair === 'bun' && <path d="M56,230 Q60,90 200,86 Q340,90 344,230 Q300,140 200,140 Q100,140 56,230 Z" fill={hairColor} {...ink} />}
      {/* rosto */}
      <ellipse cx={122} cy={312} rx={30} ry={19} fill={C.cheek} opacity={0.85} />
      <ellipse cx={278} cy={312} rx={30} ry={19} fill={C.cheek} opacity={0.85} />
      {eye(150)}
      {wink ? <path d="M220,252 Q250,266 280,252" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" /> : eye(250)}
      {shades && (
        <g>
          <path d="M96,226 L194,226 Q196,286 148,288 Q100,286 96,226 Z" fill="#1E1B28" stroke={C.ink} strokeWidth={8} />
          <path d="M206,226 L304,226 Q300,286 252,288 Q204,286 206,226 Z" fill="#1E1B28" stroke={C.ink} strokeWidth={8} />
          <line x1={194} y1={236} x2={206} y2={236} stroke={C.ink} strokeWidth={10} />
          <path d="M110,236 L150,236 L120,270 Z" fill="rgba(140,220,255,0.55)" />
          <path d="M220,236 L260,236 L230,270 Z" fill="rgba(140,220,255,0.55)" />
        </g>
      )}
      <Brows expr={expr} />
      <path d="M204,280 Q216,296 202,306" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      {mouthOpen ? <ellipse cx={200} cy={338} rx={30} ry={24} fill="#7A2230" stroke={C.ink} strokeWidth={8} /> : <Mouth expr={expr} />}
      {glasses === 'eyes' && (
        <g fill="rgba(200,235,255,0.35)" stroke="#8A4FB5" strokeWidth={9}>
          <circle cx={150} cy={252} r={48} /><circle cx={250} cy={252} r={48} />
          <path d="M198,248 Q200,240 202,248" fill="none" />
        </g>
      )}
      {/* chapéus */}
      {hat === 'rafaCap' && (
        <g {...ink}>
          <path d="M300,150 Q372,108 392,128 Q396,152 330,196 Z" fill={hatColor} />
          <path d="M52,214 Q58,84 200,80 Q342,84 348,214 Q270,178 200,180 Q130,178 52,214 Z" fill={hatColor} />
          <path d="M150,182 Q200,168 250,182" fill="none" stroke="#A8232B" strokeWidth={10} />
        </g>
      )}
      {hat === 'cap' && (
        <g {...ink}>
          <path d="M54,200 Q60,86 200,82 Q340,86 346,200 Q270,168 200,170 Q130,168 54,200 Z" fill={hatColor} />
          <path d="M40,200 Q130,150 220,176 Q130,214 40,214 Z" fill={hatColor} />
        </g>
      )}
      {hat === 'flat' && (
        <g {...ink}>
          <path d="M56,204 Q60,84 200,80 Q340,84 344,204 Q270,170 200,172 Q130,170 56,204 Z" fill={hatColor} />
          <path d="M20,196 L250,182 L246,214 L16,222 Z" fill={hatColor} />
          <rect x={170} y={110} width={60} height={34} rx={6} fill="#F5C431" stroke={C.ink} strokeWidth={5} />
        </g>
      )}
      {hat === 'curlers' && (
        <g {...ink}>
          {[[90, 120], [150, 90], [210, 80], [270, 92], [320, 124]].map(([x, y], i) => <rect key={i} x={x - 26} y={y - 20} width={52} height={40} rx={18} fill={['#F28DB2', '#8FD6C8', '#F5C431'][i % 3]} />)}
        </g>
      )}
      {hat === 'straw' && (
        <g {...ink}>
          <ellipse cx={200} cy={150} rx={196} ry={44} fill="#E3C27A" />
          <path d="M92,150 Q100,40 200,36 Q300,40 308,150 Z" fill="#E9CD8C" />
          <path d="M96,128 Q200,108 304,128" fill="none" stroke="#C0392B" strokeWidth={16} />
        </g>
      )}
      {hat === 'scarf' && (
        <g {...ink}>
          <path d="M50,214 Q52,78 200,74 Q348,78 350,214 Q280,170 200,172 Q120,170 50,214 Z" fill={hatColor} />
          <path d="M330,130 Q392,110 396,150 Q370,160 340,170 Z" fill={hatColor} />
          <path d="M336,150 Q380,190 366,214 Q340,196 328,172 Z" fill={hatColor} />
        </g>
      )}
      {glasses === 'head' && (
        <g fill="rgba(200,235,255,0.5)" stroke="#8A4FB5" strokeWidth={9} transform="rotate(-6 200 120)">
          <ellipse cx={150} cy={122} rx={46} ry={34} /><ellipse cx={250} cy={122} rx={46} ry={34} />
          <path d="M196,120 Q200,110 204,120" fill="none" />
        </g>
      )}
      {holdPhone && (
        <g>
          <rect x={318} y={196} width={64} height={108} rx={12} fill="#2B2A33" {...ink} />
          <rect x={328} y={210} width={44} height={78} rx={5} fill="#7CE0B8" />
          <circle cx={340} cy={300} r={26} fill={skin} {...ink} />
        </g>
      )}
    </svg>
  );
};

// ---------- elenco ----------
export const Rafa: React.FC<Partial<PersonProps>> = (p) => (
  <Person hat="rafaCap" shirt={C.teal} backpack suspenders bottomColor="#3E5BA0" {...p} />
);
export const Mae: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin={C.skinMae} hat="scarf" hatColor={C.purple} shirt="#E8907A" bottom="skirt" bottomColor="#34304A" bag {...p} />
);
export const Kaua: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#6E3F22" hair="short" shirt="#3FA86A" bottomColor="#5A5A6E" {...p} />
);
export const Biel: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#A86A44" hat="cap" hatColor="#F5C431" shirt="#E9ECEF" bottomColor="#2F4F7F" {...p} />
);
export const Duda: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#7E4A2A" hair="puffs" shirt="#E86A9A" bottomColor="#3E5BA0" {...p} />
);

export const Bike: React.FC<{width?: number; style?: React.CSSProperties}> = ({width = 420, style}) => (
  <svg viewBox="40 140 530 380" width={width} height={(width * 380) / 530} style={{overflow: 'visible', ...style}}>
    <BikeFrame />
  </svg>
);

/** a senhora do geladinho (EP06): chapéu de palha, cabelo branco curto, avental verde-água */
export const SenhoraGeladinho: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#7A4A2C" hair="short" hairColor="#E8E6E0" hat="straw" shirt="#F0A04B" bottom="skirt" bottomColor="#5B4A8A" apron="#8FD6C8" {...p} />
);

/** Cleiton (dono do Jetão): boné aba reta preto, óculos espelhado, corrente, camiseta de time */
export const Cleiton: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#8A5634" hat="flat" hatColor="#1E1B28" shirt="#E9E6E0" bottomColor="#2C3E66" shades chain {...p} />
);
/** vizinha de bobes */
export const Vizinha: React.FC<Partial<PersonProps>> = (p) => (
  <Person skin="#C98A5E" hair="short" hairColor="#5A3A2A" hat="curlers" shirt="#B784D9" bottom="skirt" bottomColor="#E86A9A" {...p} />
);
