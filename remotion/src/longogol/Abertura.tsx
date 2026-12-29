// Abertura do vídeo longo com a voz (bloco 1). Tempos medidos pelas pausas de voz-01-03.mp3 (1,05×).
// COMERCIAL e PAGINA: preencher quando o dono mandar os arquivos; enquanto isso aparece uma janela marcada como espaço reservado.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {Foto, Mesa, Numero} from './Motion';
import {fade, Janela, Pagina, Trecho} from './Reportagem';

const COMERCIAL: {src: string; de: number; prop: number} | null = null as any, PAGINA: string | null = null as any;
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', FT = 'longogol/fotos/';
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)});
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const centro: React.CSSProperties = {alignItems: 'center', justifyContent: 'center', fontFamily: SF};
const Reservado: React.FC<{texto: string}> = ({texto}) => <AbsoluteFill style={{...centro, background: '#14171c', color: CINZA, fontWeight: 500, fontSize: 40}}>{texto}</AbsoluteFill>;

const Data: React.FC<{dur: number}> = ({dur}) => {const t = useT(); return <AbsoluteFill style={{...centro, opacity: fade(t, dur), color: '#fff', fontWeight: 700, fontSize: 96, letterSpacing: interpolate(t, [0, dur], [2, 8])}}>Maio de 1980</AbsoluteFill>;};
/** foto do Gol em tela cheia que vira a do Fusca em "ainda é um Fusca" */
const Capo: React.FC<{dur: number; troca: number}> = ({dur, troca}) => {
  const t = useT(), k = io(t, troca - 0.15, troca + 0.35), tela: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(t, dur)}}>
      <Img src={staticFile(FT + 'gol-antigo-ok.jpg')} style={{...tela, transformOrigin: '72% 45%', transform: `scale(${1.05 + io(t, 0, troca + 0.4) * 0.35})`, filter: 'brightness(.8)'}} />
      <Img src={staticFile(FT + 'fusca-ok.jpg')} style={{...tela, opacity: k, transform: `scale(${1.12 - 0.02 * t})`, filter: 'brightness(.85)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 70%, rgba(0,0,0,.6))'}} />
      <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>{k < 0.5 ? 'Foto: 2(L.L.K.)2, Wikimedia Commons' : 'Foto: M H Mathias (CC BY 2.0), Wikimedia Commons'}</div>
    </AbsoluteFill>
  );
};
/** 1987 a 2013 (27 anos contando os dois; em 2014 o Palio passou): a barra enche e o contador de anos acompanha */
const Reinado: React.FC<{dur: number; de: number}> = ({dur, de}) => {
  const t = useT(), k = io(t, de, de + 1.7), W = 1360, o = io(t, 0.9, 1.4);
  return (
    <AbsoluteFill style={{...centro, background: '#050608', opacity: fade(t, dur), color: '#fff'}}>
      <div style={{fontWeight: 500, fontSize: 38, letterSpacing: 6, color: CINZA, opacity: o}}>O MAIS VENDIDO DO BRASIL</div>
      <div style={{fontWeight: 700, fontSize: 260, lineHeight: 1.15, letterSpacing: -8, fontVariantNumeric: 'tabular-nums'}}>{Math.round(1987 + 26 * k)}</div>
      <div style={{width: W, height: 6, background: '#2a2f37', marginTop: 30, opacity: o}}><div style={{width: `${1.2 + 98.8 * k}%`, height: 6, background: LAR}} /></div>
      <div style={{width: W, display: 'flex', justifyContent: 'space-between', marginTop: 22, fontWeight: 700, fontSize: 40, opacity: o}}><span>1987</span><span style={{color: LAR, opacity: io(t, de + 1.3, de + 1.7)}}>27 anos</span><span style={{opacity: 0.3 + 0.7 * k}}>2013</span></div>
    </AbsoluteFill>
  );
};
const Titulo: React.FC<{dur: number}> = ({dur}) => {
  const t = useT(), k = io(t, 1.5, 2.2);
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(t, dur)}}>
      <Img src={staticFile(FT + 'gol-antigo-ok.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.32, transform: `scale(${1.18 - 0.015 * t})`}} />
      <AbsoluteFill style={{...centro, color: '#fff', fontWeight: 700, fontSize: 168, letterSpacing: -5}}><div style={{opacity: io(t, 0.3, 0.9)}}>O Gol nasceu <span style={{color: LAR, opacity: k}}>errado</span></div></AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ABERTURA_DUR = 35;
export const Abertura: React.FC = () => {
  useSF(); const {fps} = useVideoConfig();
  const cena = (de: number, ate: number, f: (dur: number) => React.ReactNode) => <Sequence from={Math.round(de * fps)} durationInFrames={Math.round((ate - de) * fps)}>{f(ate - de)}</Sequence>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('longogol/voz/voz-01-03.mp3')} volume={(f) => interpolate(f / fps, [33.5, 33.7], [1, 0], lim)} />
      {cena(0, 2.2, (d) => <Data dur={d} />)}
      {cena(2.2, 5.85, (d) => <Janela dur={d} prop={COMERCIAL?.prop ?? 4 / 3} fonte="Comercial Volkswagen, 1980 · AutoBR">{COMERCIAL ? <Trecho src={staticFile(COMERCIAL.src)} de={COMERCIAL.de} dur={d} volume={0.12} /> : <Reservado texto="[comercial do Gol entra aqui]" />}</Janela>)}
      {cena(5.85, 9.45, (d) => <Mesa dur={d} credito="Foto: 2(L.L.K.)2, Wikimedia Commons"><Foto src={FT + 'gol-antigo-ok.jpg'} em={0.05} x={407} y={100} giro={-2} nome="Volkswagen Gol" k0={1.18} nota="tem um problema" notaEm={2.5} cor={LAR} /></Mesa>)}
      {cena(9.45, 13.75, (d) => <Janela dur={d} fonte="Quatro Rodas, maio de 1980"><Pagina paradas={[[1.2, 0], [3, 700]]}>{PAGINA ? <Img src={staticFile(PAGINA)} style={{width: '100%'}} /> : <div style={{height: 1500, background: '#e4dfd2', padding: 90, fontFamily: SF, fontWeight: 500, fontSize: 40, color: '#5d584d'}}>[página do teste entra aqui]{Array.from({length: 26}, (_, i) => <div key={i} style={{height: 14, marginTop: 32, width: `${i % 5 === 4 ? 55 : 96}%`, background: '#c9c4b8'}} />)}</div>}</Pagina></Janela>)}
      {cena(13.75, 18.75, (d) => <Numero dur={d} ate={30.3} casas={1} conta={4} rotulo="SEGUNDOS DE 0 A 100 KM/H" fonte="Quatro Rodas, maio de 1980" fundo={FT + 'gol-antigo-ok.jpg'} />)}
      {cena(18.75, 23.3, (d) => <Capo dur={d} troca={21.8 - 18.75} />)}
      {cena(23.3, 30.6, (d) => <Reinado dur={d} de={28.25 - 23.3} />)}
      {cena(30.6, ABERTURA_DUR, (d) => <Titulo dur={d} />)}
    </AbsoluteFill>
  );
};
