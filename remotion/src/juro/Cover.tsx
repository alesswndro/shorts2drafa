import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, CamRig} from '../blocky/cidade';
import {ck, P} from '../cinco/Cinco';
import {Casa} from '../maesabe/MS';
import {C, burn, Chocolate, Prato, Raio, Fumaca} from './JR';

/** Capa "Juro por Deus": eu torrado no sofá com chocolate na boca, raio, mãe com o prato vazio */
export const CoverJR: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [, pos, look, fov] = ck(0, [-2.5, tall ? 2.25 : 1.95, 1.0], 12, 6, tall ? 5.4 : 4.2, 36);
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
          <P base={base} ch={burn(C.eu)} p={[-3.4, -0.5, 1.4]} expr="choque" face={{sweat: 1}} pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [0, 0, 0.9], armR: [-1.0, 0, 0.2]}}><Chocolate /><Prato /></P>
          <Raio at={0} p={[-3.4, 2.4, 1.4]} f={1} top={6} />
          <Fumaca from={0} p={[-3.4, 2.4, 1.4]} f={20} />
          <P base={base} ch={C.mae} p={[-1.3, 0, 0.2]} r={-0.9} expr="choque" pose={{armR: [-1.0, 0, 0.2], armL: [0, 0, -0.5]}}><Prato sujo /></P>
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade quem fala</div>
        {big('"JURO\nPOR DEUS"', 170, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1190, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 100, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>LEVA UM RAIO</div>
      <Grain />
    </AbsoluteFill>
  );
};
