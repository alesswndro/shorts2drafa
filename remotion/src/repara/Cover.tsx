import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, Quarto} from '../blocky/cidade';
import {Cam, ck} from '../cinco/Cinco';
import {C, Q, Bagunca, Cueca} from './REP';

/** Capa "repara não a bagunça": eu soterrado na bagunça da rua, cueca do seu Jorge na cabeça, a menina em choque */
export const CoverREP: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [-0.1, tall ? 1.45 : 1.65, -1.2], 6, 12, tall ? 5.0 : 4.1, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08}}>
          <Luz inside sun={[4, 12, 10]} warm="#FFF1D6" />
          <directionalLight position={[-6, 9, -12]} intensity={1.6} color="#9FD8FF" />
          <Quarto poster="GOL!" />
          <Q base={base} ch={C.euR} p={[0.6, -0.9, -1.4]} expr="choque" face={{sweat: 1}} pose={{armL: [-0.2, 0, 2.6], armR: [-0.2, 0, -2.6]}}>
            <group position={[0, 3.05, 0]}><Cueca /></group>
          </Q>
          <Q base={base} ch={C.menina} p={[-1.15, -1.0, -0.7]} r={0.45} expr="choque" />
          {Array.from({length: 22}, (_, i) => [-3.6 + (i % 6) * 1.4, 0.2 + Math.floor(i / 6) * 0.45, -2.6 + Math.floor(i / 6) * 0.9, i] as const)
            .filter(([x, , z]) => !(z > -1.9 && Math.abs(x - 1.2) < 1.3) && !(z > -1.2 && x < -0.6 && x > -2.6))
            .map(([x, y, z, i]) => <group key={i} position={[x, y, z]} scale={1.1}><Bagunca f={i * 7} n={6} seed={i} spin={false} /></group>)}
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"REPARA NÃO\nA BAGUNÇA"', 136, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 40, top: tall ? 1560 : 1200, transform: 'rotate(7deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 26px', fontSize: 86, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>A RUA TODA VEIO!</div>
      <Grain />
    </AbsoluteFill>
  );
};
