// Short tirado do longo do Gol (só o AP) que leva pro vídeo completo. Trechos de public/longogol/gol-final.mp4.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {RESPIRO} from './Topico';
import L from './legendas.json';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', I = L.ini, FPS = 30, Y = 640, H = 608;
const io = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...lim, easing: Easing.inOut(Easing.cubic)});
const D5 = I.topico5 + RESPIRO[4] - 0.1;
/** [de, até] no vídeo final: "Esse motor evoluiu... AP" + partida, o bloco do turbo, e o som do tópico 5 por baixo da chamada */
const TR = [[I.bloco6 + 33.4, I.bloco7 - 0.9], [I.bloco8 + 0.2, I.p9a - 0.05], [D5, D5 + 3.3]].map(([a, b]) => [Math.round(a * FPS), Math.round(b * FPS)]);
const EM = TR.map((_, i) => TR.slice(0, i).reduce((s, [a, b]) => s + b - a, 0));
export const SHORT_AP_DUR = EM[2] + TR[2][1] - TR[2][0];
const BL = TR.slice(0, 2).flatMap(([a, b], i) => L.blocos.filter((x) => x.a * FPS >= a - 4 && x.b * FPS <= b + 6).map((x) => ({t: x.t, a: x.a + (EM[i] - a) / FPS, b: x.b + (EM[i] - a) / FPS})));
export const ShortAP: React.FC = () => {
  useSF(); const f = useCurrentFrame(), t = f / FPS, src = staticFile('longogol/gol-final.mp4'), c0 = EM[2] / FPS, card = io(t, c0 - 0.2, c0 + 0.15);
  const k = BL.findIndex((x, j) => t >= x.a - 0.04 && t < Math.min(x.b + 0.25, BL[j + 1] ? BL[j + 1].a - 0.04 : 1e9)), vid: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
  const trechos = TR.slice(0, 2).map(([a, b], i) => <Sequence key={i} from={EM[i]} durationInFrames={b - a + (i ? 6 : 0)}><OffthreadVideo muted src={src} startFrom={a} style={vid} /></Sequence>);
  return (
    <AbsoluteFill style={{background: '#07080B', fontFamily: SF, color: '#fff'}}>
      <AbsoluteFill style={{opacity: 0.3 * (1 - card)}}><div style={{position: 'absolute', left: -60, top: -60, width: 150, height: 255, transform: 'scale(8)', transformOrigin: '0 0', filter: 'blur(5px)'}}>{trechos}</div></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(7,8,11,.55), rgba(7,8,11,.15) 40%, rgba(7,8,11,.15) 60%, rgba(7,8,11,.7))'}} />
      <div style={{position: 'absolute', left: 0, top: Y, width: 1080, height: H, overflow: 'hidden', background: '#000'}}>{trechos}</div>
      {TR.map(([a, b], i) => <Sequence key={i} from={EM[i]} durationInFrames={b - a}><Audio src={src} startFrom={a} volume={(q) => interpolate(q, [0, 2, b - a - 3, b - a], [0, 1, 1, 0], lim)} /></Sequence>)}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 1920 - Y + 44, textAlign: 'center'}}>
        <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 8, marginRight: -8, color: '#c3cad5', marginBottom: 20}}>GOL · MOTOR AP</div>
        {([['DE 42 PRA', 92, '#fff'], ['1.000 CAVALOS', 122, LAR]] as [string, number, string][]).map(([x, z, c]) => <div key={x} style={{fontWeight: 700, fontSize: z, lineHeight: 1.02, letterSpacing: -z * 0.03, color: c, WebkitTextStroke: `${z * 0.03}px ${c}`, textShadow: '0 8px 26px rgba(0,0,0,.7)', whiteSpace: 'nowrap'}}>{x}</div>)}
      </div>
      {k >= 0 && <div style={{position: 'absolute', top: Y + H + 60, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t, [BL[k].a - 0.04, BL[k].a + 0.06], [0.2, 1], lim) * (1 - card)}}><div style={{fontWeight: 700, fontSize: 60, lineHeight: 1.15, background: 'rgba(0,0,0,.6)', borderRadius: 20, padding: '14px 32px 18px', whiteSpace: 'nowrap'}}>{BL[k].t}</div></div>}
      {card > 0 && <div style={{position: 'absolute', left: 0, top: Y, width: 1080, height: H, background: '#07080B', opacity: card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontWeight: 500, fontSize: 44, color: '#c3cad5'}}>O vídeo completo</div>
        <div style={{fontWeight: 700, fontSize: 142, lineHeight: 1.1, letterSpacing: -5, color: LAR}}>TÁ NO CANAL</div>
        <div style={{width: 120 * io(t, c0 + 0.1, c0 + 0.7), height: 4, background: '#fff', margin: '22px 0 28px'}} />
        <div style={{fontWeight: 700, fontSize: 54, letterSpacing: -1.5}}>Como o Gol nasceu errado</div>
      </div>}
    </AbsoluteFill>
  );
};
