// Bloco 6 do vídeo longo: Gol GT, a água e o AP. O tempo t é o de voz-04-06.mp3 (o bloco começa em INI).
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Estudio} from '../rx7/Teste';
import {SF, useSF} from '../rx7/Cover';
import {EstadoAP, MotorAP, PADRAO} from '../ap/motor';
import {DECK, XS} from '../ea888/motor';
import {LinhaDoTempo} from './Motion';
import {fade, Janela, Trecho} from './Reportagem';
import {Agua, RAD, RH} from './agua';

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, LAR = '#FF5A36', CINZA = '#9AA3B2', AZUL = '#7FB2FF', GT = 'longogol/arquivo/5-gt.mp4', FGT = 'Comercial Volkswagen, 1984 · Arquivo Marckezini';
const suave = Easing.inOut(Easing.cubic), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const io = (t: number, a: number, b: number, x = 0, y = 1) => interpolate(t, [a, b], [x, y], {...lim, easing: suave});
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});

const INI = 58.3, COM = 60.95, FICHA = 64.65, LINHA = 72.2, MOTOR = 74.85, AP = 95.08, PEGA = 96.25, FIM = 100.1;
export const BLOCO6_DUR = FIM - INI;

const RPS: [number, number][] = [[MOTOR, 0.7], [91.5, 0.7], [93.5, 0.12], [94.6, 0], [95.15, 0.45], [PEGA - 0.05, 0.5], [PEGA + 0.1, 2], [97.6, 1.3], [101, 1.2]];
const voltas = (t: number) => {let v = 0; for (let i = 1; i < RPS.length && t > RPS[i - 1][0]; i++) {const [a, x] = RPS[i - 1], [b, y] = RPS[i], f = Math.min(t, b), z = x + ((y - x) * (f - a)) / (b - a); v += ((x + z) / 2) * (f - a);} return v;};
const vidro = (t: number) => interpolate(t, [76.0, 76.8, 91.4, 92.4], [0, 1, 1, 0], lim);
const estado = (t: number): EstadoAP => PADRAO(Math.PI * 2 * voltas(t), {inj: 0, blocoVidro: vidro(t), cabVidro: vidro(t)});
const kt = [MOTOR, 76.2, 78.4, 79.4, 81.4, 82.6, 84.3, 86.6, 87.8, 91.4, 93.4, AP, FIM];
const AZ = K(kt, [-1.0, -0.6, -0.12, -0.25, -0.5, -0.62, -0.95, -0.75, -0.55, -0.35, -0.9, -0.8, -0.45]);
const EL = K(kt, [0.4, 0.28, 0.1, 0.42, 0.5, 0.3, 0.24, 0.28, 0.24, 0.2, 0.3, 0.22, 0.2]);
const DI = K(kt, [1.9, 1.6, 1.35, 1.15, 1.2, 2.25, 2.2, 2.45, 2.55, 2.4, 2.1, 1.75, 1.6]);
const AX = K(kt, [0, 0, 0, 0, 0, -0.3, -0.36, -0.28, 0.12, 0.14, 0, -0.16, -0.16]);
const AY = K(kt, [0.14, 0.14, 0.13, 0.17, 0.17, 0.15, 0.15, 0.14, 0.14, 0.14, 0.15, 0.17, 0.17]);
const cam = (t: number) => {const alvo = V(AX(t), AY(t), 0), az = AZ(t), el = EL(t), d = DI(t); if (t > PEGA) alvo.add(V(0.0016 * Math.sin(t * 97), 0.0016 * Math.sin(t * 131), 0)); return {alvo, pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d))};};
const poe = (k: THREE.PerspectiveCamera, t: number) => {const c = cam(t); k.fov = 28; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const naTela = (p: THREE.Vector3, t: number) => {const k = new THREE.PerspectiveCamera(28, 16 / 9, 0.05, 60); poe(k, t); const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * 1920, (-v.y * 0.5 + 0.5) * 1080];};

const Cena: React.FC<{t: number}> = ({t}) => {
  const {scene, camera} = useThree(); poe(camera as THREE.PerspectiveCamera, t); const c = cam(t).pos.clone().setY(0).normalize();
  const luz = interpolate(t, [MOTOR, MOTOR + 0.6, 92.2, 94, AP - 0.02, AP + 0.2], [0.3, 1, 1, 0.22, 0.22, 1.25], lim), sai = io(t, 91.3, 92.3, 1, 0);
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0); scene.environmentIntensity = 0.7 * luz; if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  return (
    <>
      <MotorAP e={estado(t)} /><Agua enche={io(t, 79.1, 80.9) * sai} fluxo={io(t, 80.4, 81.2) * sai} rad={io(t, 81.7, 82.6) * sai} vento={io(t, 83.7, 84.4) * sai} t={t} />
      <spotLight position={[c.x * 1.4 + 0.5, 2.3, c.z * 1.4]} intensity={15 * luz} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[c.x * 1.5, 0.35, c.z * 1.5]} intensity={1.6 * luz} color="#dfeaff" distance={4} /><pointLight position={[-c.z * 1.2 - c.x, 0.7, c.x * 1.2 - c.z]} intensity={4 * luz} color="#a8ccff" distance={4} /><pointLight position={[c.z * 1.2 - c.x, 0.5, -c.x * 1.2 - c.z]} intensity={3 * luz} color="#cfe0ff" distance={4} />
    </>
  );
};
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const ROTULOS: Rot[] = [
  {em: 77.2, ate: 78.8, p: V(XS[3], DECK - 0.02, 0.03), texto: '4 CILINDROS EM LINHA', dx: 260, dy: -150},
  {em: 80.3, ate: 81.4, p: V(XS[3] + 0.04, 0.15, 0.06), texto: 'ÁGUA', dx: 300, dy: 60},
  {em: 83.2, ate: 86.6, p: V(RAD.x, RAD.y + RH / 2 + 0.03, 0.1), texto: 'RADIADOR', dx: -40, dy: -190},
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
const Ano: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), s = useCurrentFrame() / fps;
  return <AbsoluteFill style={{background: '#050608', opacity: fade(s, dur), alignItems: 'center', justifyContent: 'center', fontFamily: SF, fontWeight: 700, fontSize: 340, letterSpacing: -12, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{Math.round(io(s, 0.3, 1.9, 1981, 1984))}</AbsoluteFill>;
};
/** 99 cv na ficha, a linha dos 100 e o "dizem que tinha mais" em tracejado */
const Ficha: React.FC<{dur: number}> = ({dur}) => {
  const {fps} = useVideoConfig(), s = useCurrentFrame() / fps, W = 1300, k = io(s, 0.3, 1.8), PX = W / 115, x100 = 100 * PX, mais = io(s, 2.9, 3.9), imp = io(s, 5.2, 5.7);
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade(s, dur), fontFamily: SF, color: '#fff'}}>
      <OffthreadVideo muted src={staticFile(GT)} startFrom={Math.round(11.3 * fps)} playbackRate={0.3} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'translateY(9%) scale(1.62)', filter: 'blur(4px) brightness(.32)'}} />
      <div style={{position: 'absolute', left: 310, top: 250}}>
        <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 6, color: '#c3cad5'}}>NA FICHA</div>
        <div style={{fontWeight: 700, fontSize: 280, lineHeight: 1.05, letterSpacing: -11, fontVariantNumeric: 'tabular-nums'}}>{Math.round(99 * k)}<span style={{fontWeight: 500, fontSize: 84, letterSpacing: 0, color: '#c3cad5', marginLeft: 26}}>cv</span></div>
        <div style={{position: 'relative', width: W, height: 34, marginTop: 60, background: 'rgba(255,255,255,.1)'}}>
          <div style={{position: 'absolute', left: 99 * PX, top: 0, height: 34, width: 11 * PX * mais, boxSizing: 'border-box', background: 'repeating-linear-gradient(115deg, rgba(255,90,54,.85) 0 9px, transparent 9px 19px)'}} />
          <div style={{position: 'absolute', left: 0, top: 0, height: 34, width: 99 * PX * k, background: '#fff'}} />
          <div style={{position: 'absolute', left: x100, top: -34, height: 102, width: 4, background: LAR, opacity: imp}} />
          <div style={{position: 'absolute', left: x100 - 700, width: 684, top: 58, textAlign: 'right', fontWeight: 700, fontSize: 44, opacity: imp}}>acima de 100, <span style={{color: LAR}}>mais imposto</span></div>
          <div style={{position: 'absolute', left: 99 * PX + 34, top: -64, whiteSpace: 'nowrap', fontWeight: 500, fontSize: 36, color: '#fff', opacity: mais}}>dizem que tinha mais</div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 80, bottom: 44, fontWeight: 500, fontSize: 20, color: '#c3cad5'}}>{FGT}</div>
    </AbsoluteFill>
  );
};
/** motor a ar (mesma curva do bloco 4) contra motor a água, sem número: é ilustração */
const Grafico: React.FC<{t: number}> = ({t}) => {
  const o = io(t, 87.2, 87.6) * io(t, 91.1, 91.5, 1, 0); if (o <= 0) return null;
  const W = 640, H = 300, k = io(t, 87.5, 89.6), ar = (x: number) => 0.5 + 0.34 * Math.sin(x * 13) + 0.13 * Math.sin(x * 32 + 1), n = 160, d = (f: (x: number) => number) => Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'}${((i / n) * W).toFixed(1)} ${(H - f(i / n) * H).toFixed(1)}`).join(' ');
  return (
    <div style={{position: 'absolute', left: 1130, top: 330, opacity: o, fontFamily: SF}}>
      <div style={{fontWeight: 500, fontSize: 32, letterSpacing: 6, color: CINZA, marginBottom: 30}}>TEMPERATURA DO MOTOR</div>
      <svg width={W + 20} height={H + 30} style={{overflow: 'visible'}}>
        <clipPath id="corre"><rect x={-10} y={-20} width={(W + 20) * k} height={H + 60} /></clipPath>
        <path d={`M0 0 V${H + 12} H${W}`} stroke="#2f353e" strokeWidth={3} fill="none" />
        <g clipPath="url(#corre)"><path d={d(ar)} stroke="#6b7380" strokeWidth={4} fill="none" strokeDasharray="4 12" strokeLinecap="round" /><path d={d((x) => 0.52 + 0.012 * Math.sin(x * 30))} stroke={AZUL} strokeWidth={8} fill="none" strokeLinecap="round" /></g>
      </svg>
      <div style={{display: 'flex', gap: 50, marginTop: 22, fontWeight: 500, fontSize: 32}}><span style={{color: AZUL}}>a água</span><span style={{color: '#8b94a1'}}>a ar</span></div>
    </div>
  );
};
const NomeAP: React.FC<{t: number}> = ({t}) => {const o = io(t, AP, AP + 0.12); return o <= 0 ? null : <div style={{position: 'absolute', left: 130, top: 330, opacity: o, fontFamily: SF}}><div style={{fontWeight: 700, fontSize: 420, lineHeight: 0.95, letterSpacing: -16, color: LAR}}>AP</div><div style={{fontWeight: 500, fontSize: 34, letterSpacing: 8, color: '#c3cad5', marginTop: 20, opacity: io(t, AP + 0.5, AP + 0.9)}}>ALTA PERFORMANCE</div></div>;};

export const Bloco6: React.FC = () => {
  useSF(); const {fps} = useVideoConfig(), t = INI + useCurrentFrame() / fps, s = (x: number) => Math.round(x * fps);
  const seq = (a: number, b: number, f: (d: number) => React.ReactNode) => <Sequence from={s(a - INI)} durationInFrames={s(b - a)}>{f(b - a)}</Sequence>;
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {t >= MOTOR && <>
        <ThreeCanvas width={1920} height={1080} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Estudio /><Cena t={t} />
          <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
        </ThreeCanvas>
        {ROTULOS.map((r) => <Rotulo key={r.em} r={r} t={t} />)}<Grafico t={t} /><NomeAP t={t} />
        <AbsoluteFill style={{background: '#000', opacity: Math.max(io(t, MOTOR, MOTOR + 0.4, 1, 0), io(t, FIM - 0.5, FIM - 0.03))}} />
      </>}
      {seq(INI, COM, (d) => <Ano dur={d} />)}
      {seq(COM, FICHA, (d) => <Janela dur={d} prop={4 / 3} fonte={FGT}><Trecho src={staticFile(GT)} de={21.3} dur={d} volume={0.12} corte={1.03} /></Janela>)}
      {seq(FICHA, LINHA, (d) => <Ficha dur={d} />)}
      {seq(LINHA, MOTOR, (d) => <LinhaDoTempo dur={d} abre={9} cursor={[[0, 1984], [0.35, 1984], [1.2, 1985]]} faixas={[{de: 1980, ate: 1986.95, texto: 'MOTOR A AR', cor: '#5b6472', y: 690}, {de: 1984, ate: 1985.6, texto: 'MOTOR A ÁGUA', cor: LAR, y: 744}]}
        marcos={[{ano: 1984, em: 0, titulo: 'Gol GT', texto: '1.8 a água'}, {ano: 1985, em: 1.0, titulo: 'Gol 1.6', texto: 'a água', cor: LAR}]} />)}
      <Audio src={staticFile('longogol/voz/voz-04-06.mp3')} startFrom={s(INI)} />
      <Sequence from={s(PEGA - 1.1 - INI)}><Audio src={staticFile('ap/sons/ap-partida.wav')} startFrom={s(0.5)} volume={(f) => {const x = f / fps, fim = FIM - PEGA + 1.1; return interpolate(x, [0, 0.15, fim - 2.2, fim - 1, fim - 0.1], [0, 0.24, 0.24, 0.09, 0], lim);}} /></Sequence>
    </AbsoluteFill>
  );
};
