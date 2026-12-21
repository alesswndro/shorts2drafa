import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, sepiaChar, TVTubo, Celular} from './MT';
import {Sala} from '../fome/FOME';

/** Capa "no meu tempo": eu em sépia, meu irmão colorido rindo com o celular, TV de tubo do lado */
export const CoverMT: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [0.35, tall ? 2.0 : 2.2, -1.2], 0, 10, tall ? 6.4 : 4.8, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
          <Sala wall="#E9EEF2" floor="#C9CDD2" />
          <P base={base} ch={sepiaChar(C.euT)} p={[0.6, 0, -1.4]} expr="choque" pose={{armL: [-2.6, 0, -0.3], armR: [-2.6, 0, 0.3]}} />
          <group position={[-0.75, 0, -0.5]} rotation={[0, 0.45, 0]} scale={0.72}>
            <P base={base} ch={C.irmao} p={[0, 0, 0]} expr="sorrisao" pose={{armR: [-1.75, 0, 0.1]}}><Celular /></P>
          </group>
          <group position={[2.4, 0, -0.9]} rotation={[0, -0.6, 0]}><TVTubo f={3} /></group>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"NO MEU TEMPO\nNÃO ERA ASSIM"', 128, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 50, top: tall ? 1380 : 1040, transform: 'rotate(-5deg)', background: '#F4E6C8', border: '10px solid #5A3A22', borderRadius: 20, padding: '4px 28px', fontFamily: F2, fontSize: 80, color: '#8A3A22', whiteSpace: 'nowrap'}}>ANO: 1974</div>
      <div style={{position: 'absolute', right: 40, top: tall ? 1580 : 1220, transform: 'rotate(8deg)', border: '12px solid #B5652A', borderRadius: 22, padding: '0 26px', fontSize: 88, fontFamily: F2, color: '#B5652A', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>VOLTA PRO PASSADO.</div>
      <Grain />
    </AbsoluteFill>
  );
};
