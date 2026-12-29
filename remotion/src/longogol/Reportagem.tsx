// Janela de reportagem/anúncio do vídeo longo (desenho do dono): tela toda preta, janela no meio com ~71% da tela, fonte pequena embaixo à direita.
// Imagem e áudio entram e saem juntos em fade. Vídeo 4:3 antigo: usar prop={4/3} (mesma altura, janela mais estreita, sem cortar nem esticar).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';

const ALT = 764, FADE = 0.5, lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const fade = (t: number, dur: number) => interpolate(t, [0, FADE, dur - FADE, dur], [0, 1, 1, 0], lim);

export const Janela: React.FC<{dur: number; fonte: string; prop?: number; children: React.ReactNode}> = ({dur, fonte, prop = 16 / 9, children}) => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, w = Math.round(ALT * prop);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: (1920 - w) / 2, top: (1080 - ALT) / 2, width: w, opacity: fade(t, dur)}}>
        <div style={{position: 'relative', width: w, height: ALT, overflow: 'hidden', background: '#111'}}>{children}</div>
        <div style={{marginTop: 12, textAlign: 'right', fontFamily: SF, fontWeight: 500, fontSize: 22, color: '#c3cad5'}}>{fonte}</div>
      </div>
    </AbsoluteFill>
  );
};
/** trecho de vídeo com o som acompanhando o fade; volume 0 = só imagem, com a narração por cima */
export const Trecho: React.FC<{src: string; de: number; dur: number; volume?: number; corte?: number; ritmo?: number}> = ({src, de, dur, volume = 1, corte = 1, ritmo = 1}) => {
  const {fps} = useVideoConfig();
  return <OffthreadVideo src={src} startFrom={Math.round(de * fps)} playbackRate={ritmo} volume={(f) => volume * fade(f / fps, dur)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${corte})`}} />;
};
/** página rolando: paradas = [segundo, deslocamento em px]; o borrão vertical acompanha a velocidade da rolagem */
export const Pagina: React.FC<{paradas: [number, number][]; children: React.ReactNode}> = ({paradas, children}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps;
  const y = (s: number) => interpolate(s, paradas.map((p) => p[0]), paradas.map((p) => p[1]), {...lim, easing: Easing.inOut(Easing.cubic)});
  const b = Math.min(14, Math.abs(y(t + 0.5 / fps) - y(t - 0.5 / fps)) * 0.3);
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="rola" x="0" y="-5%" width="100%" height="110%"><feGaussianBlur stdDeviation={`0 ${b}`} /></filter></svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: -y(t), filter: b > 0.2 ? 'url(#rola)' : undefined}}>{children}</div>
    </>
  );
};
/** frase citada: marca-texto laranja que corre da esquerda pra direita */
export const Grifo: React.FC<{em: number; children: React.ReactNode}> = ({em, children}) => {
  const {fps} = useVideoConfig(), k = interpolate(useCurrentFrame() / fps, [em, em + 0.6], [0, 100], lim);
  return <span style={{background: `linear-gradient(90deg, rgba(255,90,54,.55) ${k}%, transparent ${k}%)`}}>{children}</span>;
};

// Demonstração do molde. Nada aqui é reportagem real: tudo marcado como EXEMPLO.
const Barras: React.FC<{n: number}> = ({n}) => <>{Array.from({length: n}, (_, i) => <div key={i} style={{height: 16, margin: '17px 0', width: `${i % 5 === 4 ? 58 : 94 + (i * 7) % 6}%`, background: '#c9c4b8'}} />)}</>;
export const DemoReportagem: React.FC = () => {
  const {fps} = useVideoConfig(), s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={s(0.3)} durationInFrames={s(3)}><Janela dur={3} fonte="Nome do canal, ano" ><AbsoluteFill style={{background: '#1b1f26', alignItems: 'center', justifyContent: 'center', fontFamily: SF, fontWeight: 700, fontSize: 64, color: '#fff'}}>EXEMPLO: vídeo 16:9</AbsoluteFill></Janela></Sequence>
      <Sequence from={s(3.6)} durationInFrames={s(3)}><Janela dur={3} prop={4 / 3} fonte="Comercial Volkswagen, ano"><AbsoluteFill style={{background: '#1b1f26', alignItems: 'center', justifyContent: 'center', fontFamily: SF, fontWeight: 700, fontSize: 58, color: '#fff'}}>EXEMPLO: TV antiga</AbsoluteFill></Janela></Sequence>
      <Sequence from={s(6.9)} durationInFrames={s(6)}>
        <Janela dur={6} fonte="Nome da revista, mês e ano">
          <Pagina paradas={[[0.9, 0], [2.5, 700]]}>
            <div style={{background: '#efeadd', padding: '70px 130px 500px', fontFamily: 'Georgia, serif', color: '#1c1a17'}}>
              <div style={{fontSize: 84, fontWeight: 700, lineHeight: 1.05}}>EXEMPLO: título da reportagem</div><Barras n={24} />
              <div style={{fontSize: 46, lineHeight: 1.4, margin: '40px 0'}}><Grifo em={3}>EXEMPLO: aqui fica a frase citada pela voz</Grifo></div><Barras n={14} />
            </div>
          </Pagina>
        </Janela>
      </Sequence>
    </AbsoluteFill>
  );
};
