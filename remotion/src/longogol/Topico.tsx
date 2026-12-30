// Telas de tópico do vídeo longo: a voz para, o drone entra e sai em fade, aparece o nome da parte e a narração volta.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36';
export const TOPICO_DUR = 2.8;
/** respiro no preto antes de cada tópico; somado ao fim da cena anterior dá ~1,3 s sem voz. som_gol.mjs lê esta linha */
export const RESPIRO = [0.8, 0.6, 0.5, 0.6, 0.9];
/** faixa escolhida pelo dono (Biblioteca de áudio do YouTube); enquanto for null a tela fica muda */
export const DRONE = null as {src: string; vol: number} | null;
export const TOPICOS = [
  {nome: 'O herdeiro do Fusca', fundo: 'fotos/fusca-ok.jpg'},
  {nome: 'O motor errado', fundo: 'topicos/motor-ar.jpg'},
  {nome: 'A água muda tudo', fundo: 'fotos/gol-gti-ok.jpg'},
  {nome: 'A rua adota o Gol', fundo: 'fotos/gol-antigo-ok.jpg'},
  {nome: 'O triste fim do Gol', fundo: 'fotos/vw-last.jpg'},
];
export const Topico: React.FC<{i: number}> = ({i}) => {const {fps} = useVideoConfig(); return <AbsoluteFill style={{background: '#000'}}><Sequence from={Math.round(RESPIRO[i] * fps)}><Tela i={i} /></Sequence></AbsoluteFill>;};
const Tela: React.FC<{i: number}> = ({i}) => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, d = TOPICO_DUR, p = TOPICOS[i];
  const io = (a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: Easing.inOut(Easing.cubic)}), sai = io(d - 0.65, d - 0.05, 1, 0);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: SF, color: '#fff'}}>
      <Img src={staticFile('longogol/' + p.fundo)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.42 * io(0, 0.6) * sai, filter: 'grayscale(.7) blur(3px)', transform: `scale(${1.12 - 0.014 * t})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.25), rgba(0,0,0,.85))'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: sai}}>
        <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 10, marginRight: -10, color: '#c3cad5', opacity: io(0.1, 0.5)}}>{i + 1}</div>
        <div style={{width: 120 * io(0.15, 0.7), height: 4, background: LAR, margin: '26px 0 34px'}} />
        <div style={{fontWeight: 700, fontSize: 150, lineHeight: 1.05, letterSpacing: -5, opacity: io(0.2, 0.7), transform: `scale(${0.985 + 0.006 * t})`}}>{p.nome}</div>
      </AbsoluteFill>
      {DRONE && <Audio src={staticFile(DRONE.src)} volume={(f) => DRONE.vol * interpolate(f / fps, [0, 0.8, d - 1, d], [0, 1, 1, 0], lim)} />}
    </AbsoluteFill>
  );
};
