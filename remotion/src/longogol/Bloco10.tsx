// Bloco 10 do vídeo longo: pergunta e os dois roncos. t = segundos na tela; a voz (voz-10.mp3) para no ronco a ar e volta em VOLTA.
import React, {useMemo} from 'react';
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
import {Foto, Mesa} from './Motion';
import {MotorAr} from './motorAr';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', FT = 'longogol/fotos/';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

const DOIS = 4.45, ANO = 7.6, AR = 9.2, DUR_AR = 4.2, VOLTA = AR + DUR_AR, AP = VOLTA + (10.54 - 9.3), RAP = VOLTA + (11.14 - 9.3), CORTE = RAP + 4.75;
export const BLOCO10_DUR = CORTE + 0.6; // 0,6 s de preto depois do corte seco
/** som real de um Gol BX 1981 a ar (Gustavo Brasil Antigos), no escapamento. forca: [segundo do trecho, 0–1] acompanha as aceleradas */
const SOM_AR = {src: 'longogol/sons/ar-aceleradas.wav', de: 0, vol: 0.8};
const FORCA_AR: [number, number][] = [[0, 0.12], [0.5, 0.12], [0.9, 0.85], [1.5, 0.8], [2.1, 0.25], [2.4, 0.5], [3.1, 1], [3.6, 0.6], [4.2, 0.25]];
const FORCA_AP: [number, number][] = [[0, 0.17], [0.6, 0.53], [1.5, 0.8], [3.3, 1], [4.8, 1]]; // curva das aceleradas do ap-aceleradas-1.wav, medida no Short
const val = (ps: [number, number][], x: number) => interpolate(x, ps.map((p) => p[0]), ps.map((p) => p[1]), lim);
const fAr = (t: number) => (t < AR || t > VOLTA ? 0 : val(FORCA_AR, t - AR)), fAp = (t: number) => (t < RAP ? 0 : val(FORCA_AP, t - RAP));
const giro = (f: (t: number) => number, de: number) => (t: number) => {let a = 0; for (let x = de; x < t; x += 1 / 60) a += (f(x) > 0 ? 0.7 + 4.5 * f(x) : 0) / 60; return a * Math.PI * 2;};
const gAr = giro(fAr, AR), gAp = giro(fAp, RAP);

const GX = 1.85, kt = [DOIS, 6.7, 8.3, AR, VOLTA, VOLTA + 1.1, RAP, CORTE];
const X = K(kt, [0, 0, -GX, -GX, -GX, GX, GX, GX]), D = K(kt, [13.2, 12.4, 6.7, 6.4, 5.7, 6.8, 6.4, 4.9]), AZ = K(kt, [0.1, 0.14, 0.42, 0.42, 0.3, -0.36, -0.34, -0.2]), EL = K(kt, [0.2, 0.2, 0.24, 0.24, 0.26, 0.22, 0.22, 0.27]), Z = K(kt, [0.2, 0.2, 0.8, 0.8, 0.95, 0.8, 0.8, 1.0]);
const Cena: React.FC<{t: number; gol: Carro}> = ({t, gol}) => {
  const {scene, camera} = useThree(), outro = useMemo(() => gol.vidro.clone(true), [gol]), k = camera as THREE.PerspectiveCamera, f = Math.max(fAr(t), fAp(t));
  const tr = 0.009 * f, alvo = V(X(t) + tr * Math.sin(t * 97), 0.52 + tr * Math.sin(t * 131), Z(t)), az = AZ(t), el = EL(t), d = D(t);
  k.fov = 24; k.near = 0.05; k.far = 60; k.position.copy(alvo).add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d)); k.lookAt(alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();
  abre(gol, 1, 0.35 + 0.55 * Math.max(io(t, 7.2, 8), 0));
  scene.environmentRotation.set(0, 0.9, 0); scene.environmentIntensity = 0.75; if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  const l1 = 0.12 + 0.88 * io(t, 7.0, 7.7) * io(t, VOLTA, VOLTA + 0.7, 1, 0.1), l2 = 0.12 + 1.0 * io(t, AP - 0.05, AP + 0.2);
  const luz = (x: number, i: number, q: number) => <><pointLight position={[x + 0.6, 1.35, 1.95]} intensity={11 * i} color="#ffe6c8" distance={2.6} /><pointLight position={[x + 0.3, 0.8, 2.5]} intensity={8 * i} color="#dfeaff" distance={2.6} /><pointLight position={[x - 0.3, 0.3, 1.2]} intensity={5 * q} color="#ff5a1e" distance={1.7} /></>;
  return (
    <>
      <group position={[-GX, 0, 0]}><primitive object={gol.vidro} dispose={null} /><MotorNoCarroAP d={gol.d}><MotorAr e={{ang: gAr(t), vidro: 0, capa: 0, ar: 0, quente: 0.2 + 0.4 * fAr(t), vento: 0}} /></MotorNoCarroAP></group>
      <group position={[GX, 0, 0]}><primitive object={outro} dispose={null} /><MotorNoCarroAP d={gol.d}><MotorAP e={PADRAO(gAp(t), {inj: 1, quente: 0.85 * fAp(t)})} /></MotorNoCarroAP></group>
      {luz(-GX, l1, 0.5 * fAr(t))}{luz(GX, l2, 0.9 * fAp(t))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
    </>
  );
};
/** as fotos na mesa e a pergunta escrita por cima */
const Pergunta: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill>
      <Mesa dur={dur} credito="Fotos: 2(L.L.K.)2, RL GNZLZ e order_242 (CC BY-SA 2.0), Wikimedia Commons · Volkswagen, divulgação">
        <Foto src={FT + 'gol-antigo-ok.jpg'} em={0} x={60} y={70} giro={-5} nome="" k0={0.72} /><Foto src={FT + 'vw-g4.jpg'} em={0.55} x={1790} y={90} giro={4} nome="" k0={0.72} />
        <Foto src={FT + 'gol-gl-1992-ok.jpg'} em={0.25} x={920} y={20} giro={1.5} nome="" k0={0.72} /><Foto src={FT + 'gol-bolinha-ok.jpg'} em={0.8} x={330} y={760} giro={3} nome="" k0={0.72} /><Foto src={FT + 'vw-novo.jpg'} em={1.05} x={1480} y={770} giro={-3} nome="" k0={0.72} />
      </Mesa>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.86), rgba(0,0,0,.62))', opacity: io(t, 0.9, 1.4) * io(t, dur - 0.5, dur, 1, 0)}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: SF, color: '#fff', opacity: io(t, dur - 0.5, dur - 0.1, 1, 0)}}>
        <div style={{fontWeight: 700, fontSize: 128, lineHeight: 1.08, letterSpacing: -5, opacity: io(t, 0.95, 1.35)}}>Qual foi o Gol<br />da sua família?</div>
        <div style={{fontWeight: 700, fontSize: 66, letterSpacing: -2, marginTop: 40, color: LAR, opacity: io(t, 3.0, 3.35)}}>Escreve o ano e a cor</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Nome: React.FC<{t: number; a: number; b: number; nome: string; nota?: string; cor?: string}> = ({t, a, b, nome, nota, cor = '#fff'}) => {
  const o = io(t, a, a + 0.25) * io(t, b - 0.3, b, 1, 0); return o <= 0 ? null : <div style={{position: 'absolute', left: 130, bottom: 100, opacity: o, fontFamily: SF}}><div style={{fontWeight: 700, fontSize: 160, lineHeight: 1, letterSpacing: -6, color: cor}}>{nome}</div>{nota && <div style={{fontWeight: 500, fontSize: 38, color: '#c3cad5', marginTop: 10}}>{nota}</div>}</div>;
};
export const Bloco10: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), cs = useCarrosAP(), VOZ = staticFile('longogol/voz/voz-10.mp3');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {cs && t >= DOIS && t < CORTE && <>
        <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Estudio /><Cena t={t} gol={cs[2]} />
          <EffectComposer multisampling={8}><Bloom intensity={0.4} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
        </ThreeCanvas>
        <Nome t={t} a={ANO} b={VOLTA} nome="1980" nota="motor a ar" /><Nome t={t} a={AP} b={99} nome="AP" cor={LAR} />
        <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: '#c3cad5', opacity: io(t, AR, AR + 0.4) * io(t, VOLTA - 0.4, VOLTA, 1, 0)}}>Som: Gol BX 1981, motor a ar · Gustavo Brasil Antigos</div>
        <div style={{position: 'absolute', right: 130, bottom: 110, fontFamily: SF, fontWeight: 500, fontSize: 34, color: '#c3cad5', opacity: io(t, RAP + 0.6, RAP + 1)}}>Comenta o ano e a cor do Gol da sua família</div>
        <AbsoluteFill style={{background: '#000', opacity: io(t, DOIS, DOIS + 0.5, 1, 0)}} />
      </>}
      <Sequence durationInFrames={s(DOIS)}><Pergunta dur={DOIS} /></Sequence>
      <Sequence durationInFrames={s(AR)}><Audio src={VOZ} /></Sequence>
      <Sequence from={s(VOLTA)} durationInFrames={s(RAP - VOLTA)}><Audio src={VOZ} startFrom={s(9.3)} /></Sequence>
      {<Sequence from={s(AR)} durationInFrames={s(DUR_AR)}><Audio src={staticFile(SOM_AR.src)} startFrom={s(SOM_AR.de)} volume={(f) => SOM_AR.vol * interpolate(f / fps, [0, 0.12, DUR_AR - 0.4, DUR_AR], [0, 1, 1, 0], lim)} /></Sequence>}
      <Sequence from={s(RAP)} durationInFrames={s(CORTE) - s(RAP)}><Audio src={staticFile('ap/sons/ap-aceleradas-1.wav')} volume={(f) => interpolate(f / fps, [0, 0.1, 3, 4.7], [0, 0.6, 0.8, 0.9], lim)} /></Sequence>
    </AbsoluteFill>
  );
};
