import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, CamRig} from '../blocky/cidade';
import {ck, P} from '../cinco/Cinco';
import {C, Vaso, Festa, Chapeu} from './TC';

/** Capa "Tô chegando" — 9:16 e 3:4: ele no vaso no meio da festa, vó e mãe em choque */
export const CoverTC: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [, pos, look, fov] = ck(0, [-0.4, tall ? 2.25 : 1.95, -1.6], 38, 8, tall ? 6.6 : 5.0, 36);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#FFE3B8', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <CamRig pos={pos} look={look} fov={fov} />
          <Luz inside sun={[5, 14, 10]} warm="#FFE6C0" />
          <Festa f={0} />
          <P base={base} ch={C.vo} p={[-1.3, 0, -3.9]} expr="choque" pose={{armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3]}}><Chapeu /></P>
          <P base={base} ch={C.mae} p={[1.9, 0, -2.6]} r={-0.4} expr="choque" face={{sweat: 1}} pose={{armL: [0, 0, 0.5], armR: [0, 0, -0.5]}} />
          <group position={[-0.4, 0, -0.6]} rotation={[0, -0.35, 0]}>
            <Vaso p={[0, 0, -0.25]} />
            <P base={base} ch={C.eu} p={[0, 0.1, 0.1]} expr="nervoso" face={{sweat: 1, lookX: 0}} pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], armL: [-0.35, 0, 0.12], armR: [-0.35, 0, -0.12], head: [0, 0.55, 0]}} />
          </group>
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade quem fala</div>
        {big('"TÔ\nCHEGANDO"', 170, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1190, transform: 'rotate(8deg)', border: '12px solid #2E9E5B', borderRadius: 22, padding: '0 30px', fontSize: 100, fontFamily: F2, color: '#2E9E5B', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>CHEGA NA HORA</div>
      <Grain />
    </AbsoluteFill>
  );
};
