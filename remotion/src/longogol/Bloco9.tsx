// Bloco 9 do vídeo longo: o reinado e o fim. t = tempo de voz-07-09.mp3 (o bloco começa em INI).
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {Mapa} from './Mapa';
import {Fases} from './Motion';
import {fade, Janela, Materia, Trecho} from './Reportagem';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', ARQ = 'longogol/arquivo/', FT = 'longogol/fotos/', VW = 'Volkswagen, divulgação';
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)});
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const INI = 60.42, FIM = 106.1;
export const BLOCO9_DUR = FIM - INI;

const Credito: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: '#c3cad5', textShadow: '0 0 8px #000'}}>{children}</div>;
/** foto em tela cheia com zoom lento; entra: fade de entrada, sai: de saída */
const Cheia: React.FC<{dur: number; src: string; credito: string; luz?: number; foco?: string; entra?: number; sai?: number; children?: React.ReactNode}> = ({dur, src, credito, luz = 0.85, foco = '50% 60%', entra = 0.25, sai = 0.25, children}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000', opacity: Math.min(entra ? io(t, 0, entra) : 1, sai ? io(t, dur - sai, dur, 1, 0) : 1), fontFamily: SF, color: '#fff'}}>
      <Img src={staticFile(FT + src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: foco, transform: `scale(${1.03 + 0.016 * t})`, filter: `brightness(${luz})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 50%, rgba(0,0,0,.8))'}} />{children}<Credito>{credito}</Credito>
    </AbsoluteFill>
  );
};
const Texto: React.FC<{em: number; sub?: string; tam?: number; children: React.ReactNode}> = ({em, sub, tam = 150, children}) => {const o = io(useT(), em, em + 0.3); return <div style={{position: 'absolute', left: 130, bottom: 100, opacity: o, fontFamily: SF}}><div style={{fontWeight: 700, fontSize: tam, lineHeight: 1.1, letterSpacing: -tam * 0.035, color: '#fff'}}>{children}</div>{sub && <div style={{fontWeight: 500, fontSize: 38, color: '#c3cad5', marginTop: 6}}>{sub}</div>}</div>;};
/** um uso do carro por corte, no ritmo da voz */
const USOS: [number, string, string, string][] = [[68.4, 'vw-g4.jpg', 'Família', VW], [69.75, 'vw-novo.jpg', 'Autoescola', VW], [70.75, 'gol-bolinha-ok.jpg', 'Firma', 'Foto: order_242 (CC BY-SA 2.0), Wikimedia Commons'], [71.5, 'vw-gti.jpg', 'Pista', VW]];
const Ano14: React.FC<{dur: number}> = ({dur}) => {
  const t = useT(); return <AbsoluteFill style={{background: '#050608', opacity: io(t, 0, 0.12) * io(t, dur - 0.25, dur, 1, 0), alignItems: 'center', justifyContent: 'center', fontFamily: SF, fontWeight: 700, fontSize: 380, letterSpacing: -14, color: '#fff', fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + 0.02 * t})`}}>{t < 0.42 ? 2013 : 2014}</AbsoluteFill>;
};
/** Palio × Gol em 2014, na escala real; depois a escala abre só na ponta das barras pra diferença aparecer */
const Placar: React.FC<{dur: number}> = ({dur}) => {
  const t = useT(), k = io(t, 0.75, 1.75), P = 183741, G = 183356, span = Math.exp(Math.log(P) * (1 - k) + Math.log(900) * k), W = 1560, X = 180, hi = P + 0.02 * span, x = (v: number) => Math.max(0, W * (1 - (hi - v) / (span * 1.02))), cresce = io(t, 0.05, 0.65);
  const barra = (y: number, v: number, nome: string, cor: string) => <><div style={{position: 'absolute', left: X, top: y, height: 120, width: x(v) * cresce, background: cor}} /><div style={{position: 'absolute', left: X + 28, top: y + 30, fontWeight: 700, fontSize: 48, color: cor === LAR ? '#fff' : '#fff'}}>{nome} <span style={{fontWeight: 500, marginLeft: 18, fontVariantNumeric: 'tabular-nums'}}>{Math.round(v * cresce).toLocaleString('pt-BR')}</span></div></>;
  const a = X + x(G), b = X + x(P), n = io(t, 1.5, 1.9);
  return (
    <AbsoluteFill style={{background: '#050608', opacity: fade(t, dur), fontFamily: SF}}>
      <div style={{position: 'absolute', left: X, top: 190, fontWeight: 500, fontSize: 34, letterSpacing: 6, color: CINZA}}>CARROS VENDIDOS EM 2014</div>
      {barra(280, P, 'Palio', '#4d5663')}{barra(430, G, 'Gol', LAR)}
      <div style={{position: 'absolute', left: a, top: 430, width: b - a, height: 120, boxSizing: 'border-box', border: '3px dashed #fff', opacity: n}} />
      <div style={{position: 'absolute', left: (a + b) / 2 - 500, width: 1000, top: 590, textAlign: 'center', opacity: n}}><div style={{fontWeight: 700, fontSize: 250, lineHeight: 1, letterSpacing: -9, color: '#fff'}}>385</div><div style={{fontWeight: 500, fontSize: 40, color: '#c3cad5', opacity: io(t, 2.4, 2.7)}}>no ano inteiro</div></div>
      <div style={{position: 'absolute', left: X, bottom: 44, fontWeight: 500, fontSize: 20, color: CINZA, opacity: io(t, 1.5, 1.9)}}>Escala ampliada na ponta das barras</div><Credito>Dados: Motor Show, janeiro de 2015</Credito>
    </AbsoluteFill>
  );
};
const Dia: React.FC<{dur: number}> = ({dur}) => {const t = useT(); return <div style={{position: 'absolute', left: 130, bottom: 100, opacity: io(t, 0.15, 0.5) * io(t, dur - 0.5, dur, 1, 0), fontFamily: SF}}><div style={{fontWeight: 700, fontSize: 130, lineHeight: 1.1, letterSpacing: -5, color: '#fff'}}>23 de dezembro</div><div style={{fontWeight: 700, fontSize: 130, lineHeight: 1.1, letterSpacing: -5, color: LAR, opacity: io(t, 1.3, 1.6)}}>2022</div></div>;};
/** plano de fábrica em tela cheia, sem som */
const Plano: React.FC<{de: number; dur: number; entra?: number; sai?: number; ritmo?: number; luz?: number; children?: React.ReactNode}> = ({de, dur, entra = 0, sai = 0, ritmo = 1, luz = 0.9, children}) => {
  const {fps} = useVideoConfig(), t = useT();
  return <AbsoluteFill style={{background: '#000', opacity: Math.min(entra ? io(t, 0, entra) : 1, sai ? io(t, dur - sai, dur, 1, 0) : 1)}}><OffthreadVideo muted src={staticFile(ARQ + '9r-ultimo.mp4')} startFrom={Math.round(de * fps)} playbackRate={ritmo} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.02)', filter: `brightness(${luz})`}} /><AbsoluteFill style={{background: 'linear-gradient(transparent 55%, rgba(0,0,0,.7))'}} />{children}<Credito>Imagens: Volkswagen, divulgação · via Marcos Camargo</Credito></AbsoluteFill>;
};

export const Bloco9: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), s = (x: number) => Math.round(x * fps);
  const seq = (a: number, b: number, f: (d: number) => React.ReactNode) => <Sequence key={a} from={s(a - INI)} durationInFrames={s(b - INI) - s(a - INI)}>{f(b - a)}</Sequence>;
  const g94 = (a: number, b: number, de: number) => <Sequence from={s(a)} durationInFrames={s(b) - s(a)}><Trecho src={staticFile(ARQ + '8-gol1994.mp4')} de={de} dur={99} volume={0.12} corte={1.02} /></Sequence>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {seq(INI, 65.0, (d) => <Janela dur={d} prop={4 / 3} fonte="Comercial Volkswagen, 1994 · AjlGaspar">{g94(0, 2.2, 14.3)}{g94(2.2, d, 53.6)}</Janela>)}
      {seq(65.0, 68.4, (d) => <Fases dur={d} />)}
      {USOS.map(([a, src, txt, cr], i) => seq(a, i < 3 ? USOS[i + 1][0] : 72.1, (d) => <Cheia dur={d} src={src} credito={cr} entra={i ? 0 : 0.2} sai={i < 3 ? 0 : 0.15}><Texto em={-0.3}>{txt}</Texto></Cheia>))}
      {seq(72.1, 73.65, (d) => <Ano14 dur={d} />)}
      {seq(73.65, 77.0, (d) => <Janela dur={d} fonte="Motor Show, janeiro de 2015"><Materia src="longogol/materias/motorshow-palio2014.jpg" quadros={[[0, 400, 600, 800], [0.55, 400, 610, 785], [1.6, 300, 2215, 600], [d, 300, 2215, 575]]} marcas={[{em: 1.55, r: [[48, 2141, 181, 20]]}, {em: 1.95, r: [[48, 2168, 157, 20]]}]} /></Janela>)}
      {seq(77.0, 80.7, (d) => <Placar dur={d} />)}
      {seq(80.7, 84.65, (d) => <><Mapa dur={d} uf="35" lon={-45.5553} lat={-23.0264} nome="Taubaté (SP)" nota="fábrica da Volkswagen" /><Dia dur={d} /></>)}
      {seq(84.65, 87.85, (d) => <Janela dur={d} fonte="CNN Brasil, novembro de 2022"><Trecho src={staticFile(ARQ + '9-cnn.mp4')} de={72} dur={d} volume={0} /></Janela>)}
      {seq(87.85, 90.1, (d) => <Cheia dur={d} src="vw-obrigado.jpg" credito={VW} luz={0.95} foco="50% 30%" />)}
      {seq(90.1, 93.4, (d) => <Cheia dur={d} src="vw-last.jpg" credito={VW} luz={1} foco="50% 70%"><Texto em={0.3} sub="série de despedida · 1.000 unidades" tam={130}>Last Edition</Texto></Cheia>)}
      {seq(93.4, 95.65, (d) => <Janela dur={d} fonte="Vrum, dezembro de 2022"><Materia src="longogol/materias/vrum-ultimogol.jpg" quadros={[[0, 520, 560, 1080], [0.9, 520, 425, 1050], [d, 520, 425, 1030]]} marcas={[{em: 0.9, r: [[52, 166, 330, 40]]}]} /></Janela>)}
      {seq(95.65, 97.85, (d) => <Plano de={4.2} dur={d} entra={0.2} sai={0.2}><Texto em={0.2} tam={170}>1.0 básico</Texto></Plano>)}
      {seq(97.85, 99.6, (d) => <Janela dur={d} fonte="Etiqueta do último Gol · via Marcos Camargo"><Etiqueta /></Janela>)}
      {seq(99.6, 101.85, (d) => <Plano de={0.6} dur={d} entra={0.35} />)}
      {seq(101.85, 103.6, (d) => <Plano de={45} dur={d} />)}
      {seq(103.6, FIM, (d) => <Plano de={8.6} dur={d} sai={0.9} luz={0.8}><Texto em={0.12}>Trabalhando.</Texto></Plano>)}
      <Audio src={staticFile('longogol/voz/voz-07-09.mp3')} startFrom={s(INI)} endAt={s(104.55)} volume={(f) => interpolate(f / fps, [0, 0.05], [0, 1], lim)} />
    </AbsoluteFill>
  );
};
/** a etiqueta do vidro: aproxima na palavra LOCALIZA e a contorna */
const Etiqueta: React.FC = () => {
  const {fps} = useVideoConfig(), t = useT(), z = 1.25 + 0.75 * io(t, 0.1, 1.1);
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '33% 56%', transform: `scale(${z})`}}><OffthreadVideo muted src={staticFile(ARQ + '9r-ultimo.mp4')} startFrom={Math.round(140.6 * fps)} playbackRate={0.2} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>;
};
