import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, Gelo, CamRig} from '../blocky/cidade';
import {LOOK, P, Cidade, K, Hum, cc} from './Cinco';
import {Hair} from '../blocky/cabelos';

/** Capa "Só mais 5 minutinhos" — 9:16 e 3:4 */
export const CoverCinco: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [, pos, look, fov] = cc(0, [0.6, tall ? 1.95 : 1.75, -0.1], -14, 4, tall ? 8 : 6.2);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <CamRig pos={pos} look={look} fov={fov} />
          <Luz />
          <group scale={K}>
            <Cidade />
            <Hum p={[0, 0.05, 0.8]}>
              <P base={base} look={LOOK.eu} p={[0, 0, 0]} oculos expr="feliz" pose={{armL: [-1.3, 0, -0.9], armR: [-1.3, 0, 0.9], head: [0, 0.15, 0]}}><Hair style="bone" c="#1A1414" c2="#2B9FE6" /></P>
            </Hum>
            <Hum p={[1.7, 0.24, -1.6]} r={-0.3}>
              <P base={base} look={LOOK.viz} p={[0, 0, 0]} expr="grito" blink pose={{armL: [0, 0, 2.7], armR: [0, 0, -2.7]}}><Hair style="blackpower" c="#1E1512" /></P>
              <Gelo p={[0, 0, 0]} s={[2.1, 4.1, 1.4]} />
            </Hum>
          </group>
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade é proibido falar</div>
        {big('"SÓ MAIS 5\nMINUTINHOS"', 150, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1190, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 92, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>CONGELA 5 ANOS</div>
      <Grain />
    </AbsoluteFill>
  );
};
