import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, SalaSofa, Barriga, Peru, Panetone, Boca, Tigela} from './FOME';

/** Capa "não tô com fome": eu estufado no sofá, peru no colo, pratos em volta */
export const CoverFOME: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [0, tall ? 2.0 : 2.15, -1.9], 10, 15, tall ? 5.6 : 4.0, 36);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
          <SalaSofa />
          <P base={base} ch={C.euF} p={[0, 0.1, -1.95]} expr="dor" face={{sweat: 1}} pose={{legL: [-1.45, 0, 0.2], legR: [-1.45, 0, -0.2], armL: [-0.3, 0, -0.7], armR: [-0.3, 0, 0.7]}}>
            <Barriga k={1.45} />
            <Boca skin="#C68B5E" k={1.3}><B p={[0.05, -0.02, 0.1]} r={[1.4, 0, 0.3]} s={[0.12, 0.32, 0.12]} c="#A0521E" round={0.06} /></Boca>
            <group position={[0, 1.6, 1.0]} scale={0.8}><Peru /></group>
            <group position={[0.1, 2.95, 0]} scale={0.8}><Panetone /></group>
          </P>
          <group position={[0.7, 1.25, -1.6]}><Tigela c="#E2C48A" /></group>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"NÃO TÔ\nCOM FOME"', 160, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1200, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 104, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>COME TUDO.</div>
      <Grain />
    </AbsoluteFill>
  );
};
