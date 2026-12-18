import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {QuartoX} from '../achar/ACH';
import {C, Inchado} from './ENG';

/** Capa "engole o choro": eu inchado flutuando no quarto, mãe apontando */
export const CoverENG: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [1.4, tall ? 2.9 : 3.2, -2.2], -12, 4, tall ? 6.8 : 5.4, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  const balao = {armL: [0, 0, -1.25], armR: [0, 0, 1.25], legL: [0.4, 0, -0.15], legR: [0.1, 0, 0.15]} as const;
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
          <QuartoX />
          <P base={base} ch={C.euE} p={[0.3, 0.9, -1.2]} r={0.15} expr="susto" face={{sweat: 1}} pose={balao as never}>
            <Inchado k={1} c="#3E5A8C" skin="#C68B5E" />
          </P>
          <P base={base} ch={C.maeE} p={[4.0, 0, -4.4]} r={-0.75} expr="bravo" pose={{armR: [-1.6, 0, -0.2], armL: [0, 0, -0.35]}} />
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"ENGOLE\nO CHORO"', 160, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1200, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 96, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>ENGOLE MESMO.</div>
      <Grain />
    </AbsoluteFill>
  );
};
