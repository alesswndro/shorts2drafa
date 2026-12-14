import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz, CamRig} from '../blocky/cidade';
import {ck, P, Barba} from '../cinco/Cinco';
import {Fone, POSE_FONE} from '../tochegando/TC';
import {C, Lajes, CadeiraPraia, Maquininha, Tablet, CadeiraPlastico, Engradados} from './LW';

/** Capa "Wi-Fi da Laje": Seu Jorge de óculos escuros cobrando com a maquininha, laje lotada atrás */
export const CoverLW: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const [, pos, look, fov] = ck(0, [0.4, tall ? 2.0 : 1.75, -1.4], 10, 8, tall ? 6.4 : 4.8, 36);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <CamRig pos={pos} look={look} fov={fov} />
          <Luz sun={[10, 16, 12]} />
          <Lajes f={10} on neideHand={null} />
          <CadeiraPraia p={[0.8, 0, -1.4]} />
          <P base={base} ch={C.jorge} p={[0.8, -0.63, -1.4]} expr="confiante" oculos pose={{legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], ...POSE_FONE, armL: [-0.4, 0, 0.1]}}><Maquininha /><Barba len={0.32} c="#D8D8DE" /></P>
          <CadeiraPlastico p={[-1.4, 0, -2.4]} r={0.35} />
          <P base={base} ch={C.vo} p={[-1.4, -0.52, -2.4]} r={0.35} expr="feliz" pose={{armL: [-1.25, 0, -0.25], armR: [-1.25, 0, 0.25], legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12]}}><Tablet /></P>
          <Engradados p={[2.5, 0, -2.6]} r={-0.82} />
          <P base={base} ch={C.cleiton} p={[3.15, 0, -3.2]} r={-0.82} expr="sorrisao" pose={{armL: [-0.9, 0, -0.2], armR: [-0.9, 0, 0.2]}} />
          <P base={base} ch={C.fiel1} p={[-3.0, 0, -3.0]} r={0.5} expr="feliz" pose={{...POSE_FONE, armL: [-0.9, 0, -0.1]}}><Fone /></P>
          <P base={base} ch={C.v1} p={[2.2, 0, -4.4]} r={-0.2} expr="preocupado" pose={{armR: [-2.9, 0, 0.2]}} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 60, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade a internet só pega</div>
        {big('NA LAJE\nDO SEU JORGE', 150, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1190, transform: 'rotate(8deg)', border: '12px solid #2E9E5B', borderRadius: 22, padding: '0 30px', fontSize: 100, fontFamily: F2, color: '#2E9E5B', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>R$ 10/HORA</div>
      <Grain />
    </AbsoluteFill>
  );
};
