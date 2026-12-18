import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, Rotatoria, Carro, Barba, naRot, SENTA, DIRIGE} from './NAV';

/** Capa "na volta a gente compra": o carro rodando na rotatória, eu de barba no banco de trás */
export const CoverNAV: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [x, z, r] = naRot(0.35);
  const k = ck(0, [x, tall ? 1.9 : 2.3, z], 30, 1, tall ? 10 : 7.5, 38);
  const big = (txt: string, size: number, color: string, shadow: string, rr: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${rr}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz />
          <Rotatoria f={0} night={0} />
          <group position={[x, 0, z]} rotation={[0, r, 0]}>
            <Carro c="#2B9FE6">
              <P base={base} ch={C.maeN} p={[0.7, 0.55, 0.35]} expr="feliz" pose={DIRIGE} />
              <P base={base} ch={C.euN} p={[-0.6, 0.55, -1.45]} r={-0.6} expr="sono" pose={SENTA}><Barba c="#1E1A22" long={1.4} /></P>
            </Carro>
          </group>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"NA VOLTA A\nGENTE COMPRA"', 140, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 50, top: tall ? 1380 : 1040, transform: 'rotate(-5deg)', background: '#1A1A22', border: '10px solid #FFD23F', borderRadius: 20, padding: '4px 28px', fontFamily: F2, fontSize: 76, color: '#FFD23F', whiteSpace: 'nowrap'}}>VOLTA Nº 8.432</div>
      <div style={{position: 'absolute', right: 50, top: tall ? 1580 : 1220, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 104, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>NUNCA VOLTA.</div>
      <Grain />
    </AbsoluteFill>
  );
};
