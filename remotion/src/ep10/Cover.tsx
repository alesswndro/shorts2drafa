import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {TitleCard} from '../components/ui';
import {KitchenNight} from '../components/sets';
import {Freezer} from '../components/sets3';
import {Rafa} from '../components/Person';

/** Capa do EP10 — 9:16 e 3:4. Still no frame 40. */
export const CoverEp10: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{top: tall ? 0 : -330, height: 1920}}>
        <KitchenNight dim={0.4} />
        <div style={{position: 'absolute', left: 560, top: 880}}><Freezer cap={20} filled={20} w={440} /></div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 620 + i * 80, top: 700 - i * 50, width: 100, height: 100, borderRadius: 50, background: 'rgba(80,80,90,0.6)', border: `5px solid ${C.ink}`}} />)}
        <div style={{position: 'absolute', left: 40, top: 1120}}><Rafa width={480} expr="surprised" look={[0.8, -0.4]} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center', top: tall ? 0 : -60}}>
        <TitleCard parte={10} big="R$ 1.036" bigColor={C.green} l2="QUASE LÁ..." l3="ATÉ MEIA-NOITE" l3Color={C.red} out={100000} bigSize={250} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
