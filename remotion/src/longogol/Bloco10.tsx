// Final do vídeo longo: fecha a história (Gol prata, o motor troca dentro do raio-x), pergunta com as fotos na mesa e tela final do canal.
// A voz (voz-final.mp3) é tocada em três partes, com um respiro entre elas. Sem ronco, sem tremor e sem corte seco (pedido do dono).
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from '../ap/carros';
import {MotorAP, PADRAO} from '../ap/motor';
import {Simbolo} from '../marca/Logo';
import {Foto, Mesa} from './Motion';
import {MotorAr} from './motorAr';
import {DRONE} from './Topico';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', FT = 'longogol/fotos/';
const suave = Easing.inOut(Easing.cubic);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

/** partes da voz: [começo na tela, começo no arquivo, fim no arquivo] */
const PARTES: [number, number, number][] = [[0.7, 0, 9.76], [11.6, 9.76, 18.26], [20.8, 18.26, 23.7]];
const MESA = 11.1, CARRO2 = 20.4, FINAL = 23.7, TROCA = 5.75;
export const BLOCO10_DUR = 37.5;

// quanto da frente está em vidro: abre com o motor a ar, fecha, reabre com o AP e volta a ser lata; na 2ª vez o carro inteiro é vidro
const VIDRO = K([1.7, 2.8, 4.9, TROCA, 6.0, 7.1, 9.3, 10.5], [0, 0.36, 0.36, 0, 0, 0.36, 0.36, 0]);
const AZ = K([0, 11.2], [0.95, 0.5]), D = K([0, 11.2], [9.2, 7.9]);
const Cena: React.FC<{t: number; gol: Carro}> = ({t, gol}) => {
  const {scene, camera} = useThree(), k = camera as THREE.PerspectiveCamera, dois = t >= CARRO2, x = t - CARRO2;
  const az = dois ? -0.75 + 0.05 * x : AZ(t), d = dois ? 9.4 : D(t), el = dois ? 0.24 : 0.17, alvo = new THREE.Vector3(0, 0.6, 0.15);
  k.fov = 24; k.near = 0.05; k.far = 60; k.position.set(Math.sin(az) * Math.cos(el) * d, alvo.y + Math.sin(el) * d, alvo.z + Math.cos(az) * Math.cos(el) * d); k.lookAt(alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();
  const v = dois ? 1 : VIDRO(t), ap = dois || t > TROCA, m = Math.min(1, v / 0.3);
  abre(gol, v, dois ? 0.9 : 1.05); scene.environmentRotation.set(0, 1.5, 0); scene.environmentIntensity = 0.85; if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  return (
    <>
      {v < 1 && <primitive object={gol.solido} dispose={null} />}{v > 0 && <primitive object={gol.vidro} dispose={null} />}
      {v > 0 && <MotorNoCarroAP d={gol.d}>{ap ? <MotorAP e={PADRAO(t * 5, {inj: 1, quente: 0.3})} /> : <MotorAr e={{ang: t * 5, vidro: 0, capa: 0, ar: 0, quente: 0.5, vento: 0}} />}</MotorNoCarroAP>}
      <pointLight position={[0.8, 1.2, 2.4]} intensity={9 * m} color="#ffe6c8" distance={2.2} /><pointLight position={[-0.2, 0.8, 2.8]} intensity={7 * m} color="#dfeaff" distance={2.2} />
      <pointLight position={[3, 2.2, -0.6]} intensity={18} color="#e8f0ff" distance={7} /><pointLight position={[-3, 0.9, -3.2]} intensity={18} color="#a8ccff" distance={7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#0a0b0e" /></mesh>
    </>
  );
};
const Rotulo: React.FC<{t: number; a: number; b: number; nome: string; nota: string}> = ({t, a, b, nome, nota}) => (
  <div style={{position: 'absolute', left: 130, bottom: 110, opacity: io(t, a, a + 0.4) * io(t, b - 0.4, b, 1, 0), fontFamily: SF, color: '#fff'}}><div style={{fontWeight: 700, fontSize: 84, letterSpacing: -2}}>{nome}</div><div style={{fontWeight: 500, fontSize: 34, color: '#9AA3B2', marginTop: 8}}>{nota}</div></div>);
/** fotos caem uma a uma; escurece quando a pergunta é falada */
const Pergunta: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, q = 16.55 - MESA, e = 18.65 - MESA;
  return (
    <AbsoluteFill>
      <Mesa dur={dur} credito="Fotos: 2(L.L.K.)2, RL GNZLZ e order_242 (CC BY-SA 2.0), Wikimedia Commons · Volkswagen, divulgação">
        <Foto src={FT + 'gol-antigo-ok.jpg'} em={0.3} x={60} y={70} giro={-5} nome="" k0={0.72} /><Foto src={FT + 'gol-gl-1992-ok.jpg'} em={1.1} x={920} y={20} giro={1.5} nome="" k0={0.72} /><Foto src={FT + 'gol-bolinha-ok.jpg'} em={1.9} x={330} y={760} giro={3} nome="" k0={0.72} />
        <Foto src={FT + 'vw-g4.jpg'} em={2.7} x={1790} y={90} giro={4} nome="" k0={0.72} /><Foto src={FT + 'vw-novo.jpg'} em={3.5} x={1480} y={770} giro={-3} nome="" k0={0.72} />
      </Mesa>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.88), rgba(0,0,0,.66))', opacity: io(t, q - 0.5, q + 0.1) * io(t, dur - 0.5, dur, 1, 0)}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: SF, color: '#fff', opacity: io(t, dur - 0.6, dur - 0.1, 1, 0)}}>
        <div style={{fontWeight: 700, fontSize: 128, lineHeight: 1.08, letterSpacing: -5, opacity: io(t, q - 0.1, q + 0.4)}}>Qual foi o Gol<br />da sua família?</div>
        <div style={{fontWeight: 700, fontSize: 66, letterSpacing: -2, marginTop: 40, color: LAR, opacity: io(t, e, e + 0.4)}}>Escreve o ano e a cor</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** tela final: o quadro da direita (820×461) e o círculo embaixo do nome são os lugares dos elementos de "tela final" do YouTube */
export const QUADRO = {x: 980, y: 300, w: 820, h: 461}, CIRCULO = {x: 150, y: 640, d: 190};
const TelaFinal: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, a = (x: number) => io(t, x, x + 0.7);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 45%, #14171c, #050608 70%)', fontFamily: SF, color: '#fff', opacity: io(t, 0, 0.7) * io(t, dur - 1.8, dur - 0.2, 1, 0)}}>
      <div style={{position: 'absolute', left: 130, top: 300, display: 'flex', alignItems: 'center', gap: 40, opacity: a(0.2)}}>
        <Simbolo size={250} />
        <div style={{lineHeight: 0.95}}><div style={{fontWeight: 700, fontSize: 150, letterSpacing: -4}}>8 Mil</div><div style={{fontWeight: 500, fontSize: 56, letterSpacing: 24, color: '#9AA3B2', marginTop: 14, marginLeft: 6}}>GIROS</div></div>
      </div>
      <div style={{position: 'absolute', left: CIRCULO.x, top: CIRCULO.y, width: CIRCULO.d, height: CIRCULO.d, borderRadius: '50%', border: '2px solid rgba(255,255,255,.16)', boxSizing: 'border-box', opacity: a(1)}} />
      <div style={{position: 'absolute', left: CIRCULO.x + CIRCULO.d + 40, top: CIRCULO.y + 48, opacity: a(1)}}><div style={{fontWeight: 700, fontSize: 58, letterSpacing: -1.5}}>Se inscreve</div><div style={{fontWeight: 500, fontSize: 30, color: '#9AA3B2', marginTop: 6}}>@oitomilgiros</div></div>
      <div style={{position: 'absolute', left: QUADRO.x, top: QUADRO.y - 62, fontWeight: 500, fontSize: 32, color: '#c3cad5', opacity: a(1.4)}}>Assiste também</div>
      <div style={{position: 'absolute', left: QUADRO.x, top: QUADRO.y, width: QUADRO.w, height: QUADRO.h, borderRadius: 14, border: '2px solid rgba(255,255,255,.16)', background: 'rgba(255,255,255,.025)', boxSizing: 'border-box', opacity: a(1.4)}} />
    </AbsoluteFill>
  );
};
export const Bloco10: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), cs = useCarrosAP(), VOZ = staticFile('longogol/voz/voz-final.mp3');
  const carro = t < MESA + 0.1 || (t >= CARRO2 && t < FINAL + 0.8), preto = t < CARRO2 ? Math.max(io(t, 0, 0.9, 1, 0), io(t, MESA - 0.5, MESA)) : io(t, CARRO2, CARRO2 + 0.5, 1, 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {cs && carro && <>
        <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Estudio /><Cena t={t} gol={cs[2]} />
          <EffectComposer multisampling={8}><Bloom intensity={0.4} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
        </ThreeCanvas>
        <Rotulo t={t} a={2.1} b={5.3} nome="Motor do Fusca" nota="1980, a ar" /><Rotulo t={t} a={6.5} b={9.9} nome="Motor AP" nota="a água" />
        <AbsoluteFill style={{background: '#000', opacity: preto}} />
      </>}
      <Sequence from={s(MESA)} durationInFrames={s(CARRO2) - s(MESA)}><Pergunta dur={CARRO2 - MESA} /></Sequence>
      <Sequence from={s(FINAL)}><TelaFinal dur={BLOCO10_DUR - FINAL} /></Sequence>
      {PARTES.map(([em, de, ate]) => <Sequence key={em} from={s(em)} durationInFrames={s(ate - de)}><Audio src={VOZ} startFrom={s(de)} /></Sequence>)}
      {DRONE && <Sequence from={s(CARRO2)}><Audio src={staticFile(DRONE.src)} volume={(f) => DRONE.vol * interpolate(f / fps, [0, 2, BLOCO10_DUR - CARRO2 - 4, BLOCO10_DUR - CARRO2 - 0.2], [0, 1, 1, 0], lim)} /></Sequence>}
    </AbsoluteFill>
  );
};
