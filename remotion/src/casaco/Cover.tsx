import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, cc, P, K, Hum, Cidade} from '../cinco/Cinco';
import {C, NuvemPessoal, PLACA_CAS} from './CAS';

/** Capa "leva casaco": eu de regata nevando só em mim, vizinhos no sol */
export const CoverCAS: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const RUA: [number, number, number] = [1.6, 0.24, -4.1];
  const k = cc(0, [1.6, tall ? 2.55 : 2.35, -4.1], 6, 5, tall ? 6.4 : 4.9, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#8FD3FF', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz sun={[10, 16, 12]} />
          <group scale={K}>
            <Cidade placa={PLACA_CAS} />
            <Hum p={RUA} r={0.2}><P base={base} ch={C.euR} p={[0, 0, 0]} expr="choque" pose={{armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9]}} /></Hum>
            <Hum p={[3.6, 0.24, -4.3]} r={-0.4}><P base={base} ch={C.viz} p={[0, 0, 0]} oculos expr="sorrisao" pose={{armR: [-1.4, 0, 0.3]}} /></Hum>
            <Hum p={[-0.6, 0.24, -4.2]} r={0.5}><P base={base} ch={C.v1} p={[0, 0, 0]} oculos expr="feliz" /></Hum>
            <NuvemPessoal p={[RUA[0], 2.95, RUA[2]]} f={60} from={0} kind="neve" />
          </group>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quando a mãe fala</div>
        {big('"LEVA CASACO\nQUE VAI ESFRIAR"', 116, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1270, transform: 'rotate(8deg)', border: '12px solid #2E6A8E', borderRadius: 22, padding: '0 30px', fontSize: 96, fontFamily: F2, color: '#2E6A8E', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>-3° SÓ EM MIM</div>
      <div style={{position: 'absolute', left: 50, top: tall ? 1300 : 1060, transform: 'rotate(-7deg)', border: '10px solid #E5484D', borderRadius: 20, padding: '0 24px', fontSize: 80, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>RUA: 40°</div>
      <Grain />
    </AbsoluteFill>
  );
};
