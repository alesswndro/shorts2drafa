// "Você montou um EA888": o motor é montado peça por peça no estúdio escuro, sem dizer qual é.
// Tempos tirados de public/ea888/align.json (narração acelerada 1,15×).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import align from '../../public/ea888/align.json';
import {Estudio} from '../rx7/Teste';
import {abre, Carro, CARROS, useCarros} from './carros';
import {MotorNoCarro, PRONTO} from './Carros3D';
import {AZUL, DECK, EA888, Estado, TOPO_CAB, XS} from './motor';

const FPS = 30;
export const EA888_DURATION = Math.round(55.9 * FPS);
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const F = 'SF Pro RX7';
const suave = Easing.bezier(0.6, 0, 0.2, 1);
const Y0 = 0; // altura do virabrequim no mundo

// marcos da fala
export const T = {
  bloco: 5.57, quatro: 7.2, vira: 9.39, pistoes: 11.03, cab: 12.8, valv: 14.12, coman: 15.58, corrente: 16.7,
  esperto: 17.5, coletor: 19.03, agua: 21.9, inj: 22.96, turbo: 25.11, litros: 25.85, cta: 26.89, parabens: 30.38, nome: 31.72,
  carros: 33.25, cento: 38.92, agora: 42.64, fimVoz: 45.36, ronco: 45.3, // ronco = a aceleradas-1 inteira (10,6 s) até o último quadro
};
const rampa = (t: number, a: number, d = 0.6) => interpolate(t, [a, a + d], [0, 1], lim);

// giro do motor no ronco (voltas/s, em câmera lenta), acompanhando o áudio: acelera, alivia, volta a acelerar até o corte
const RPS: [number, number][] = [[T.agora, 0], [T.ronco, 1.2], [45.6, 4.5], [47.2, 4.8], [47.8, 6], [48.4, 3], [50.4, 1.3], [51.6, 2.2], [52.8, 5], [53.2, 4], [53.9, 6], [55.9, 6]];
const voltas = (t: number) => {let v = 0; for (let i = 1; i < RPS.length && t > RPS[i - 1][0]; i++) {const [a, x] = RPS[i - 1], [b, y] = RPS[i], f = Math.min(t, b), z = x + ((y - x) * (f - a)) / (b - a); v += ((x + z) / 2) * (f - a);} return v;};
const forca = (t: number) => interpolate(t, RPS.map((r) => r[0]), RPS.map((r) => r[1] / 6), lim);
// ───────── estado do motor no tempo ─────────
const giro = (t: number) => { // ângulo do virabrequim: parado até os pistões entrarem, depois 45 rpm (câmera lenta)
  const w = (2 * Math.PI * 45) / 60, a = T.pistoes + 0.6, r = 1.2;
  if (t < a) return 0;
  const u = t - a, acel = 2 * Math.PI * voltas(t);
  return (u < r ? (w * u * u) / (2 * r) : w * (r / 2 + (u - r))) + acel;
};
export const estado = (t: number): Estado => ({
  ang: giro(t),
  bloco: 1,
  vira: Math.max(1e-4, rampa(t, T.vira - 0.15, 0.75)),
  pistoes: Math.max(1e-4, rampa(t, T.pistoes - 0.2, 0.75)),
  cab: Math.max(1e-4, rampa(t, T.cab - 0.2, 0.75)),
  coman: Math.max(1e-4, rampa(t, T.coman - 0.25, 0.7)),
  corrente: rampa(t, T.corrente - 0.25, 0.9),
  // bicos e turbo aparecem na vista explodida da abertura, saem de quadro no "bloco" e só voltam na hora deles
  inj: t < 5.7 ? 1e-4 : rampa(t, T.inj - 0.2, 0.7),
  turbo: t < 5.7 ? 1e-4 : rampa(t, T.turbo - 0.5, 0.85),
  longe: interpolate(t, [4.3, 5.7], [0, 1], {...lim, easing: Easing.in(Easing.quad)}),
  coletor: rampa(t, T.coletor - 0.3, 0.6),
  blocoVidro: interpolate(t, [T.vira - 0.6, T.vira - 0.1, T.turbo + 0.4, T.cta + 0.1, T.agora, T.agora + 0.8], [0, 1, 1, 0, 0, 1], lim),
  cabVidro: interpolate(t, [T.valv - 0.35, T.valv + 0.35, T.turbo - 0.5, T.turbo + 0.3, T.agora, T.agora + 0.8], [0, 1, 1, 0, 0, 1], lim),
  quente: interpolate(t, [T.coletor, T.coletor + 0.8, T.inj - 0.3, T.inj + 0.3, T.agora + 0.5, T.fimVoz], [0, 0.8, 0.8, 0, 0, 0.3], lim) + (t > T.ronco ? 0.7 * forca(t) : 0),
});
// vista explodida flutuando de leve antes de montar
const flutua = (t: number) => 0.012 * Math.sin(t * 1.6) * (1 - rampa(t, T.bloco, 1));

// ───────── câmera: órbita em volta do motor (az = 0 → olhando do lado do escape, +Z) ─────────
type Cam = {pos: THREE.Vector3; alvo: THREE.Vector3; fov: number};
const K = (ts: number[], vs: number[]) => (t: number) => interpolate(t, ts, vs, {...lim, easing: suave});
const kt = [0, 5.2, 9.0, 12.4, 15.0, 17.3, 19.0, 23.5, 25.6, 28.2, 30.2, 33.2, 38.9, 42.6, 45.3, 55.9];
const AZ = K(kt, [0.95, 0.8, 0.62, 0.42, -0.35, -0.75, 0.22, 0.3, 0.1, -0.75, -0.95, -1.15, -1.4, -1.25, -1.05, -0.92]);
const EL = K(kt, [0.3, 0.32, 0.3, 0.36, 0.34, 0.26, 0.38, 0.66, 0.34, 0.3, 0.26, 0.24, 0.3, 0.26, 0.2, 0.16]);
const DI = K(kt, [4.0, 3.6, 2.35, 2.2, 2.0, 1.7, 1.45, 1.95, 2.3, 2.3, 2.4, 2.3, 2.75, 2.5, 2.05, 1.98]);
const AY = K(kt, [0.32, 0.3, 0.12, 0.16, 0.2, 0.18, 0.27, 0.24, 0.2, 0.19, 0.23, 0.23, 0.3, 0.27, 0.15, 0.15]);
const AZZ = K(kt, [0, 0, 0, 0, 0, 0, 0.06, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
// carros: corte seco 0,2 s antes de cada nome falado; a câmera gira sempre no mesmo ritmo em volta do motor (parece uma tomada só em que o carro muda)
export const TROCA = [33.4, 34.51, 35.63, 36.32, 37.71, T.agora];
const qual = (t: number) => (t < TROCA[0] || t >= TROCA[5] ? -1 : TROCA.findIndex((a, i) => t >= a && t < TROCA[i + 1]));
const ACENDE = 38.15; // o Macan sai do raio-x pra pintura sólida
export const cam = (t: number): Cam => {
  const q = qual(t);
  if (q >= 0) {
    const u = t - TROCA[0], az = 0.58 - 0.12 * u, el = 0.21, d = 16 - 0.05 * u;
    // mira presa no motor de cada carro (ele fica no mesmo ponto da tela em todas as trocas); no Macan aceso, escorrega pro meio do carro
    const alvo = V(0, 0.42, (CARROS[q].motor[2] - 1.3) * (q === 4 ? interpolate(t, [ACENDE, T.agora], [1, 0], {...lim, easing: suave}) : 1));
    return {pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d)), alvo, fov: 28};
  }
  const az = AZ(t) + 0.012 * t, el = EL(t), d = DI(t), alvo = V(0, Y0 + AY(t), AZZ(t));
  if (t > T.fimVoz) {const k = forca(t) * 0.0032; alvo.add(V(k * Math.sin(t * 97), k * Math.sin(t * 131), 0));} // o motor treme no ronco
  return {pos: alvo.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d)), alvo, fov: 28};
};
const poe = (k: THREE.PerspectiveCamera, c: Cam) => {k.fov = c.fov; k.near = 0.05; k.far = 60; k.position.copy(c.pos); k.lookAt(c.alvo); k.updateProjectionMatrix(); k.updateMatrixWorld();};
const Camera: React.FC<{t: number}> = ({t}) => {const {camera} = useThree(); poe(camera as THREE.PerspectiveCamera, cam(t)); return null;};
const naTela = (p: THREE.Vector3, t: number, w: number, h: number) => {
  const k = new THREE.PerspectiveCamera(30, w / h, 0.05, 60); poe(k, cam(t));
  const v = p.clone().project(k); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
};

// um carro por vez no estúdio, com o EA888 aparecendo no cofre
const CenaCarro: React.FC<{t: number; q: number; c: Carro}> = ({t, q, c}) => {
  const {scene} = useThree(), u = t - TROCA[0], luz = q === 4 ? interpolate(t, [ACENDE - 0.1, ACENDE + 0.6], [0, 1], lim) : 0;
  abre(c, q === 4 ? interpolate(t, [ACENDE, ACENDE + 0.7], [1, 0], {...lim, easing: suave}) : 1, 1.1);
  scene.environmentRotation.set(0, 0.9 + 0.06 * u, 0); // reflexos correm pela lataria enquanto gira
  scene.environmentIntensity = 0.6 + 0.5 * luz;
  if (scene.fog) {(scene.fog as THREE.Fog).near = 18; (scene.fog as THREE.Fog).far = 34;}
  const [x, y, z] = c.d.motor;
  return (
    <group key={c.d.arq}>
      <primitive object={c.solido} dispose={null} /><primitive object={c.vidro} dispose={null} />
      {luz < 1 && <MotorNoCarro d={c.d}><EA888 e={PRONTO(giro(t))} /></MotorNoCarro>}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[80, 80]} /><meshLambertMaterial color="#090a0c" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} scale={[1.25, 2.65, 1]}><planeGeometry args={[2, 2]} /><shaderMaterial transparent depthWrite={false} vertexShader="varying vec2 vU; void main(){vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader="varying vec2 vU; void main(){float r=length(vU); gl_FragColor=vec4(0.,0.,0.,.9*(1.-smoothstep(.45,1.,r)));}" /></mesh>
      <spotLight position={[3, 5.5, 4.5]} intensity={90 * luz} angle={0.6} penumbra={1} color="#fff3e6" distance={14} />
      <pointLight position={[-5, 3, 4]} intensity={9 * luz} color="#cfe0ff" distance={12} />
      <pointLight position={[x + 0.55, y + 0.95, z + 0.6]} intensity={11 * (1 - luz)} color="#ffe6c8" distance={2.4} />
      <pointLight position={[x - 0.6, y + 0.5, z + 0.9]} intensity={7 * (1 - luz)} color="#dfeaff" distance={2.4} />
    </group>
  );
};
const Cena: React.FC<{t: number; carros: Carro[] | null}> = ({t, carros}) => {
  const q = qual(t);
  return q >= 0 ? (carros ? <CenaCarro t={t} q={q} c={carros[q]} /> : null) : <CenaMotor t={t} />;
};
const CenaMotor: React.FC<{t: number}> = ({t}) => {
  const {scene} = useThree();
  scene.environmentRotation.set(0, 0.4 + 0.05 * t, 0);
  // começa quase no escuro; a luz abre conforme o motor fica pronto; na revelação acende tudo
  scene.environmentIntensity = interpolate(t, [0, 1.2, T.cta, T.cta + 0.6, T.parabens, T.parabens + 0.5, T.agora, T.agora + 0.8], [0.08, 0.55, 0.65, 0.42, 0.42, 0.95, 0.95, 0.6], lim);
  if (scene.fog) {(scene.fog as THREE.Fog).near = 6; (scene.fog as THREE.Fog).far = 14;}
  const e = estado(t), destaque = interpolate(t, [T.bloco - 0.1, T.bloco + 0.4, T.bloco + 2.2], [0, 1, 0.35], lim);
  return (
    <>
      <group position={[0, Y0 + flutua(t), 0]}><EA888 e={e} /></group>
      <spotLight position={[0.6, 2.4, 1.3]} intensity={14} angle={0.55} penumbra={1} color="#fff3e6" distance={5} />
      <pointLight position={[-1.4, 0.6, -0.9]} intensity={3} color="#a8ccff" distance={4} />
      <pointLight position={[1.3, 0.3, -1.2]} intensity={2.2} color="#dfeaff" distance={4} />
      <pointLight position={[0.2, DECK + 0.4, 0.8]} intensity={4 * destaque} color="#ffffff" distance={1.6} />
    </>
  );
};

// ───────── legenda: 2–3 palavras, quebra na pontuação ─────────
const BLOCOS = (() => {
  const ws = align.words, out: {a: number; b: number}[] = [];
  let a = 0;
  for (let i = 0; i < ws.length; i++) {
    const n = i - a + 1, fim = /[,.:…?!]$/.test(ws[i].w) || ws[i + 1]?.line !== ws[i].line;
    if (fim || n >= 3) {out.push({a, b: i + 1}); a = i + 1;}
  }
  return out;
})();
const Legenda: React.FC<{t: number}> = ({t}) => {
  const ws = align.words, k = BLOCOS.findIndex((x, i) => t >= ws[x.a].start - 0.03 && (i === BLOCOS.length - 1 || t < ws[BLOCOS[i + 1].a].start - 0.03));
  if (k < 0 || t > ws[ws.length - 1].end + 0.3) return null;
  const {a, b} = BLOCOS[k];
  return (
    <div style={{position: 'absolute', top: '68%', width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(t - ws[a].start + 0.03, [0, 0.1], [0, 1], lim)}}>
      <div style={{fontFamily: F, fontWeight: 700, fontSize: 62, lineHeight: 1.15, color: '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '14px 32px 18px'}}>{ws.slice(a, b).map((x) => x.w).join(' ')}</div>
    </div>
  );
};

// ───────── indicações: linha fina saindo de um ponto do motor + texto pequeno ─────────
type Rot = {em: number; ate: number; p: THREE.Vector3; texto: string; dx: number; dy: number};
const ROTULOS: Rot[] = [
  {em: T.quatro, ate: T.vira - 0.3, p: V(XS[3], DECK, 0), texto: '4 CILINDROS EM LINHA', dx: 120, dy: -230},
  {em: T.valv, ate: T.coman + 1.6, p: V(XS[0] - 0.017, DECK + 0.055, 0.03), texto: '16 VÁLVULAS', dx: -110, dy: -260},
  {em: T.coman, ate: T.corrente + 0.9, p: V(0, TOPO_CAB - 0.02, 0.055), texto: 'DUPLO COMANDO', dx: 140, dy: -200},
  {em: T.coletor, ate: T.agua - 0.4, p: V(0, DECK + 0.055, 0.095), texto: 'COLETOR DENTRO DO CABEÇOTE', dx: -40, dy: -330},
  {em: T.agua, ate: T.inj - 0.2, p: V(XS[2], DECK + 0.093, 0.09), texto: 'ÁGUA EM VOLTA', dx: 60, dy: -290},
  {em: T.inj + 0.15, ate: T.turbo - 0.4, p: V(XS[2], DECK + 0.055, -0.2), texto: 'INJEÇÃO DIRETA', dx: 40, dy: -260},
];
const Rotulo: React.FC<{r: Rot; t: number}> = ({r, t}) => {
  const {width, height} = useVideoConfig();
  const a = interpolate(t, [r.em, r.em + 0.45], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}) * interpolate(t, [r.ate, r.ate + 0.3], [1, 0], lim);
  if (a <= 0) return null;
  const [x, y] = naTela(r.p.clone().add(V(0, Y0, 0)), t, width, height), y2 = y + r.dy, k = Math.min(1, a * 1.4);
  // o texto nunca passa da margem: a caixa é medida pela quantidade de letras e empurrada pra dentro da tela
  const larg = r.texto.length * 27, m = 64, x2 = Math.min(width - m - larg / 2, Math.max(m + larg / 2, x + r.dx));
  return (
    <AbsoluteFill style={{opacity: Math.min(1, a * 2)}}>
      <svg width={width} height={height}>
        <path d={`M${x} ${y} L${x + (x2 - x) * k} ${y + (y2 - y) * k}`} stroke={AZUL} strokeWidth={2.5} fill="none" />
        <circle cx={x} cy={y} r={7} fill={AZUL} />
      </svg>
      <div style={{position: 'absolute', left: x2, top: y2 - 54, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: interpolate(a, [0.6, 1], [0, 1], lim), fontFamily: F, fontWeight: 500, fontSize: 36, letterSpacing: 3, color: '#fff'}}>{r.texto}</div>
    </AbsoluteFill>
  );
};
const Numero: React.FC<{t: number}> = ({t}) => {
  const a = interpolate(t, [T.litros, T.litros + 0.35], [0, 1], lim) * interpolate(t, [T.cta - 0.3, T.cta], [1, 0], lim);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', top: '11%', width: '100%', textAlign: 'center', opacity: a, fontFamily: F, color: '#fff'}}>
      <div style={{fontWeight: 700, fontSize: 180, lineHeight: 1}}>2.0</div>
      <div style={{fontWeight: 500, fontSize: 36, letterSpacing: 10, color: '#9AA3B2', marginTop: 10}}>TURBO · 1984 CM³</div>
    </div>
  );
};
// ───────── nome do carro, embaixo (a legenda sai nesse trecho: o nome é a legenda) ─────────
const Nome: React.FC<{t: number}> = ({t}) => {
  const q = qual(t); if (q < 0) return null;
  const a = t < T.cento - 0.25 ? 1 : interpolate(t, [T.cento - 0.25, T.cento], [1, 0], lim);
  return (
    <div style={{position: 'absolute', top: '65%', width: '100%', textAlign: 'center', opacity: a, fontFamily: F}}>
      <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 9, color: '#9AA3B2'}}>{CARROS[q].nome.toUpperCase()}</div>
    </div>
  );
};
// ───────── contador 180 → 300+ cv: arco fino de conta-giros, com o motor embaixo ─────────
const Potencia: React.FC<{t: number}> = ({t}) => {
  const a = interpolate(t, [T.cento, T.cento + 0.25, T.agora - 0.3, T.agora], [0, 1, 1, 0], lim); if (a <= 0) return null;
  const k = interpolate(t, [39.86, 40.95], [0, 1], {...lim, easing: suave}), n = Math.round(180 + 120 * k), mais = interpolate(t, [40.95, 41.15], [0, 1], lim);
  const R = 330, c = Math.PI * R, f = (n - 100) / 250;
  return (
    <div style={{position: 'absolute', top: '10%', width: '100%', height: 420, opacity: a, fontFamily: F, textAlign: 'center'}}>
      <svg width={1080} height={420} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${540 - R} 380 A${R} ${R} 0 0 1 ${540 + R} 380`} fill="none" stroke="#2a2f37" strokeWidth={6} />
        <path d={`M${540 - R} 380 A${R} ${R} 0 0 1 ${540 + R} 380`} fill="none" stroke="#FF5A36" strokeWidth={6} strokeDasharray={`${c * f} ${c}`} />
      </svg>
      <div style={{position: 'absolute', top: 165, width: '100%', fontWeight: 700, fontSize: 190, lineHeight: 1, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{n}<span style={{position: 'absolute', color: '#FF5A36', opacity: mais, fontSize: 120, marginLeft: 4}}>+</span></div>
      <div style={{position: 'absolute', top: 362, width: '100%', fontWeight: 500, fontSize: 38, letterSpacing: 12, color: '#9AA3B2'}}>CV</div>
    </div>
  );
};
const Topo: React.FC<{t: number}> = ({t}) => {
  const qual = interpolate(t, [T.cta, T.cta + 0.3, T.parabens - 0.2, T.parabens], [0, 1, 1, 0], lim);
  const nome = interpolate(t, [T.nome, T.nome + 0.3, T.carros - 0.3, T.carros], [0, 1, 1, 0], lim);
  const fim = interpolate(t, [T.fimVoz + 0.2, T.fimVoz + 0.6], [0, 1], lim);
  return (
    <>
      {qual > 0 && <div style={{position: 'absolute', top: '12%', width: '100%', textAlign: 'center', opacity: qual, fontFamily: F, fontWeight: 700, fontSize: 76, color: '#fff'}}>Qual motor é esse?</div>}
      {nome > 0 && <div style={{position: 'absolute', top: '12%', width: '100%', textAlign: 'center', opacity: nome, fontFamily: F}}>
        <div style={{fontWeight: 500, fontSize: 34, letterSpacing: 10, color: '#9AA3B2'}}>GRUPO VOLKSWAGEN · 2.0 TSI</div>
        <div style={{fontWeight: 700, fontSize: 170, color: '#FF5A36', lineHeight: 1.05}}>EA888</div>
      </div>}
      {fim > 0 && <div style={{position: 'absolute', top: '9%', width: '100%', textAlign: 'center', opacity: fim * 0.85, fontFamily: F, fontWeight: 500, fontSize: 40, color: '#fff'}}>Comenta qual motor você quer ver montado</div>}
    </>
  );
};

const CINCO = [0, 1, 2, 3, 4];
export const EA888Video: React.FC<{de?: number; som?: boolean}> = ({de = 0, som = true}) => {
  const t = de + useCurrentFrame() / FPS, {width, height} = useVideoConfig();
  const carros = useCarros(CINCO);
  const [h] = useState(() => delayRender('SF Pro'));
  useEffect(() => {
    Promise.all([['Bold', '700'], ['Medium', '500']].map(([n, w]) => new FontFace(F, `url(${staticFile(`rx7/SFProDisplay-${n}.otf`)})`, {weight: w}).load())).then((fs) => {fs.forEach((f) => document.fonts.add(f)); continueRender(h);});
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      {carros && <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <Estudio /><Camera t={t} /><Cena t={t} carros={carros} />
        <EffectComposer multisampling={8}><Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur /><Vignette offset={0.25} darkness={0.6} /></EffectComposer>
      </ThreeCanvas>}
      {ROTULOS.map((r) => <Rotulo key={r.texto} r={r} t={t} />)}
      <Numero t={t} /><Topo t={t} /><Nome t={t} /><Potencia t={t} />
      {(qual(t) < 0 || t >= T.cento - 0.03) && <Legenda t={t} />}
      <AbsoluteFill style={{background: '#050608', opacity: interpolate(t, [0, 0.25], [1, 0], lim)}} />
      {som && <Audio src={staticFile('ea888/mix.wav')} startFrom={Math.round(de * FPS)} />}
    </AbsoluteFill>
  );
};
