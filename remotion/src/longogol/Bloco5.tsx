// Bloco 5 do vídeo longo: motor 1600 e a chegada do Voyage. O tempo t é o de voz-04-06.mp3 (o bloco começa em INI).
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
import {Irmaos} from './Motion';
import {Janela, Trecho} from './Reportagem';
import {EstadoAr, MotorAr} from './motorAr';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

const INI = 32.6, COMERCIAL = 42.6, MESA = 48, GARAGEM = 52.4, FIM = 58.8; // a voz acaba em 57,9; a cena segura mais um pouco antes do tópico
export const BLOCO5_DUR = FIM - INI;
const CRESCE = 36.05;
const estado = (t: number): EstadoAr => ({ang: Math.PI * 2 * 0.6 * t, vidro: interpolate(t, [34.6, 35.4, 37.2, 37.9], [0, 1, 1, 0], lim), capa: 0, ar: interpolate(t, [40.9, 41.5], [0, 1], lim), vento: 0.24 * t, quente: 0.45 * io(t, 41, 42), diam: 1 + (85.5 / 77 - 1) * io(t, CRESCE, CRESCE + 0.7)});
const kt = [INI, 34.6, 35.9, 37.2, 38.2, 40.6, 42.6];
const AZ = K(kt, [-1.0, -0.8, -0.35, -0.3, -0.6, -0.72, -1.0]), EL = K(kt, [0.2, 0.45, 0.72, 0.7, 0.32, 0.28, 0.24]), DI = K(kt, [1.85, 1.8, 1.5, 1.5, 1.8, 1.85, 1.95]), AX = K(kt, [0.3, 0.3, 0.26, 0.26, 0.28, 0.32, 0.38]);
const orb = (alvo: THREE.Vector3, az: number, el: number, d: number) => alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
const Camera: React.FC<{pos: THREE.Vector3; alvo: THREE.Vector3; fov: number}> = ({pos, alvo, fov}) => {const k = useThree().camera as THREE.PerspectiveCamera; k.fov = fov; k.near = 0.05; k.far = 60; k.position.copy(pos); k.lookAt(alvo); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null;};

const CenaMotor: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree(), alvo = V(AX(t), 0.05, 0), pos = orb(alvo, AZ(t), EL(t), DI(t)), c = pos.clone().setY(0).normalize();
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.75;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  return (
    <>
      <Camera pos={pos} alvo={alvo} fov={28} /><MotorAr e={estado(t)} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.6} color="#dfeaff" distance={4} />
      <pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4} color="#a8ccff" distance={4} /><pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3} color="#cfe0ff" distance={4} />
    </>
  );
};
/** Gol parado na garagem e o Voyage encostando do lado, os dois em raio-x */
const CHEGA = [54.7, 56.9] as const, GX = -1.2, VX = 1.2;
const CenaGaragem: React.FC<{t: number; gol: Carro; voy: Carro}> = ({t, gol, voy}) => {
  const {scene} = useThree(), k = interpolate(t, [...CHEGA], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}), z = -16 * (1 - k), ab = io(t, CHEGA[0] - 0.6, CHEGA[1]);
  const alvo = V(GX * (1 - ab), 0.5, 0.2), pos = orb(alvo, 0.34 - 0.2 * ab - 0.01 * (t - GARAGEM), 0.23, 8.6 + 2.2 * ab);
  abre(gol, 1, 0.9); abre(voy, 1, 1.35 * io(t, CHEGA[0], CHEGA[0] + 0.8));
  scene.environmentRotation.set(0, 0.9, 0); scene.environmentIntensity = 0.75; if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  const luz = (x: number, zz: number, i: number) => <><pointLight position={[x + 0.6, 1.35, zz + 1.95]} intensity={11 * i} color="#ffe6c8" distance={2.6} /><pointLight position={[x + 0.3, 0.8, zz + 2.5]} intensity={8 * i} color="#dfeaff" distance={2.6} /></>;
  return (
    <>
      <Camera pos={pos} alvo={alvo} fov={24} />
      <group position={[GX, 0, 0]}><primitive object={gol.vidro} dispose={null} /><MotorNoCarroAP d={gol.d}><MotorAr e={{ang: 1.4 * t, vidro: 0, capa: 0, ar: 0, quente: 0.3, vento: 0}} /></MotorNoCarroAP></group>
      {t > CHEGA[0] && <group position={[VX, 0, z]}><primitive object={voy.vidro} dispose={null} /><MotorNoCarroAP d={voy.d}><MotorAP e={PADRAO(5 * t, {inj: 0, quente: 0.15})} /></MotorNoCarroAP></group>}
      {luz(GX, 0, 1)}{luz(VX, z, k)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
    </>
  );
};
const Numero: React.FC<{t: number; a: number; b: number; valor: string; un: string; rotulo: string; cor?: string}> = ({t, a, b, valor, un, rotulo, cor = '#fff'}) => {
  const o = io(t, a, a + 0.35) * io(t, b - 0.3, b, 1, 0); if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 1120, top: 340, opacity: o, fontFamily: SF, color: cor, whiteSpace: 'nowrap'}}><div style={{fontWeight: 700, fontSize: 250, lineHeight: 1, letterSpacing: -10, fontVariantNumeric: 'tabular-nums'}}>{valor}{un && <span style={{fontWeight: 500, fontSize: 76, letterSpacing: 0, color: CINZA, marginLeft: 24}}>{un}</span>}</div><div style={{fontWeight: 500, fontSize: 34, letterSpacing: 6, color: CINZA, marginTop: 18}}>{rotulo}</div></div>;
};
const Etiqueta: React.FC<{t: number; em: number; x: number; nome: string; nota: string; cor: string}> = ({t, em, x, nome, nota, cor}) => (
  <div style={{position: 'absolute', left: x, width: 700, marginLeft: -350, bottom: 105, textAlign: 'center', fontFamily: SF, opacity: io(t, em, em + 0.4)}}><div style={{fontWeight: 700, fontSize: 72, letterSpacing: -2, color: '#fff'}}>{nome}</div><div style={{fontWeight: 500, fontSize: 40, color: cor, marginTop: 4}}>{nota}</div></div>);

export const Bloco5: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = INI + useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), cs = useCarrosAP();
  const seq = (a: number, b: number, f: (d: number) => React.ReactNode) => <Sequence from={s(a - INI)} durationInFrames={s(b - a)}>{f(b - a)}</Sequence>;
  const motor = t < COMERCIAL, gar = t >= GARAGEM, cc = io(t, CRESCE, CRESCE + 0.7), cv = io(t, 38.3, 39.6);
  const corte = motor ? Math.max(io(t, INI, INI + 0.4, 1, 0), io(t, COMERCIAL - 0.35, COMERCIAL)) : gar ? Math.max(io(t, GARAGEM, GARAGEM + 0.4, 1, 0), io(t, FIM - 0.45, FIM - 0.03)) : 0;
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {cs && (motor || gar) && <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio />{motor ? <CenaMotor t={t} /> : <CenaGaragem t={t} gol={cs[2]} voy={cs[1]} />}
        <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      <Numero t={t} a={33.1} b={35.1} valor="1981" un="" rotulo="UM ANO DEPOIS" />
      <Numero t={t} a={35.35} b={37.6} valor={(Math.round((1300 + 300 * cc) / 10) * 10).toLocaleString('pt-BR')} un="" rotulo="CILINDROS MAIORES" />
      <Numero t={t} a={37.65} b={41.0} valor={String(Math.round(42 + 9 * cv))} un="cv" rotulo="GOL 1600, 1981" />
      <Numero t={t} a={41.0} b={42.6} valor="A ar" un="" rotulo="AINDA" cor={LAR} />
      {(motor || gar) && <AbsoluteFill style={{background: '#000', opacity: corte}} />}
      {gar && <div style={{opacity: 1 - corte}}><Etiqueta t={t} em={52.9} x={960 - 440 * io(t, CHEGA[0] - 0.6, CHEGA[1])} nome="Gol" nota="motor a ar" cor={CINZA} /><Etiqueta t={t} em={56.6} x={1290} nome="Voyage" nota="motor a água" cor={LAR} /></div>}
      {seq(COMERCIAL, MESA, (d) => <Janela dur={d} prop={4 / 3} fonte="Comercial Volkswagen, 1983 · Samuel Martins"><Trecho src={staticFile('longogol/arquivo/4-voyage.mp4')} de={4.95} dur={d} volume={0.1} ritmo={0.88} corte={1.04} /></Janela>)}
      {seq(MESA, GARAGEM, (d) => <Irmaos dur={d} notas={2.95} />)}
      <Audio src={staticFile('longogol/voz/voz-04-06.mp3')} startFrom={s(INI)} volume={(f) => interpolate(f / fps, [58.05 - INI, 58.25 - INI], [1, 0], lim)} />
    </AbsoluteFill>
  );
};
