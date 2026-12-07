import '@fontsource/lilita-one/400.css';
import '@fontsource/permanent-marker/400.css';
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {pop} from './anim';
import {FPS} from '../theme';

/** Identidade visual do nicho "Nessa cidade" — diferente do canal do Rafa. */
export const F2 = 'Lilita One, sans-serif';
export const MARKER = 'Permanent Marker, cursive';
export const P2 = {ink: '#17131F', magenta: '#FF3D8B', cyan: '#2EE6E6', yellow: '#FFD23F', lime: '#B6FF3B', white: '#FFFFFF'};

/** contorno branco de adesivo + sombra dura (figurinha recortada) */
export const stickerFx = (w = 5) =>
  `drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(9px 11px 0 rgba(23,19,31,0.45))`;

export const Sticker: React.FC<{x: number; y: number; children: React.ReactNode; s?: number; r?: number; w?: number}> = ({x, y, children, s = 1, r = 0, w = 5}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: 'center bottom', filter: stickerFx(w)}}>{children}</div>
);

/** granulado leve + retícula sutil por cima de tudo */
export const Grain: React.FC<{halftone?: number; grain?: number}> = ({halftone = 0.07, grain = 0.09}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `radial-gradient(rgba(23,19,31,${halftone}) 2.2px, transparent 2.6px)`, backgroundSize: '14px 14px'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: grain, mixBlendMode: 'overlay'}}>
        <filter id="g2"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 7} /></filter>
        <rect width={1080} height={1920} filter="url(#g2)" />
      </svg>
    </AbsoluteFill>
  );
};

/** fundo de impacto: listras diagonais em movimento + retícula em degradê */
export const PopBG: React.FC<{a?: string; b?: string; dots?: string}> = ({a = '#FF3D8B', b = '#E52A78', dots = 'rgba(255,255,255,0.22)'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: a, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(-35deg, ${b} 0 60px, transparent 60px 120px)`, backgroundPosition: `${f * 3}px 0`}} />
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${dots} 5px, transparent 6px)`, backgroundSize: '30px 30px', maskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 70%)'}} />
    </AbsoluteFill>
  );
};

export type CapWord2 = {t: string; color?: string};
/** legenda: Lilita One branca, contorno preto, sombra sólida colorida deslocada, leve inclinação, entra palavra a palavra */
export const Caption2: React.FC<{words: CapWord2[]; startFrame: number; y?: number; size?: number; shadow?: string; tilt?: number}> = ({words, startFrame, y = 1560, size = 92, shadow = P2.magenta, tilt = -2}) => {
  const f = useCurrentFrame();
  const sIn = interpolate(f - startFrame, [0, 3, 6], [0.7, 1.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: y, left: 50, right: 50, textAlign: 'center', fontFamily: F2, fontSize: size, lineHeight: 1.08, transform: `rotate(${tilt}deg) scale(${sIn})`}}>
      {words.map((w, i) => (
        <span key={i} style={{display: 'inline-block', margin: '0 10px', color: w.color ?? '#fff', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `7px 8px 0 ${shadow}`, transform: `translateY(${(1 - Math.min(1, (f - startFrame - i * 2) / 4)) * 20}px)`, opacity: f - startFrame >= i * 2 ? 1 : 0}}>{w.t}</span>
      ))}
    </div>
  );
};

/** etiqueta de nome no estilo novo (adesivo inclinado com fita) */
export const NameTag2: React.FC<{at: number; x: number; y: number; title?: string; name: string; bg?: string; r?: number; size?: number}> = ({at, x, y, title, name, bg = P2.yellow, r = -6, size = 86}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${pop(f, at, 9)})`, textAlign: 'center', filter: stickerFx(6)}}>
      {title && <div style={{fontFamily: MARKER, fontSize: 44, color: '#fff', WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill', marginBottom: 4}}>{title}</div>}
      <div style={{position: 'relative', background: bg, border: `7px solid ${P2.ink}`, borderRadius: 14, padding: '6px 34px', fontFamily: F2, fontSize: size, color: P2.ink, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
        <div style={{position: 'absolute', left: '50%', top: -22, width: 120, height: 36, marginLeft: -60, background: 'rgba(255,255,255,0.75)', transform: 'rotate(4deg)', border: '2px dashed rgba(0,0,0,0.15)'}} />
        {name}
      </div>
    </div>
  );
};

/** texto grande de impacto no estilo novo */
export const Big2: React.FC<{at: number; top: number; size: number; color?: string; shadow?: string; children: React.ReactNode; r?: number}> = ({at, top, size, color = '#fff', shadow = P2.magenta, children, r = -3}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: F2, fontSize: size, lineHeight: 1, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 18)}px ${Math.round(size / 15)}px 0 ${shadow}`, transform: `scale(${pop(f, at, 9)}) rotate(${r}deg)`}}>{children}</div>;
};

/** legendas por blocos de palavras alinhadas, no estilo novo */
export type Chunk2 = [number, number, string?, Record<number, string>?];
export const makeCaptions2 = (W: {w: string; start: number; end: number}[], CHUNKS: Chunk2[], capY: (s: number) => number, shadowFor?: (k: number) => string): React.FC => () => {
  const f = useCurrentFrame();
  const sec = (s: number) => Math.round(s * FPS);
  const t = (i: number) => sec(W[i].start);
  for (let k = CHUNKS.length - 1; k >= 0; k--) {
    const [a, b, txt, colors] = CHUNKS[k];
    const start = t(a);
    if (f < start) continue;
    const nextStart = k + 1 < CHUNKS.length ? t(CHUNKS[k + 1][0]) : Infinity;
    const end = Math.min(nextStart, sec(W[b].end + 0.35));
    if (f >= end) return null;
    const words = (txt ?? W.slice(a, b + 1).map((x) => x.w).join(' ')).toUpperCase().split(' ').map((w, i) => ({t: w, color: colors?.[i]}));
    return <Caption2 words={words} startFrame={start} y={capY(W[a].start)} shadow={shadowFor ? shadowFor(k) : k % 2 ? P2.cyan : P2.magenta} tilt={k % 2 ? 2 : -2} />;
  }
  return null;
};

/** chamada final (comenta aí: A ou B) no estilo novo */
export const Poll2: React.FC<{title: string; question: string; a: string; b: string; at: number; aAt: number; bAt: number; ctaAt: number; cta?: string}> = ({title, question, a, b, at, aAt, bAt, ctaAt, cta = 'COMENTA AÍ: A OU B? ↓'}) => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [at, at + 10], [0, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const card = (letter: string, text: string, color: string, t0: number, r: number) => {
    const s = pop(f, t0, 12);
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 26, background: '#fff', border: `7px solid ${P2.ink}`, borderRadius: 26, padding: '22px 34px', width: 860, boxSizing: 'border-box', transform: `translateX(${(1 - s) * 1100}px) rotate(${r}deg)`, filter: stickerFx(0) }}>
        <div style={{width: 112, height: 112, flex: 'none', borderRadius: 30, background: color, border: `7px solid ${P2.ink}`, color: '#fff', fontSize: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-6deg)'}}>{letter}</div>
        <div style={{fontSize: 66, lineHeight: 1.02, color: P2.ink, textAlign: 'center', flex: 1}}>{text}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{fontFamily: F2}}>
      <AbsoluteFill style={{background: `rgba(15,10,25,${dim})`}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300, gap: 40}}>
        <div style={{background: P2.magenta, color: '#fff', border: `7px solid ${P2.ink}`, borderRadius: 18, padding: '4px 44px', fontSize: 80, transform: `scale(${pop(f, at + 4, 12)}) rotate(-4deg)`, WebkitTextStroke: `6px ${P2.ink}`, paintOrder: 'stroke fill', filter: stickerFx(5)}}>{title}</div>
        <div style={{fontSize: 70, color: '#fff', WebkitTextStroke: `12px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `6px 7px 0 ${P2.cyan}`, opacity: interpolate(f, [at + 8, at + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{question}</div>
        <div style={{height: 10}} />
        {card('A', a, P2.magenta, aAt, -2)}
        {card('B', b, '#2B9FE6', bAt, 2)}
        <div style={{marginTop: 40, fontSize: 80, color: P2.yellow, WebkitTextStroke: `12px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `6px 7px 0 ${P2.magenta}`, transform: `scale(${pop(f, ctaAt, 10)}) translateY(${Math.sin(f / 5) * 8}px)`}}>{cta}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
