// Peças de motion do vídeo longo: número gigante, linha do tempo e fotos na mesa. Cena de teste: GOL-motion.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {fade} from './Reportagem';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2';
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)});
const out = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.out(Easing.cubic)});
const useT = () => useCurrentFrame() / useVideoConfig().fps;

/** número contando, sobre imagem escurecida com zoom lento */
export const Numero: React.FC<{dur: number; ate: number; casas?: number; conta?: number; rotulo: string; fonte?: string; fundo?: string}> = ({dur, ate, casas = 0, conta = 2.4, rotulo, fonte, fundo}) => {
  const t = useT(), k = io(t, 0.4, 0.4 + conta), n = (ate * k).toFixed(casas).replace('.', ',');
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(t, dur), fontFamily: SF, alignItems: 'center', justifyContent: 'center'}}>
      {fundo && <Img src={staticFile(fundo)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3, transform: `scale(${1.02 + 0.012 * t})`}} />}
      <div style={{position: 'relative', fontWeight: 700, fontSize: 330, letterSpacing: -12, lineHeight: 1, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{n}</div>
      <div style={{position: 'relative', width: 760, height: 5, marginTop: 34, background: '#2a2f37'}}><div style={{width: `${k * 100}%`, height: 5, background: LAR}} /></div>
      <div style={{position: 'relative', marginTop: 34, fontWeight: 500, fontSize: 38, letterSpacing: 8, color: CINZA}}>{rotulo}</div>
      {fonte && <div style={{position: 'absolute', right: 80, bottom: 56, fontWeight: 500, fontSize: 22, color: '#c3cad5'}}>{fonte}</div>}
    </AbsoluteFill>
  );
};

type Marco = {ano: number; em: number; titulo: string; texto: string; baixo?: boolean; cor?: string};
type Faixa = {de: number; ate: number; texto: string; cor: string; y: number};
const PX = 185, X0 = 200, xAno = (a: number) => X0 + (a - 1980) * PX;
/** linha do tempo: a câmera acompanha o cursor de perto e abre no final */
export const LinhaDoTempo: React.FC<{dur: number; cursor: [number, number][]; abre: number; marcos: Marco[]; faixas: Faixa[]}> = ({dur, cursor, abre, marcos, faixas}) => {
  const t = useT(), {fps} = useVideoConfig();
  const ano = (s: number) => interpolate(s, cursor.map((c) => c[0]), cursor.map((c) => c[1]), {...lim, easing: Easing.inOut(Easing.cubic)});
  const zoom = (s: number) => io(s, abre, abre + 1.2, 1.9, 1), cx = (s: number) => {const k = io(s, abre, abre + 1.2); return (xAno(ano(s)) + 110) * (1 - k) + 1020 * k;};
  const z = zoom(t), b = Math.min(5, Math.abs(cx(t + 0.5 / fps) - cx(t - 0.5 / fps)) * z * 0.08), xc = xAno(ano(t)), g = 1 + 0.5 * io(t, abre, abre + 1.2); // g: textos crescem quando a câmera abre
  return (
    <AbsoluteFill style={{background: '#050608', opacity: fade(t, dur), fontFamily: SF, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="anda" x="-5%" y="0" width="110%" height="100%"><feGaussianBlur stdDeviation={`${b} 0`} /></filter></svg>
      <div style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 540px', transform: `translateX(${960 - cx(t) * z}px) scale(${z})`, filter: b > 0.3 ? 'url(#anda)' : undefined}}>
        {faixas.map((f) => <div key={f.texto} style={{position: 'absolute', left: xAno(f.de), top: f.y + 70 * (g - 1) * 2, height: 44, width: Math.max(0, xAno(Math.min(f.ate, ano(t) + (f.ate - 1988 > 0 ? io(t, abre, abre + 0.8) : 0))) - xAno(f.de)), background: f.cor, overflow: 'hidden', whiteSpace: 'nowrap'}}><span style={{position: 'absolute', left: 16, top: 22 - 13 * g, fontWeight: 700, fontSize: 21 * g, letterSpacing: 2, color: '#fff'}}>{f.texto}</span></div>)}
        <div style={{position: 'absolute', left: X0, top: 539, width: PX * 9, height: 2, background: '#2a2f37'}} /><div style={{position: 'absolute', left: X0, top: 538, width: xc - X0, height: 4, background: '#fff'}} />
        {Array.from({length: 10}, (_, i) => <div key={i} style={{position: 'absolute', left: xAno(1980 + i) - 1, top: 530, width: 2, height: 20, background: 1980 + i <= ano(t) + 0.02 ? '#fff' : '#3a404a'}} />)}
        {marcos.map((m) => {const o = out(t, m.em, m.em + 0.45), h = 96; return (
          <div key={m.ano} style={{position: 'absolute', left: xAno(m.ano), top: 540, opacity: o}}>
            <div style={{position: 'absolute', left: -1, top: m.baixo ? 0 : -h * o, width: 2, height: h * o, background: m.cor ?? '#7FB2FF'}} />
            <div style={{position: 'absolute', left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: m.cor ?? '#fff'}} />
            <div style={{position: 'absolute', left: 14, [m.baixo ? 'top' : 'bottom']: 30, width: 320, transformOrigin: m.baixo ? '0 0' : '0 100%', transform: `scale(${g}) translateY(${(1 - o) * (m.baixo ? 10 : -10)}px)`}}>
              <div style={{fontWeight: 700, fontSize: 40, lineHeight: 1, color: m.cor ?? '#fff'}}>{m.ano}</div>
              <div style={{fontWeight: 700, fontSize: 21, marginTop: 5, color: '#fff'}}>{m.titulo}</div><div style={{fontWeight: 500, fontSize: 17, marginTop: 2, color: CINZA}}>{m.texto}</div>
            </div>
          </div>);})}
        <div style={{position: 'absolute', left: xc - 10, top: 530, width: 20, height: 20, borderRadius: 10, background: LAR, opacity: 1 - io(t, abre, abre + 0.5)}} />
      </div>
    </AbsoluteFill>
  );
};

/** foto com borda branca que cai na mesa com um giro leve e assenta */
export const Foto: React.FC<{src: string; em: number; x: number; y: number; giro: number; nome: string; nota?: string; notaEm?: number; cor?: string; k0?: number}> = ({src, em, x, y, giro, nome, nota, notaEm = 0, cor = '#fff', k0 = 1}) => {
  const t = useT(), k = out(t, em, em + 0.55), n = out(t, notaEm, notaEm + 0.4);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 760, zoom: k0, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * -90}px) rotate(${giro + (1 - k) * giro * 2.5 + 0.12 * t}deg) scale(${1.18 - 0.18 * k})`, filter: `drop-shadow(0 ${14 + 40 * (1 - k)}px ${22 + 30 * (1 - k)}px rgba(0,0,0,.75))`}}>
      <div style={{background: '#f1efea', padding: '20px 20px 0'}}><div style={{width: 720, height: 480, overflow: 'hidden'}}><Img src={staticFile(src)} style={{display: 'block', width: 720, height: 480, objectFit: 'cover'}} /></div><div style={{height: 84, display: 'flex', alignItems: 'center', fontFamily: SF, fontWeight: 700, fontSize: 32, color: '#16181b'}}>{nome}</div></div>
      {nota && <div style={{marginTop: 26, textAlign: 'center', fontFamily: SF, fontWeight: 700, fontSize: 44, color: cor, opacity: n}}>{nota}</div>}
    </div>
  );
};
/** fotos reais na mesa, com o crédito dos autores pequeno embaixo */
export const Mesa: React.FC<{dur: number; credito: string; children: React.ReactNode}> = ({dur, credito, children}) => {const t = useT(); return (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #15181d, #050608 75%)', opacity: fade(t, dur)}}>
    <AbsoluteFill style={{transform: `scale(${1 + 0.008 * t})`}}>{children}</AbsoluteFill>
    <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: CINZA}}>{credito}</div>
  </AbsoluteFill>);};
const F = 'longogol/fotos/';
export const Irmaos: React.FC<{dur: number; notas?: number}> = ({dur, notas = 2.2}) => (
  <Mesa dur={dur} credito="Fotos: Volkswagen, divulgação · Py4nf (CC BY 4.0), Wikimedia Commons">
    <Foto src={F + 'vw-gol-frente.jpg'} em={0.05} x={150} y={165} giro={-3} nome="Gol" nota="motor a ar" notaEm={notas} cor={CINZA} />
    <Foto src={F + 'voyage-1982-ok.jpg'} em={0.6} x={1010} y={185} giro={2.5} nome="Voyage" nota="motor a água" notaEm={notas + 0.4} cor={LAR} />
  </Mesa>);
export const Fases: React.FC<{dur: number}> = ({dur}) => (
  <Mesa dur={dur} credito="Fotos: 2(L.L.K.)2 · RL GNZLZ e order_242 (CC BY-SA 2.0), Wikimedia Commons">
    <Foto src={F + 'gol-antigo-ok.jpg'} em={0.3} x={90} y={330} giro={-4} nome="Anos 80" k0={0.76} />
    <Foto src={F + 'gol-gl-1992-ok.jpg'} em={1.1} x={870} y={410} giro={1.5} nome="1992" k0={0.76} />
    <Foto src={F + 'gol-bolinha-ok.jpg'} em={1.9} x={1650} y={330} giro={3.5} nome="1998, o bolinha" k0={0.76} />
  </Mesa>);
export const TesteFotos: React.FC = () => {
  useSF(); return <AbsoluteFill style={{background: '#000'}}><Sequence durationInFrames={150}><Irmaos dur={5} /></Sequence><Sequence from={150} durationInFrames={150}><Fases dur={5} /></Sequence></AbsoluteFill>;
};

export const MOTION_DUR = 17.5;
export const TesteMotion: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={0} durationInFrames={s(4.5)}><Numero dur={4.5} ate={30.3} casas={1} rotulo="SEGUNDOS DE 0 A 100 KM/H" fonte="Quatro Rodas, maio de 1980" fundo="longogol/gol-raiox.png" /></Sequence>
      <Sequence from={s(4.5)} durationInFrames={s(4.8)}><Irmaos dur={4.8} /></Sequence>
      <Sequence from={s(9.3)} durationInFrames={s(8.2)}>
        <LinhaDoTempo dur={8.2} abre={5.1} cursor={[[0.8, 1980], [1.9, 1984], [2.5, 1984], [3, 1985], [3.5, 1985], [4.1, 1987], [4.5, 1987], [5, 1988]]}
          faixas={[{de: 1980, ate: 1986.95, texto: 'MOTOR A AR', cor: '#5b6472', y: 690}, {de: 1984, ate: 1989, texto: 'MOTOR A ÁGUA', cor: LAR, y: 744}]}
          marcos={[{ano: 1980, em: 0.4, titulo: 'Lançamento', texto: 'motor do Fusca'}, {ano: 1984, em: 1.8, titulo: 'Gol GT', texto: '1.8 a água'}, {ano: 1985, em: 2.9, titulo: 'Gol 1.6', texto: 'a água', baixo: true}, {ano: 1987, em: 4, titulo: 'Mais vendido', texto: 'do Brasil', cor: LAR}, {ano: 1988, em: 4.9, titulo: 'Gol GTI', texto: 'injeção eletrônica', baixo: true}]} />
      </Sequence>
    </AbsoluteFill>
  );
};
