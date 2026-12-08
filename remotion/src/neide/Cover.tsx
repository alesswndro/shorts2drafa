import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person} from '../components/Person';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {SalaNeide, FlorBomDia} from '../components/neide';

/** Capa Dona Neide — 9:16 e 3:4 */
export const CoverNeide: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'nowrap'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{top: tall ? 0 : -330, height: 1920}}>
        <AbsoluteFill style={{filter: 'blur(4px)'}}><SalaNeide /></AbsoluteFill>
        <div style={{position: 'absolute', left: 60, top: 760, filter: stickerFx(6)}}>
          <Person width={560} skin="#C68B5E" hair="bun" hairColor="#C9C9D1" shirt="#E86F9E" bottom="skirt" bottomColor="#6A4C93" glasses="eyes" shade expr="happy" holdPhone />
        </div>
        <div style={{position: 'absolute', left: 560, top: 900, transform: 'rotate(6deg)', filter: stickerFx(6)}}><FlorBomDia w={460} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 170 : 60, transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 68, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>bom dia às 5h12, todo dia</div>
        {big('DONA NEIDE', 200, P2.yellow, P2.magenta, -4)}
        <div style={{marginTop: 20}}>{big('E O GRUPO DA FAMÍLIA', 84, '#fff', P2.cyan, 2)}</div>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
