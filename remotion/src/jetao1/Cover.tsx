import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, strokeText} from '../theme';
import {NightStreet, Sedan, Shadow} from '../components/carros';
import {Cleiton} from '../components/Person';

/** Capa Jetão Bengador p1 — 9:16 e 3:4 */
export const CoverJetao1: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden', fontFamily: FONT}}>
      <AbsoluteFill style={{top: tall ? 0 : -360, height: 1920}}>
        <NightStreet />
        <div style={{position: 'absolute', left: -140, top: 1060}}><Sedan w={960} sticker="JETÃO BENGADOR" pops /></div>
        <Shadow x={640} y={1450} w={400} />
        <div style={{position: 'absolute', left: 640, top: 660}}><Cleiton width={400} expr="happy" wink look={[-0.6, 0]} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 70, fontWeight: 700, transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center'}}>
        <div style={{fontSize: 70, color: '#fff', ...strokeText(12)}}>ESSE É O</div>
        <div style={{fontSize: 190, lineHeight: 0.95, color: C.yellow, ...strokeText(24), whiteSpace: 'nowrap'}}>JETÃO</div>
        <div style={{fontSize: 170, lineHeight: 0.95, color: C.yellow, ...strokeText(24), whiteSpace: 'nowrap'}}>BENGADOR</div>
        <div style={{marginTop: 20, fontSize: 84, color: '#fff', ...strokeText(14), whiteSpace: 'nowrap'}}>E O <span style={{color: C.red}}>KIT PADARIA</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
