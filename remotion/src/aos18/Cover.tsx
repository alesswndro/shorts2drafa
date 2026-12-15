import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, CamRig} from '../blocky/cidade';
import {ck, P} from '../cinco/Cinco';
import {Casa} from '../maesabe/MS';
import {C, Bolo, Coxinha, Algema, Bone} from './A18';

/** Capa "aos 18": eu algemado com a coxinha na boca, fiscal do lado, bolo de 18 */
export const CoverA18: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [, pos, look, fov] = ck(0, [0.9, tall ? 2.35 : 2.0, -2.2], 6, 6, tall ? 5.0 : 3.9, 36);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <CamRig pos={pos} look={look} fov={fov} />
          <Luz inside sun={[4, 14, 10]} warm="#FFE9C8" />
          <Casa />
          <Bolo p={[-0.2, 1.2, -1.3]} f={0} />
          <B0 />
          <P base={base} ch={C.eu} p={[0.9, 0, -2.4]} expr="choque" face={{sweat: 1}} pose={{armL: [-1.0, 0, -0.35], armR: [-1.0, 0, 0.35]}}>
            <Coxinha p={[0.05, 2.28, 0.42]} r={[1.3, 0, 0.3]} /><Algema />
          </P>
          <P base={base} ch={C.fiscal} p={[2.3, 0, -2.0]} r={-0.6} expr="bravo" pose={{armR: [-1.4, 0, 0.5]}}><Bone /></P>
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, aos 18 anos</div>
        {big('VOCÊ GANHA\nUM CRIME', 160, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1190, transform: 'rotate(8deg)', border: '12px solid #2E6A8E', borderRadius: 22, padding: '0 30px', fontSize: 96, fontFamily: F2, color: '#2E6A8E', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>FALTAVA 20 MIN</div>
      <Grain />
    </AbsoluteFill>
  );
};
const B0: React.FC = () => null;
