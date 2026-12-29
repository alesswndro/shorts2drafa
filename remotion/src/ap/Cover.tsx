// Capas do motor AP (9x16 e 3x4). Principal: Gol em raio-x com o AP. Mistério: só o motor aberto, sem entregar qual é.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {Cam, Tela} from '../ea888/Cover';
import {MotorNoCarroAP, useCarrosAP} from './carros';
import {MotorAP, PADRAO} from './motor';
const GolCapa: React.FC<{c: Carro; alto: boolean}> = ({c, alto}) => {
  abre(c, 1, 0.8); const [x, y, z] = c.d.motor;
  return (
    <>
      <Cam alvo={[0, alto ? 0.72 : 0.95, 0.35]} az={0.5} el={0.24} d={alto ? 12.6 : 10} env={0.7} />
      <primitive object={c.vidro} dispose={null} /><MotorNoCarroAP d={c.d}><MotorAP e={PADRAO(0.7, {quente: 0.9})} /></MotorNoCarroAP>
      <pointLight position={[x + 0.6, y + 0.95, z + 0.7]} intensity={15} color="#ffd9b0" distance={2.6} />
      <pointLight position={[x - 0.6, y + 0.5, z + 0.9]} intensity={8} color="#dfeaff" distance={2.4} />
    </>
  );
};
export const CoverAP: React.FC<{h: number; misterio?: boolean}> = ({h, misterio = false}) => {
  useSF(); const cs = useCarrosAP(), alto = h > 1500;
  return (
    <AbsoluteFill style={{background: '#050608', fontFamily: SF}}>
      {misterio && <Tela w={1080} h={h} top={0}>
        <Cam alvo={[0.01, alto ? 0.24 : 0.29, 0]} az={-0.5} el={0.27} d={alto ? 2.35 : 2} env={0.75} />
        <MotorAP e={PADRAO(0.9, {blocoVidro: 1, cabVidro: 1})} />
        <spotLight position={[0.2, 2.4, 1.4]} intensity={14} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
        <pointLight position={[-1.4, 0.6, -0.9]} intensity={3} color="#a8ccff" distance={4} />
      </Tela>}
      {!misterio && cs && <Tela w={1080} h={h} top={0}><GolCapa c={cs[2]} alto={alto} /></Tela>}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: alto ? 250 : 80}}>
        <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 10, color: '#9AA3B2'}}>{misterio ? '4 CILINDROS · 8 VÁLVULAS' : 'VOLKSWAGEN · MOTOR AP'}</div>
        <div style={{marginTop: 24, fontWeight: 700, fontSize: misterio && alto ? 142 : 126, lineHeight: 0.98, letterSpacing: -4, color: '#fff', textAlign: 'center', whiteSpace: 'nowrap'}}>
          {misterio ? <>Qual <span style={{color: '#FF5A36'}}>motor</span><br />é esse?</> : <>O Brasil não<br /><span style={{color: '#FF5A36'}}>larga</span> esse motor</>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
