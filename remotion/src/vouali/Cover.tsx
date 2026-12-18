import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {Luz} from '../blocky/cidade';
import {Cam, ck, P} from '../cinco/Cinco';
import {C, OAli, FILA, SENTA, Ticket} from './ALI';

/** Capa "vou ali": eu de senha na mão na sala de espera do Ali */
export const CoverALI: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const base = useR6();
  const k = ck(0, [0.3, tall ? 2.0 : 2.3, 3.2], -8, 8, tall ? 7.2 : 5.2, 38);
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'pre', textAlign: 'center'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#2A2A3A', overflow: 'hidden'}}>
      {base && (
        <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz inside sun={[3, 12, 8]} warm="#E8EEF6" />
          <OAli f={0} />
          {FILA.map(([ch, x, z, ex], i) => <P key={i} base={base} ch={C[ch]} p={[x, 0.1, z + 0.3]} expr={ex as never} pose={{...SENTA, armL: [-0.3, 0, -0.3], armR: [-0.3, 0, 0.3]}} />)}
          <P base={base} ch={C.euA} p={[0.6, 0, 4.6]} r={-0.15} expr="choque" face={{sweat: 1}} pose={{armR: [-1.75, 0, 0.1]}}><Ticket /></P>
          <Cam f={0} keys={[k, [1, k[1], k[2], k[3]]]} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 150 : 50, transform: tall ? 'none' : 'scale(0.84)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 64, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>nessa cidade, quem fala</div>
        {big('"VOU ALI E\nJÁ VOLTO"', 150, P2.yellow, P2.magenta, -3)}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 50, top: tall ? 1560 : 1200, transform: 'rotate(8deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 30px', fontSize: 104, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.93)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>NÃO VOLTA.</div>
      <Grain />
    </AbsoluteFill>
  );
};
