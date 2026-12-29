// Blocos 1 a 3 do vídeo longo com a voz. Tempos medidos pelas pausas de voz-01-03.mp3 (1,05×).
// Vídeos de arquivo em public/longogol/arquivo (fora do Git). A página da Quatro Rodas ainda não chegou: no lugar vai a matéria do AutoPapo que cita o teste.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {Foto, Mesa, Numero} from './Motion';
import {fade, Janela, Materia, Trecho} from './Reportagem';

const ARQ = 'longogol/arquivo/', VW = 'Foto: Volkswagen, divulgação', COM80 = 'Comercial Volkswagen, 1980 · AutoBR';
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', FT = 'longogol/fotos/';
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)});
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const centro: React.CSSProperties = {alignItems: 'center', justifyContent: 'center', fontFamily: SF};
/** foto em tela cheia escurecida, com zoom lento e texto opcional por cima */
const Cheia: React.FC<{dur: number; src: string; credito?: string; luz?: number; foco?: string; children?: React.ReactNode}> = ({dur, src, credito, luz = 0.8, foco = '50% 50%', children}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(t, dur), fontFamily: SF, color: '#fff'}}>
      <Img src={staticFile(FT + src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: foco, transform: `scale(${1.03 + 0.014 * t})`, filter: `brightness(${luz})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 60%, rgba(0,0,0,.65))'}} />{children}
      {credito && <div style={{position: 'absolute', right: 80, bottom: 44, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>{credito}</div>}
    </AbsoluteFill>
  );
};
/** texto que entra em fade no segundo "em" */
const Entra: React.FC<{em: number; style?: React.CSSProperties; children: React.ReactNode}> = ({em, style, children}) => <div style={{...style, opacity: io(useT(), em, em + 0.4)}}>{children}</div>;
const RIVAIS: [string, string][] = [['1973', 'Chevrolet Chevette'], ['1976', 'Fiat 147'], ['1977', 'Ford Corcel II']];
const Rivais: React.FC<{dur: number}> = ({dur}) => (
  <AbsoluteFill style={{...centro, background: '#050608', color: '#fff', opacity: fade(useT(), dur)}}>
    <div>{RIVAIS.map(([a, n], i) => <Entra key={a} em={0.15 + i * 0.5} style={{display: 'flex', gap: 60, alignItems: 'baseline', margin: '26px 0'}}><span style={{fontWeight: 500, fontSize: 48, color: CINZA, width: 130}}>{a}</span><span style={{fontWeight: 700, fontSize: 92, letterSpacing: -2}}>{n}</span></Entra>)}</div>
  </AbsoluteFill>);
const Nome: React.FC<{dur: number; em: number}> = ({dur, em}) => (
  <AbsoluteFill style={{...centro, background: '#050608', color: '#fff', opacity: fade(useT(), dur)}}>
    <Entra em={0.2} style={{fontWeight: 500, fontSize: 38, letterSpacing: 6, color: CINZA}}>ENGENHARIA DA VOLKSWAGEN</Entra>
    <Entra em={em} style={{fontWeight: 700, fontSize: 170, letterSpacing: -5, marginTop: 14}}>Philipp Schmidt</Entra>
  </AbsoluteFill>);

const Data: React.FC<{dur: number}> = ({dur}) => {const t = useT(); return <AbsoluteFill style={{...centro, opacity: fade(t, dur), color: '#fff', fontWeight: 700, fontSize: 96, letterSpacing: interpolate(t, [0, dur], [2, 8])}}>Maio de 1980</AbsoluteFill>;};
/** foto do Gol em tela cheia que vira a do Fusca em "ainda é um Fusca" */
const Capo: React.FC<{dur: number; troca: number}> = ({dur, troca}) => {
  const t = useT(), k = io(t, troca - 0.15, troca + 0.35), tela: React.CSSProperties = {position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(t, dur)}}>
      <Img src={staticFile(FT + 'vw-gol-frente.jpg')} style={{...tela, objectPosition: '50% 78%', transformOrigin: '42% 78%', transform: `scale(${1.05 + io(t, 0, troca + 0.4) * 0.35})`, filter: 'brightness(.8)'}} />
      <Img src={staticFile(FT + 'fusca-ok.jpg')} style={{...tela, opacity: k, transform: `scale(${1.12 - 0.02 * t})`, filter: 'brightness(.85)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 70%, rgba(0,0,0,.6))'}} />
      <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>{k < 0.5 ? VW : 'Foto: M H Mathias (CC BY 2.0), Wikimedia Commons'}</div>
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
      <Img src={staticFile(FT + 'com-lado.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3, transform: `scale(${1.18 - 0.015 * t})`}} />
      <AbsoluteFill style={{...centro, color: '#fff', fontWeight: 700, fontSize: 168, letterSpacing: -5}}><div style={{opacity: io(t, 0.3, 0.9)}}>O Gol nasceu <span style={{color: LAR, opacity: k}}>errado</span></div></AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ABERTURA_DUR = 75.4;
export const Abertura: React.FC = () => {
  useSF(); const {fps} = useVideoConfig();
  const cena = (de: number, ate: number, f: (dur: number) => React.ReactNode) => <Sequence from={Math.round(de * fps)} durationInFrames={Math.round((ate - de) * fps)}>{f(ate - de)}</Sequence>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('longogol/voz/voz-01-03.mp3')} />
      {cena(0, 2.2, (d) => <Data dur={d} />)}
      {cena(2.2, 5.85, (d) => <Janela dur={d} prop={4 / 3} fonte={COM80}><Trecho src={staticFile(ARQ + '1-gol1980.mp4')} de={36} dur={d} volume={0.12} corte={1.09} /></Janela>)}
      {cena(5.85, 9.45, (d) => <Mesa dur={d} credito={VW}><Foto src={FT + 'vw-gol-frente.jpg'} em={0.05} x={407} y={100} giro={-2} nome="Volkswagen Gol" k0={1.18} nota="tem um problema" notaEm={2.5} cor={LAR} /></Mesa>)}
      {cena(9.45, 13.75, (d) => <Janela dur={d} fonte="AutoPapo, dezembro de 2024, sobre o teste da Quatro Rodas de maio de 1980"><Materia src="longogol/materias/autopapo-gol1300.jpg" quadros={[[0, 520, 850, 960], [0.75, 520, 860, 940], [2, 400, 5716, 760], [4.3, 400, 5716, 730]]}
        marcas={[{em: 2, r: [[585, 5659, 113, 27], [78, 5691, 144, 27]]}, {em: 2.4, r: [[445, 5691, 136, 27]]}, {em: 2.8, r: [[78, 5755, 497, 27]]}]} /></Janela>)}
      {cena(13.75, 18.75, (d) => <Numero dur={d} ate={30.3} casas={1} conta={4} rotulo="SEGUNDOS DE 0 A 100 KM/H" fonte="Quatro Rodas, maio de 1980" fundo={FT + 'com-painel.jpg'} />)}
      {cena(18.75, 23.3, (d) => <Capo dur={d} troca={21.8 - 18.75} />)}
      {cena(23.3, 30.6, (d) => <Reinado dur={d} de={28.25 - 23.3} />)}
      {cena(30.6, 33.9, (d) => <Titulo dur={d} />)}
      {cena(33.9, 38.7, (d) => <Janela dur={d} prop={4 / 3} fonte="Comercial Volkswagen, anos 70 · AutoBR"><Trecho src={staticFile(ARQ + '2-fusca.mp4')} de={7.4} dur={d} volume={0.12} /></Janela>)}
      {cena(38.7, 41.3, (d) => <Cheia dur={d} src="fusca-ok.jpg" luz={0.55} credito="Foto: M H Mathias (CC BY 2.0), Wikimedia Commons"><AbsoluteFill style={centro}><Entra em={1} style={{fontWeight: 700, fontSize: 130, letterSpacing: -4}}>Projeto dos anos 30</Entra></AbsoluteFill></Cheia>)}
      {cena(41.3, 43.95, (d) => <Rivais dur={d} />)}
      {cena(43.95, 49.6, (d) => <Cheia dur={d} src="vw-gol-traseira.jpg" luz={0.3} credito={VW}><AbsoluteFill style={centro}><Entra em={2.8} style={{fontWeight: 500, fontSize: 38, letterSpacing: 8, color: '#c3cad5'}}>CÓDIGO DO PROJETO</Entra><Entra em={4.4} style={{fontWeight: 700, fontSize: 380, lineHeight: 1.05, letterSpacing: -10, color: LAR}}>BX</Entra></AbsoluteFill></Cheia>)}
      {cena(49.6, 52.95, (d) => <Nome dur={d} em={2.25} />)}
      {cena(52.95, 56.8, (d) => <Janela dur={d} prop={4 / 3} fonte={COM80}><Trecho src={staticFile(ARQ + '1-gol1980.mp4')} de={29} dur={d} volume={0.12} corte={1.09} /></Janela>)}
      {cena(56.8, 60.55, (d) => <Cheia dur={d} src="vw-gol-frente.jpg" luz={0.85} foco="50% 78%" credito={VW} />)}
      {cena(60.55, 69.6, (d) => <Janela dur={d} prop={4 / 3} fonte="Comercial Volkswagen, 1974 · AutoBR"><Sequence durationInFrames={Math.round(4.85 * fps)}><Trecho src={staticFile(ARQ + '3-passat.mp4')} de={40.05} dur={99} volume={0} ritmo={0.78} corte={1.05} /></Sequence><Sequence from={Math.round(4.85 * fps)}><Trecho src={staticFile(ARQ + '3-passat.mp4')} de={2.3} dur={d - 4.85} volume={0.12} corte={1.05} /></Sequence></Janela>)}
      {cena(69.6, ABERTURA_DUR, (d) => <Mesa dur={d} credito="Comercial Volkswagen, 1974 · Foto: M H Mathias (CC BY 2.0), Wikimedia Commons"><Foto src={FT + 'com-passat.jpg'} em={0.05} x={150} y={165} giro={-3} nome="Passat, motor a água" nota="custava mais" notaEm={0.9} cor={CINZA} /><Foto src={FT + 'fusca-ok.jpg'} em={2.2} x={1010} y={185} giro={2.5} nome="Fusca, motor a ar" nota="foi pro Gol" notaEm={4} cor={LAR} /></Mesa>)}
    </AbsoluteFill>
  );
};

/** matérias do bloco 9 (ainda sem a voz): Palio passa o Gol e o último Gol vai pra locadora */
export const TesteMaterias: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={165}><Janela dur={5.5} fonte="Motor Show, janeiro de 2015"><Materia src="longogol/materias/motorshow-palio2014.jpg" quadros={[[0, 400, 600, 800], [1.3, 400, 610, 780], [2.7, 300, 2215, 600], [5.5, 300, 2215, 570]]} marcas={[{em: 2.7, r: [[48, 2141, 181, 20]]}, {em: 3.2, r: [[48, 2168, 157, 20]]}]} /></Janela></Sequence>
    <Sequence from={165} durationInFrames={165}><Janela dur={5.5} fonte="Vrum, dezembro de 2022"><Materia src="longogol/materias/vrum-ultimogol.jpg" quadros={[[0, 520, 420, 1060], [1.3, 520, 430, 1030], [2.7, 390, 1700, 760], [5.5, 390, 1700, 730]]} marcas={[{em: 2.7, r: [[285, 1735, 248, 24]]}]} /></Janela></Sequence>
  </AbsoluteFill>);
