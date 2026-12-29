// Bloco 4 do vídeo longo: o motor a ar. Tempos pelas pausas de voz-04-06.mp3 (1,05×); em RONCO a voz para 5 s pro motor falar.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {abre, Carro} from '../ea888/carros';
import {MotorNoCarroAP, useCarrosAP} from '../ap/carros';
import {fade, Janela, Trecho} from './Reportagem';
import {EstadoAr, MotorAr, VENT} from './motorAr';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', AZUL = '#7FB2FF';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});
const janela = (t: number, a: number, b: number, d = 0.35) => interpolate(t, [a, a + d, b - d, b], [0, 1, 1, 0], lim);
/** arquivo do som real do motor a ar (Gol ou Fusca), quando o dono mandar */
const SOM_AR = {src: 'longogol/sons/ar-lenta.wav', de: 0}; // Gol BX 1981 (Gustavo Brasil Antigos)

export const RONCO: [number, number] = [28.95, 33.95];
const PULO = RONCO[1] - RONCO[0], FUSCA = 24.25, GOL = 26.35, POVO = RONCO[1];
export const BLOCO4_DUR = 32.75 + PULO;

const RPS: [number, number][] = [[0, 0.55], [FUSCA, 0.55], [GOL, 0.8], [RONCO[0], 0.8], [29.6, 2.2], [30.4, 1.1], [31.1, 1.1], [32.2, 4], [33.1, 4], [33.9, 1.2], [40, 1]];
const voltas = (t: number) => {let v = 0; for (let i = 1; i < RPS.length && t > RPS[i - 1][0]; i++) {const [a, x] = RPS[i - 1], [b, y] = RPS[i], f = Math.min(t, b), z = x + ((y - x) * (f - a)) / (b - a); v += ((x + z) / 2) * (f - a);} return v;};
const forca = (t: number) => (t < RONCO[0] ? 0 : interpolate(t, RPS.map((r) => r[0]), RPS.map((r) => r[1] / 4), lim));
// "a temperatura sobe e desce o tempo todo"
const temp = (t: number) => 0.5 + 0.34 * Math.sin((t - 15.9) * 2.5) + 0.13 * Math.sin((t - 15.9) * 6.1 + 1);
const estado = (t: number): EstadoAr => ({
  ang: Math.PI * 2 * voltas(t),
  vidro: interpolate(t, [1, 1.7, 3.6, 4.2], [0, 1, 1, 0], lim),
  capa: interpolate(t, [0.9, 1.6], [1, 0], lim),
  ar: interpolate(t, [6.8, 7.7, 11.5, 12.1], [0, 1, 1, 0], lim),
  vento: 0.24 * t,
  quente: t < 15 ? 0.45 * janela(t, 9.4, 14.6, 0.9) : t < 24.5 ? io(t, 15.7, 16.4) * (0.1 + 0.95 * temp(t)) : 0.35 * forca(t),
});

// câmera em órbita: az 0 = lado do motorista, −π/2 = frente do carro (ventoinha)
const kt = [0, 1.0, 2.6, 3.9, 6.3, 8.2, 9.9, 11.3, 12.4, 14.6, 16.2, 21.8, 24.2];
const AZ = K(kt, [-1.35, -1.1, -0.72, -0.6, -0.95, -1.3, -0.55, -0.35, -0.55, -0.75, -0.62, -0.38, -0.3]);
const EL = K(kt, [0.12, 0.35, 1.05, 0.95, 0.34, 0.2, 0.22, 0.2, 0.26, 0.32, 0.26, 0.22, 0.2]);
const DI = K(kt, [1.3, 1.65, 1.72, 1.7, 1.8, 1.6, 1.3, 1.25, 1.85, 1.9, 1.75, 1.7, 1.85]);
const AX = K(kt, [-0.1, -0.05, 0, -0.08, -0.12, -0.18, -0.02, 0, -0.3, -0.3, 0.26, 0.26, 0.26]);
const AY = K(kt, [0.1, 0.07, 0.0, 0.0, 0.06, 0.08, 0.02, -0.01, 0.05, 0.05, 0.05, 0.05, 0.05]);
const noCarro = (t: number) => t >= GOL - 0.1 && t < RONCO[0];
const cam = (t: number) => {
  let az: number, el: number, d: number, alvo: THREE.Vector3;
  if (noCarro(t)) {az = 0.95 - 0.1 * (t - GOL); el = 0.2; d = 11.2 - 0.5 * (t - GOL); alvo = V(0, 0.55, 0.35);}
  else if (t >= RONCO[0]) {const u = t - RONCO[0], f = forca(t) * 0.005; az = -1.12 + 0.13 * u; el = 0.2; d = 1.75 - 0.07 * u; alvo = V(-0.06 + f * Math.sin(t * 97), 0.07 + f * Math.sin(t * 131), 0);}
  else {az = AZ(t) + 0.012 * Math.sin(t * 0.9); el = EL(t); d = DI(t); alvo = V(AX(t), AY(t), 0);}
  return {alvo, pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d))};
};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = noCarro(t) ? 22 : 28; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); return null;};
const naTela = (p: THREE.Vector3, t: number) => {const k = new THREE.PerspectiveCamera(28, 16 / 9, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * 1920, (-v.y * 0.5 + 0.5) * 1080];};

const CenaMotor: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree(), c = cam(t).pos.clone().setY(0).normalize(), luz = interpolate(t, [0, 0.9], [0.25, 1], lim);
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.75 * luz;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  return (
    <>
      <MotorAr e={estado(t)} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15 * luz} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.6 * luz} color="#dfeaff" distance={4} />
      <pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4 * luz} color="#a8ccff" distance={4} />
      <pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3 * luz} color="#cfe0ff" distance={4} />
    </>
  );
};
const CenaGol: React.FC<{t: number; c: Carro}> = ({t, c}) => {
  const {scene} = useThree(), [x, y, z] = c.d.motor; abre(c, 1, 0.95);
  scene.environmentRotation.set(0, 0.9, 0); scene.environmentIntensity = 0.75; if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  return (
    <group>
      <primitive object={c.vidro} dispose={null} />
      <MotorNoCarroAP d={c.d}><MotorAr e={{...estado(t), capa: 0, quente: 0.55 * io(t, GOL + 0.6, GOL + 1.3)}} /></MotorNoCarroAP>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
      <pointLight position={[x + 0.6, y + 0.95, z + 0.6]} intensity={11} color="#ffe6c8" distance={2.6} /><pointLight position={[x + 0.9, y + 0.5, z + 0.9]} intensity={7} color="#dfeaff" distance={2.6} />
    </group>
  );
};

type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const ROTULOS: Rot[] = [
  {em: 2.35, ate: 3.6, p: V(-0.02, 0.05, 0.15), texto: '2 CILINDROS', dx: 250, dy: 150}, {em: 2.6, ate: 3.6, p: V(0.02, 0.05, -0.15), texto: '2 CILINDROS', dx: -250, dy: -150},
  {em: 8.35, ate: 9.6, p: V(VENT.x - 0.03, VENT.y + 0.1, 0.06), texto: 'VENTOINHA', dx: 330, dy: -120},
  {em: 9.95, ate: 11.6, p: V(-0.06, 0.045, 0.16), texto: 'ALETAS', dx: -330, dy: 330},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const a = interpolate(t, [r.em, r.em + 0.4], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.3], [1, 0], lim); if (a <= 0) return null;
  const [x, y] = naTela(r.p, t), k = Math.min(1, a * 1.4), x2 = x + r.dx, y2 = y + r.dy, dir = r.dx > 0;
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={1920} height={1080}><path d={`M${x} ${y} L${x + r.dx * k} ${y + r.dy * k}`} stroke={AZUL} strokeWidth={2.5} fill="none" /><circle cx={x} cy={y} r={6} fill={AZUL} /></svg>
      <div style={{position: 'absolute', top: y2 - 24, [dir ? 'left' : 'right']: dir ? x2 + 18 : 1920 - x2 + 18, whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: SF, fontWeight: 500, fontSize: 36, letterSpacing: 4, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};
/** palavra que aparece e é riscada */
const Riscado: React.FC<{t: number; em: number; risca: number; ate: number; texto: string; y: number}> = ({t, em, risca, ate, texto, y}) => (
  <div style={{position: 'absolute', left: 130, top: y, opacity: janela(t, em, ate, 0.3), fontFamily: SF, fontWeight: 700, fontSize: 84, letterSpacing: -2, color: io(t, risca, risca + 0.3) > 0.5 ? '#6b7380' : '#fff'}}>{texto}<div style={{position: 'absolute', left: -8, top: '54%', height: 7, background: LAR, width: `calc(${io(t, risca, risca + 0.35) * 100}% + ${16 * io(t, risca, risca + 0.35)}px)`}} /></div>);
const Qualidades: React.FC<{t: number}> = ({t}) => (
  <>{([[12.0, 'Simples'], [12.75, 'Barato'], [13.35, 'Aguenta tudo']] as const).map(([em, x], i) => <div key={x} style={{position: 'absolute', left: 130, top: 380 + i * 108, opacity: io(t, em, em + 0.3) * io(t, 14.5, 14.9, 1, 0), fontFamily: SF, fontWeight: 700, fontSize: 84, letterSpacing: -2, color: '#fff'}}>{x}</div>)}</>);
/** curva da temperatura desenhada junto com o brilho do motor; ilustrativa, sem número */
const Grafico: React.FC<{t: number}> = ({t}) => {
  const o = janela(t, 16.0, 22.1, 0.4); if (o <= 0) return null;
  const W = 640, H = 300, a = 16.2, f = Math.min(t, 21.7), px = (s: number) => ((s - a) / 5.5) * W, py = (s: number) => H - temp(s) * H, n = Math.max(2, Math.round((f - a) * 40));
  const d = Array.from({length: n + 1}, (_, i) => {const s = a + ((f - a) * i) / n; return `${i ? 'L' : 'M'}${px(s).toFixed(1)} ${py(s).toFixed(1)}`;}).join(' ');
  return (
    <div style={{position: 'absolute', left: 1130, top: 330, opacity: o, fontFamily: SF}}>
      <div style={{fontWeight: 500, fontSize: 32, letterSpacing: 6, color: CINZA, marginBottom: 30}}>TEMPERATURA DO MOTOR</div>
      <svg width={W + 20} height={H + 30} style={{overflow: 'visible'}}>
        <path d={`M0 0 V${H + 12} H${W}`} stroke="#2f353e" strokeWidth={3} fill="none" />
        <defs><linearGradient id="calor" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0.15" stopColor={LAR} /><stop offset="0.85" stopColor={AZUL} /></linearGradient></defs>
        {t > a + 0.05 && <><path d={d} stroke="url(#calor)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={px(f)} cy={py(f)} r={11} fill="#fff" /></>}
      </svg>
    </div>
  );
};
const Cavalos: React.FC<{t: number}> = ({t}) => {
  const o = io(t, 22.75, 23.1) * io(t, 23.95, 24.25, 1, 0); if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 1130, top: 330, opacity: o, fontFamily: SF, color: '#fff'}}><div style={{fontWeight: 700, fontSize: 300, lineHeight: 1, letterSpacing: -12}}>42<span style={{fontWeight: 500, fontSize: 80, letterSpacing: 0, color: CINZA, marginLeft: 26}}>cv</span></div><div style={{fontWeight: 500, fontSize: 34, letterSpacing: 6, color: CINZA, marginTop: 16}}>GOL 1300, 1980</div></div>;
};
const Texto: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => <div style={{position: 'absolute', left: 130, bottom: 120, opacity: janela(t, a, b, 0.3), fontFamily: SF, color: '#fff'}}>{children}</div>;
/** comercial do Fusca com o motor marcado na traseira (carro visto de cima, frente pra baixo) */
const Fusca: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), s = useCurrentFrame() / fps, k = io(s, 0.5, 1);
  return (
    <Janela dur={dur} prop={4 / 3} fonte="Comercial Volkswagen, anos 70 · AutoBR">
      <Trecho src={staticFile('longogol/arquivo/2-fusca.mp4')} de={5} dur={dur} volume={0} />
      <div style={{position: 'absolute', left: '14.5%', top: '10.5%', width: '20.5%', height: '13%', border: `5px solid ${LAR}`, borderRadius: 14, background: 'rgba(255,90,54,.28)', opacity: k, transform: `scale(${1.25 - 0.25 * k})`}} />
      <div style={{position: 'absolute', left: '39%', top: '13%', fontFamily: SF, fontWeight: 700, fontSize: 50, color: '#fff', opacity: k}}>Motor atrás</div>
    </Janela>
  );
};
/** o motor de verdade funcionando: dois trechos limpos da gravação, com o som corrido por cima */
const MotorReal: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), c = Math.round(3 * fps), src = staticFile('longogol/arquivo/4-gol-bx-1981.mp4'), st = {width: '100%', height: '100%', objectFit: 'cover'} as const;
  return (
    <Janela dur={dur} fonte="Gol BX 1981, motor a ar · Gustavo Brasil Antigos">
      <Sequence durationInFrames={c}><OffthreadVideo muted src={src} startFrom={Math.round(5.7 * fps)} style={st} /></Sequence>
      <Sequence from={c}><OffthreadVideo muted src={src} startFrom={Math.round(12.5 * fps)} style={st} /></Sequence>
    </Janela>
  );
};
const Povo: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), s = useCurrentFrame() / fps, k = io(s, 2.35, 2.8);
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(s, dur)}}>
      <OffthreadVideo muted src={staticFile('longogol/arquivo/1-gol1980.mp4')} startFrom={Math.round(29 * fps)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)', filter: 'blur(5px) brightness(.38)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: SF, color: '#fff'}}><div style={{fontWeight: 500, fontSize: 38, letterSpacing: 8, color: '#c3cad5', opacity: io(s, 1.6, 2)}}>APELIDO</div><div style={{fontWeight: 700, fontSize: 230, letterSpacing: -8, lineHeight: 1.15, color: LAR, opacity: k}}>Batedeira</div></AbsoluteFill>
      <div style={{position: 'absolute', right: 80, bottom: 44, fontFamily: SF, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>Comercial Volkswagen, 1980 · AutoBR</div>
    </AbsoluteFill>
  );
};

export const Bloco4: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps), cs = useCarrosAP(), VOZ = staticFile('longogol/voz/voz-04-06.mp3');
  const tresD = t < FUSCA + 0.05 || (t >= GOL - 0.1 && t < POVO), corte = Math.max(io(t, 0, 0.5, 1, 0), t < FUSCA + 0.1 ? io(t, FUSCA - 0.25, FUSCA, 0, 1) : 0, io(t, GOL - 0.1, GOL + 0.25, 1, 0) * (t >= GOL - 0.1 ? 1 : 0), t > RONCO[0] - 0.2 && t < RONCO[0] + 0.3 ? 1 - Math.abs(interpolate(t, [RONCO[0] - 0.2, RONCO[0], RONCO[0] + 0.3], [-1, 0, 1], lim)) : 0, t < POVO ? io(t, POVO - 0.35, POVO) : 0);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {cs && tresD && <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} />{noCarro(t) ? <CenaGol t={t} c={cs[2]} /> : <CenaMotor t={t} />}
        <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      {ROTULOS.map((r) => <Rotulo key={r.em} r={r} t={t} />)}
      <Riscado t={t} em={4.6} risca={5.15} ate={6.6} texto="Radiador" y={420} /><Riscado t={t} em={5.45} risca={5.9} ate={6.6} texto="Mangueira" y={530} />
      <Qualidades t={t} /><Grafico t={t} /><Cavalos t={t} />
      <Texto t={t} a={GOL + 0.55} b={RONCO[0] - 0.05}><div style={{fontWeight: 700, fontSize: 84, letterSpacing: -2}}>Motor na frente</div></Texto>
      <Texto t={t} a={RONCO[0] + 0.3} b={POVO - 0.1}><div style={{fontWeight: 700, fontSize: 84, letterSpacing: -2}}>Motor 1300 a ar</div><div style={{fontWeight: 500, fontSize: 34, letterSpacing: 5, color: CINZA, marginTop: 8}}>VOLKSWAGEN GOL, 1980</div></Texto>
      {tresD && <AbsoluteFill style={{background: '#000', opacity: corte}} />}
      <Sequence from={s(FUSCA)} durationInFrames={s(GOL - 0.1 - FUSCA)}><Fusca dur={GOL - 0.1 - FUSCA} /></Sequence>
      <Sequence from={s(RONCO[0] - 0.1)} durationInFrames={s(PULO + 0.1)}><MotorReal dur={PULO + 0.1} /></Sequence>
      <Sequence from={s(POVO)}><Povo dur={BLOCO4_DUR - POVO} /></Sequence>
      <Sequence durationInFrames={s(28.9)}><Audio src={VOZ} /></Sequence>
      <Sequence from={s(RONCO[1])}><Audio src={VOZ} startFrom={s(RONCO[0])} volume={(f) => interpolate(f / fps, [3.4, 3.55], [1, 0], lim)} /></Sequence>
      <Sequence from={s(RONCO[0] - 0.1)} durationInFrames={s(PULO + 0.2)}><Audio src={staticFile(SOM_AR.src)} startFrom={s(SOM_AR.de)} volume={(f) => 0.55 * interpolate(f / fps, [0, 0.5, PULO - 1.1, PULO + 0.15], [0, 1, 1, 0], lim)} /></Sequence>
    </AbsoluteFill>
  );
};
