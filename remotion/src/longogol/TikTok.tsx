// Partes do longo do Gol pro TikTok (9:16): vídeo 16:9 inteiro no meio, título em cima, legenda embaixo e chamada pra próxima parte.
// Usa public/longogol/gol-final.mp4 (cópia de out/longo-gol/gol-final.mp4) e legendas.json (tools/legenda_gol.mjs).
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {Simbolo} from '../marca/Logo';
import {RESPIRO} from './Topico';
import L from './legendas.json';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', I = L.ini, FPS = 30;
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)});
/** de/ate em segundos do vídeo final; card = quando entra a chamada. A chamada usa o som do tópico seguinte. */
const PARTES = [
  {de: 0, card: I.topico2 + RESPIRO[1], ate: I.bloco4, l1: 'MOTOR DE', l2: 'FUSCA?', prox: 'O motor errado'},
  {de: I.bloco4, card: I.topico3 + RESPIRO[2], ate: I.bloco6, l1: 'O GOL QUE ERA', l2: 'BATEDEIRA', prox: 'A água muda tudo'},
  {de: I.bloco6, card: I.topico4 + RESPIRO[3], ate: I.bloco8, l1: 'A ÁGUA QUE', l2: 'SALVOU O GOL', prox: 'A rua adota o Gol'},
  {de: I.bloco8, card: I.topico5 + RESPIRO[4], ate: I.p9b, l1: 'DE 42 PRA', l2: '1.000 CAVALOS', prox: 'O triste fim do Gol'},
  {de: I.p9b, card: I.bloco10 + 23.7, ate: I.bloco10 + 29.5, l1: 'O TRISTE FIM', l2: 'DO GOL', prox: ''},
];
export const parteDur = (i: number) => Math.round((PARTES[i].ate - PARTES[i].de) * FPS);
const Y = 640, H = 608; // janela do vídeo
export const ParteTikTok: React.FC<{i: number}> = ({i}) => {
  useSF(); const p = PARTES[i], f = useCurrentFrame(), {durationInFrames: n} = useVideoConfig(), t = p.de + f / FPS, src = staticFile('longogol/gol-final.mp4'), ini = Math.round(p.de * FPS);
  const card = io(t, p.card, p.card + 0.35), ult = i === 4, sai = ult ? io(f / FPS, n / FPS - 0.7, n / FPS - 0.05, 1, 0) : 1, b = L.blocos.filter((x) => x.a >= p.de - 0.1 && x.b <= p.ate), k = b.findIndex((x, j) => t >= x.a - 0.04 && t < Math.min(x.b + 0.25, b[j + 1] ? b[j + 1].a - 0.04 : 1e9));
  const tam = Math.min(168, 1500 / (p.l2.length * 0.66 + 0.4) * 0.66), vid: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <AbsoluteFill style={{background: '#07080B', fontFamily: SF, color: '#fff'}}>
      <AbsoluteFill style={{opacity: 0.3 * (1 - card)}}><div style={{position: 'absolute', left: -60, top: -60, width: 150, height: 255, transform: 'scale(8)', transformOrigin: '0 0', filter: 'blur(5px)'}}><OffthreadVideo muted src={src} startFrom={ini} style={vid} /></div></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(7,8,11,.55), rgba(7,8,11,.15) 40%, rgba(7,8,11,.15) 60%, rgba(7,8,11,.7))'}} />
      <div style={{position: 'absolute', left: 0, top: Y, width: 1080, height: H, overflow: 'hidden', background: '#000'}}>
        <OffthreadVideo muted src={src} startFrom={ini} style={vid} />
      </div>
      <Audio src={src} startFrom={ini} volume={(q) => ult ? interpolate(q, [n - 60, n - 3], [1, 0], lim) : 1} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 1920 - Y + 44, textAlign: 'center', opacity: sai}}>
        <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 8, marginRight: -8, color: '#c3cad5', marginBottom: 20}}>PARTE {i + 1} DE 5</div>
        {[[p.l1, tam * 0.66, '#fff'], [p.l2, tam, LAR]].map(([x, z, c]) => <div key={x} style={{fontWeight: 700, fontSize: z, lineHeight: 1, letterSpacing: -Number(z) * 0.03, color: String(c), WebkitTextStroke: `${Number(z) * 0.03}px ${c}`, textShadow: '0 8px 26px rgba(0,0,0,.7)', whiteSpace: 'nowrap'}}>{x}</div>)}
      </div>
      {k >= 0 && <div style={{position: 'absolute', top: Y + H + 60, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t, [b[k].a - 0.04, b[k].a + 0.06], [0.2, 1], lim) * (ult ? 1 : 1 - card)}}>
        <div style={{fontWeight: 700, fontSize: 60, lineHeight: 1.15, background: 'rgba(0,0,0,.6)', borderRadius: 20, padding: '14px 32px 18px', whiteSpace: 'nowrap'}}>{b[k].t}</div>
      </div>}
      {card > 0 && <div style={{position: 'absolute', left: 0, top: Y, width: 1080, height: H, background: '#07080B', opacity: card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: sai}}>
        {ult ? <><Simbolo size={210} /><div style={{fontWeight: 700, fontSize: 84, letterSpacing: -2, marginTop: 34}}>Segue o 8 Mil Giros</div><div style={{fontWeight: 500, fontSize: 42, color: CINZA, marginTop: 16}}>Qual foi o Gol da sua família?</div></>
          : <><div style={{fontWeight: 500, fontSize: 40, color: '#c3cad5'}}>Segue pra ver a</div><div style={{fontWeight: 700, fontSize: 190, lineHeight: 1.05, letterSpacing: -6, color: LAR}}>PARTE {i + 2}</div><div style={{width: 120 * io(t, p.card + 0.2, p.card + 0.8), height: 4, background: '#fff', margin: '20px 0 28px'}} /><div style={{fontWeight: 700, fontSize: 62, letterSpacing: -1.5}}>{p.prox}</div></>}
      </div></div>}
    </AbsoluteFill>
  );
};
