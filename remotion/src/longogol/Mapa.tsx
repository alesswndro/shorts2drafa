// Mapa do Brasil (malha dos estados do IBGE, qualidade mínima) com zoom até um ponto. Cena de teste: GOL-mapa.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {fade} from './Reportagem';
type Anel = [number, number][]; type Geo = {features: {properties: {codarea: string}; geometry: {type: string; coordinates: Anel[] | Anel[][]}}[]};
const E = 24, x = (lon: number) => (lon + 74.5) * E, y = (lat: number) => (6 - lat) * E; // projeção simples: 1 grau = 24 px nos dois eixos
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const Mapa: React.FC<{dur: number; uf: string; lon: number; lat: number; nome: string; nota?: string}> = ({dur, uf, lon, lat, nome, nota}) => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, [h] = useState(() => delayRender('mapa')), [g, setG] = useState<Geo | null>(null);
  useEffect(() => {fetch(staticFile('longogol/br-uf.json')).then((r) => r.json()).then((j) => {setG(j); continueRender(h);});}, [h]);
  const k = interpolate(t, [0.9, 2.5], [0, 1], {...lim, easing: Easing.inOut(Easing.cubic)}), z = Math.exp(Math.log(1.02) * (1 - k) + Math.log(5.2) * k) * (1 + 0.006 * t);
  const cx = 485 * (1 - k) + (x(lon) + 14) * k, cy = 478 * (1 - k) + y(lat) * k, p = interpolate(t, [2.3, 2.7], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}), aceso = interpolate(t, [0.6, 1.3], [0, 1], lim), onda = ((t - 2.4) % 1.8) / 1.8;
  return (
    <AbsoluteFill style={{background: '#050608', opacity: fade(t, dur), fontFamily: SF}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}>
          {g?.features.map((f) => {const ps = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Anel[][], eh = f.properties.codarea === uf; return (
            <path key={f.properties.codarea} d={ps.flat().map((a) => 'M' + a.map(([o, l]) => `${x(o).toFixed(2)} ${y(l).toFixed(2)}`).join('L') + 'Z').join('')} fill={eh ? `rgba(127,178,255,${0.06 + 0.2 * aceso})` : '#12151a'} stroke={eh && aceso > 0.5 ? '#7FB2FF' : '#3a414c'} strokeWidth={1.6 / z} strokeLinejoin="round" />);})}
        </g>
        {p > 0 && <><circle cx={960 + (x(lon) - cx) * z} cy={540 + (y(lat) - cy) * z} r={12 + 46 * Math.max(0, onda)} fill="none" stroke="#FF5A36" strokeWidth={2} opacity={onda > 0 ? 1 - onda : 0} /><circle cx={960 + (x(lon) - cx) * z} cy={540 + (y(lat) - cy) * z} r={12 * p} fill="#FF5A36" /></>}
      </svg>
      <div style={{position: 'absolute', left: 960 + (x(lon) - cx) * z + 34, top: 540 + (y(lat) - cy) * z - 36, opacity: p}}>
        <div style={{fontWeight: 700, fontSize: 64, lineHeight: 1.1, color: '#fff', textShadow: '0 0 16px #050608, 0 0 6px #050608'}}>{nome}</div>{nota && <div style={{fontWeight: 500, fontSize: 30, color: '#c3cad5', textShadow: '0 0 12px #050608'}}>{nota}</div>}
      </div>
      <div style={{position: 'absolute', right: 80, bottom: 56, fontWeight: 500, fontSize: 22, color: '#9AA3B2'}}>Mapa: IBGE</div>
    </AbsoluteFill>
  );
};
export const TesteMapa: React.FC = () => <Mapa dur={5.5} uf="35" lon={-45.5553} lat={-23.0264} nome="Taubaté (SP)" nota="23 de dezembro de 2022" />;
