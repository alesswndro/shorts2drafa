import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {NightStreet, Sedan, Shadow} from '../components/carros';
import {Cleiton} from '../components/Person';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';

/** Capa Jettão Bengador p1 — 9:16 e 3:4 (estilo do nicho novo) */
export const CoverJetao1: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'nowrap'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{top: tall ? 0 : -360, height: 1920}}>
        <NightStreet />
        <div style={{position: 'absolute', left: -140, top: 1060, filter: stickerFx(6)}}><Sedan w={960} sticker="Jettão Bengador" pops /></div>
        <Shadow x={640} y={1450} w={400} />
        <div style={{position: 'absolute', left: 640, top: 660, filter: stickerFx(6)}}><Cleiton width={400} expr="happy" wink look={[-0.6, 0]} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 70, transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>esse é o</div>
        {big('JETTÃO', 200, P2.yellow, P2.magenta, -4)}
        {big('BENGADOR', 170, P2.yellow, P2.magenta, -4)}
        <div style={{marginTop: 26}}>{big('E O KIT PADARIA', 82, '#fff', P2.cyan, 2)}</div>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
