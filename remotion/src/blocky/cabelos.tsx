import React from 'react';
import {B} from './cidade';

/**
 * Cabelos de blocos para o boneco R6 (referencial do boneco).
 * Cabeça: x ±0.33, y 2.14–2.80, z ±0.33 (frente = +z). Sobrancelhas ~y 2.58: franja fica acima de 2.68.
 */
export type HairStyle = 'curto' | 'topete' | 'blackpower' | 'coque' | 'longo' | 'careca' | 'bone' | 'moicano' | 'cachos';
type V3 = [number, number, number];

const Mecha: React.FC<{p: V3; s: V3; c: string; r?: V3}> = ({p, s, c, r = [0, 0, 0]}) => <B p={p} s={s} c={c} r={r} round={Math.min(...s) * 0.45} rough={0.75} />;

/** casca básica: topo arredondado + nuca + laterais (abraça a cabeça) */
const Casca: React.FC<{c: string; top?: number; back?: number}> = ({c, top = 0.2, back = 0.5}) => (
  <>
    <Mecha p={[0, 2.8 + top / 2 - 0.08, -0.02]} s={[0.73, top, 0.72]} c={c} />
    <Mecha p={[0, 2.8 - back / 2 + 0.02, -0.31]} s={[0.73, back, 0.14]} c={c} />
    {[-1, 1].map((x) => <Mecha key={x} p={[x * 0.345, 2.64, -0.06]} s={[0.1, 0.34, 0.56]} c={c} />)}
  </>
);
/** franja em mechas (3 pontas desencontradas) */
const Franja: React.FC<{c: string; y?: number; swept?: number}> = ({c, y = 2.76, swept = 0.25}) => (
  <>
    <Mecha p={[-0.21, y + 0.02, 0.3]} s={[0.28, 0.16, 0.14]} r={[0, 0, swept]} c={c} />
    <Mecha p={[0.02, y - 0.01, 0.31]} s={[0.28, 0.17, 0.14]} r={[0, 0, swept * 0.8]} c={c} />
    <Mecha p={[0.23, y + 0.03, 0.3]} s={[0.24, 0.14, 0.14]} r={[0, 0, swept * 0.6]} c={c} />
  </>
);

export const Hair: React.FC<{style: HairStyle; c: string; c2?: string}> = ({style, c, c2 = '#2B9FE6'}) => {
  switch (style) {
    case 'curto':
      return <><Casca c={c} /><Franja c={c} /><Mecha p={[0.12, 2.94, 0.05]} s={[0.3, 0.12, 0.3]} r={[0, 0.4, 0]} c={c} /></>;
    case 'topete':
      return <><Casca c={c} top={0.18} /><Mecha p={[0.02, 2.98, 0.16]} s={[0.6, 0.24, 0.36]} r={[-0.35, 0, 0.08]} c={c} /><Mecha p={[0.06, 3.05, 0.0]} s={[0.5, 0.18, 0.3]} r={[-0.15, 0, 0]} c={c} /></>;
    case 'blackpower':
      return <><Mecha p={[0, 2.88, -0.1]} s={[0.98, 0.72, 0.86]} c={c} /><Mecha p={[0, 2.74, 0.26]} s={[0.74, 0.12, 0.12]} c={c} /></>;
    case 'cachos':
      return <>
        <Casca c={c} top={0.24} back={0.7} />
        {[[-0.3, 2.95, 0.05], [0.28, 2.97, 0.0], [0, 3.02, -0.15], [-0.38, 2.6, -0.2], [0.38, 2.62, -0.2], [-0.25, 2.4, -0.33], [0.25, 2.42, -0.33]].map((q, i) => <Mecha key={i} p={q as V3} s={[0.3, 0.3, 0.3]} c={c} />)}
        <Franja c={c} swept={-0.2} />
      </>;
    case 'coque':
      return <>
        <Casca c={c} top={0.16} back={0.4} />
        <Mecha p={[0, 2.78, 0.28]} s={[0.7, 0.1, 0.14]} c={c} />
        <Mecha p={[0, 3.0, -0.18]} s={[0.4, 0.34, 0.4]} c={c} />
        <Mecha p={[0, 2.86, -0.18]} s={[0.26, 0.08, 0.26]} c={c2} />
      </>;
    case 'longo':
      return <>
        <Casca c={c} back={0.9} />
        {[-1, 1].map((x) => <Mecha key={x} p={[x * 0.36, 2.35, -0.12]} s={[0.12, 0.85, 0.42]} c={c} />)}
        <Mecha p={[0, 2.22, -0.35]} s={[0.74, 0.5, 0.14]} c={c} />
        <Franja c={c} swept={0.35} />
      </>;
    case 'careca':
      return <>
        <Mecha p={[0, 2.55, -0.32]} s={[0.72, 0.22, 0.12]} c={c} />
        {[-1, 1].map((x) => <Mecha key={x} p={[x * 0.345, 2.58, -0.05]} s={[0.09, 0.2, 0.5]} c={c} />)}
      </>;
    case 'moicano':
      return <>
        {[-1, 1].map((x) => <Mecha key={x} p={[x * 0.3, 2.72, -0.05]} s={[0.07, 0.16, 0.5]} c={c} />)}
        {[0.2, 0.0, -0.2].map((z, i) => <Mecha key={z} p={[0, 2.93 + (i === 1 ? 0.05 : 0), z]} s={[0.18, 0.34, 0.24]} r={[-0.3, 0, 0]} c={c2} />)}
      </>;
    case 'bone':
      // boné com aba pra frente (levemente pra cima), cabelo saindo dos lados e na nuca
      return <>
        {[-1, 1].map((x) => <Mecha key={x} p={[x * 0.34, 2.62, -0.1]} s={[0.06, 0.13, 0.3]} c={c} />)}
        <Mecha p={[0, 2.55, -0.32]} s={[0.66, 0.2, 0.1]} c={c} />
        <B p={[0, 2.84, -0.02]} s={[0.74, 0.28, 0.74]} c={c2} round={0.12} rough={0.6} />
        <B p={[0, 2.72, 0.5]} s={[0.62, 0.05, 0.38]} r={[-0.14, 0, 0]} c={c2} round={0.025} />
        <B p={[0, 2.99, -0.02]} s={[0.1, 0.05, 0.1]} c="#FFFFFF" round={0.02} />
        <B p={[0, 2.84, 0.36]} s={[0.3, 0.16, 0.02]} c="#FFFFFF" round={0.01} />
      </>;
  }
};
