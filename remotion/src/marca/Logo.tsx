import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SF, useSF} from '../rx7/Cover';

// Propostas de logo: "Redline Garage" e "8 Mil Giros" (nome ainda em teste).

export type Marca = 'redline' | '8mil';
const NOMES: Record<Marca, [string, string]> = {redline: ['Redline', 'Garage'], '8mil': ['8 Mil', 'Giros']};
// Símbolo: conta-giros de linha fina com o ponteiro entrando na faixa vermelha.

const LARANJA = '#FF5A36';
const FUNDO = '#07080B';

const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const arco = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
};

/** símbolo em caixa 100x100; `cor` = cor das linhas comuns */
export const Simbolo: React.FC<{size: number; cor?: string; mono?: boolean}> = ({size, cor = '#FFFFFF', mono}) => {
  const c = 50, r = 40;
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25; // 270° de varredura, aberto embaixo
  const aRed = a0 + (a1 - a0) * 0.78; // começo da faixa vermelha
  const aAg = a0 + (a1 - a0) * 0.86; // ponteiro já dentro da faixa
  const red = mono ? cor : LARANJA;
  const marcas = Array.from({length: 10}, (_, i) => a0 + ((a1 - a0) * i) / 9);
  const [nx, ny] = pt(c, c, r - 6, aAg), [tx, ty] = pt(c, c, 7, aAg + Math.PI);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" strokeLinecap="round">
      <path d={arco(c, c, r, a0, aRed - 0.05)} stroke={cor} strokeWidth={2.2} />
      <path d={arco(c, c, r, aRed, a1)} stroke={red} strokeWidth={5.5} />
      {marcas.map((a, i) => {
        const [x0, y0] = pt(c, c, r - 4.5, a), [x1, y1] = pt(c, c, r - (i % 3 === 0 ? 11 : 8), a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={a >= aRed ? red : cor} strokeWidth={i % 3 === 0 ? 2.2 : 1.4} />;
      })}
      <line x1={tx} y1={ty} x2={nx} y2={ny} stroke={red} strokeWidth={3} />
      <circle cx={c} cy={c} r={4.2} fill={FUNDO} stroke={cor} strokeWidth={2.2} />
    </svg>
  );
};

/** foto de perfil: só o símbolo em laranja no preto */
export const LogoPerfil: React.FC = () => {
  useSF();
  return (
    <AbsoluteFill style={{background: FUNDO, alignItems: 'center', justifyContent: 'center'}}>
      <Simbolo size={720} cor={LARANJA} mono />
    </AbsoluteFill>
  );
};

/** versão com símbolo branco e faixa laranja (perfil alternativo) */
export const LogoPerfilBranco: React.FC = () => (
  <AbsoluteFill style={{background: FUNDO, alignItems: 'center', justifyContent: 'center'}}>
    <Simbolo size={720} />
  </AbsoluteFill>
);

const Nome: React.FC<{tam: number; n: Marca}> = ({tam, n}) => (
  <div style={{fontFamily: SF, lineHeight: 0.92, color: '#fff'}}>
    <div style={{fontWeight: 700, fontSize: tam, letterSpacing: -tam * 0.02}}>{NOMES[n][0]}</div>
    <div style={{fontWeight: 500, fontSize: tam * 0.36, letterSpacing: tam * 0.16, color: '#9AA3B2', marginTop: tam * 0.08, marginLeft: tam * 0.03}}>{NOMES[n][1].toUpperCase()}</div>
  </div>
);

/** logo horizontal: símbolo + nome */
export const LogoHorizontal: React.FC<{n: Marca}> = ({n}) => {
  useSF();
  return (
    <AbsoluteFill style={{background: FUNDO, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 60}}>
      <Simbolo size={360} />
      <Nome tam={200} n={n} />
    </AbsoluteFill>
  );
};

/** banner do YouTube (2560x1440; a área segura do celular é o centro 1546x423) */
export const BannerYT: React.FC<{n: Marca}> = ({n}) => {
  useSF();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, #12151c 0%, ${FUNDO} 60%)`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 44}}>
        <Simbolo size={250} />
        <div>
          <Nome tam={140} n={n} />
          <div style={{fontFamily: SF, fontWeight: 500, fontSize: 38, color: '#C9D0DB', marginTop: 26}}>Como funciona cada carro, por dentro.</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** marca d'água pro canto do vídeo (fundo transparente) */
export const MarcaDagua: React.FC<{n: Marca}> = ({n}) => {
  useSF();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 18, opacity: 0.85}}>
      <Simbolo size={110} />
      <div style={{fontFamily: SF, fontWeight: 700, fontSize: 56, color: '#fff'}}>{NOMES[n][0]} <span style={{fontWeight: 500, color: '#9AA3B2'}}>{NOMES[n][1]}</span></div>
    </AbsoluteFill>
  );
};

/** marca d'água quadrada pro YouTube (só o símbolo, fundo transparente) */
export const MarcaDaguaQuadrada: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <Simbolo size={560} />
  </AbsoluteFill>
);
