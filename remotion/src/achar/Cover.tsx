import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, QuartoX, Boletim} from './ACH';

/** Capa "se eu for aí e achar": mãe com o boletim achado, eu suando */
export const CoverACH: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [1.45, tall ? 2.75 : 2.35, 0.4], 4, 4, tall ? 5.6 : 3.9, 34);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[4, 12, 8]} warm="#FFF1D6" />
          <QuartoX />
          <P base={base} ch={C.euT} p={[0.55, 0, 0.7]} r={0.3} expr="nervoso" face={{sweat: 1}} />
          <P base={base} ch={C.mae} p={[2.3, 0, 0.2]} r={-0.35} expr="bravo" pose={{armR: [-1.75, 0, 0.1]}}><Boletim /></P>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quando a mãe fala</div>
        {big('"SE EU FOR AÍ\nE ACHAR..."', 150, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 60, top: tall ? 1540 : 1180, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 110, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>ELA ACHA.</div>
      <Grain />
    </AbsoluteFill>
  );
};
