import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {NightStreet} from '../components/carros';
import {F2, MARKER, P2, stickerFx, Grain} from '../components/estilo2';
import {UnoCar, Contact} from '../components/uno';

/** Capa O Uno da Firma — 9:16 e 3:4 */
export const CoverUno: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  const big = (txt: string, size: number, color: string, shadow: string, r: number) => (
    <div style={{fontFamily: F2, fontSize: size, lineHeight: 0.92, color, WebkitTextStroke: `${Math.round(size / 9)}px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `${Math.round(size / 16)}px ${Math.round(size / 13)}px 0 ${shadow}`, transform: `rotate(${r}deg)`, whiteSpace: 'nowrap'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{top: tall ? 0 : -380, height: 1920}}>
        <AbsoluteFill style={{filter: 'blur(4px)'}}><NightStreet sky="day" lights={false} /></AbsoluteFill>
        <Contact x={40} y={1420} w={1000} />
        <div style={{position: 'absolute', left: -20, top: 900, filter: stickerFx(6)}}><UnoCar w={1100} crowd={7} cement /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 170 : 60, transform: tall ? 'none' : 'scale(0.86)', transformOrigin: 'top center'}}>
        <div style={{fontFamily: MARKER, fontSize: 68, color: '#fff', WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: 'rotate(-4deg)'}}>650 mil km e nunca viu oficina</div>
        {big('O UNO', 230, P2.yellow, P2.magenta, -4)}
        {big('DA FIRMA', 180, P2.yellow, P2.magenta, -4)}
        <div style={{marginTop: 26}}>{big('ELE NÃO MORRE', 92, '#fff', P2.cyan, 2)}</div>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
