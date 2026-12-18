import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, Shopping, PanelaViva, Pressao, Bife} from './COM';

/** Capa "tem comida em casa": eu cercado de panela com olho no shopping */
export const CoverCOM: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [1.0, tall ? 2.0 : 2.2, -1.2], 0, 10, tall ? 6.4 : 4.8, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
          <Shopping />
          <P base={base} ch={C.euC} p={[1.0, 0, -1.4]} expr="choque" face={{sweat: 1}} pose={{armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3]}} />
          <group position={[-0.3, 0, 0.4]} rotation={[0, 0.5, 0]}><PanelaViva c="#F4F1E8" grao="#FFFFFF" f={0} look={1} /></group>
          <group position={[2.4, 0, 0.3]} rotation={[0, -0.5, 0]}><PanelaViva c="#5A2E14" grao="#3A1A0E" f={0} look={-1} /></group>
          <group position={[2.6, 0, -2.4]} rotation={[0, -0.6, 0]}><Pressao f={12} on /></group>
          <group position={[1.0, 2.95, -1.4]}><Bife f={0} /></group>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"TEM COMIDA\nEM CASA"', 150, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1200, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 100, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>A COMIDA VEM.</div>
      <Grain />
    </AbsoluteFill>
  );
};
