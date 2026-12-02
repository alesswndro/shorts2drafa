import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {TitleCard, Sunburst} from '../components/ui';
import {Rafa} from '../components/Person';
import {BikeFrame} from '../components/BikeRide';

/** Capa do EP11 (final) — 9:16 e 3:4. Still no frame 40. */
export const CoverEp11: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{top: tall ? 0 : -330, height: 1920}}>
        <AbsoluteFill style={{background: 'linear-gradient(#F3B27A, #F9D9A8 55%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1420, bottom: 0, background: 'rgba(60,120,190,0.9)'}} />
        <div style={{position: 'absolute', left: 250, top: 880}}>
          <div style={{position: 'absolute', left: -80, top: -120, transform: 'rotate(-12deg)'}}>
            <svg viewBox="40 140 530 380" width={620} height={444} style={{overflow: 'visible'}}><BikeFrame /></svg>
          </div>
          <Rafa width={520} expr="determined" look={[0.8, 0]} armUp="both" />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1500, bottom: 0, background: 'rgba(60,120,190,0.85)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center', top: tall ? 0 : -60}}>
        <TitleCard parte={11} big="3 MILHÕES" bigColor={C.yellow} l2="DE PESSOAS VIRAM" l3="O MENINO DA PONTE" l3Color={C.yellow} out={100000} bigSize={230} l2Size={118} l3Size={112} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
