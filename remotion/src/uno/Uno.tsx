import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import align from './align.json';
import {C, FPS} from '../theme';
import {bob, blinking, pop, sec, shake} from '../components/anim';
import {Person} from '../components/Person';
import {Scene, At as At0, Word, Flash, Sparkles, CoinRain, countUp} from '../components/scene';
import {F2, MARKER, P2, stickerFx, Grain, PopBG, NameTag2, Big2, makeCaptions2, Chunk2} from '../components/estilo2';
import {NightStreet, Orcamento} from '../components/carros';
import {Cam, DOF, CamKey, Contact, UnoCar, Caminhonete, Guincho, Trator, MudRoad, Ladeira, HandSign} from '../components/uno';

/** ator = figurinha (contorno branco + sombra dura) */
const At: React.FC<React.ComponentProps<typeof At0>> = (p) => <div style={{filter: stickerFx(5)}}><At0 {...p} /></div>;

const W = align.words as Word[];
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const UNO_DURATION = Math.round((align.duration + 2.2) * FPS);

const Y = C.yellow, R = C.red, G = C.green;
const CHUNKS: Chunk2[] = [
  [0, 2], [3, 5, 'UNO DA FIRMA.', {0: Y}], [6, 9, undefined, {2: R, 3: R}],
  [10, 14, '650 MIL QUILÔMETROS.', {0: Y, 1: Y}], [15, 17, undefined, {0: R}], [18, 20, undefined, {0: Y}],
  [21, 24, undefined, {1: Y}], [25, 28, undefined, {3: Y}], [29, 31, undefined, {2: Y}], [32, 34, undefined, {1: R}],
  [35, 36], [37, 38, undefined, {1: Y}], [39, 43], [44, 48, undefined, {4: Y}],
  [49, 51, undefined, {2: Y}], [52, 53], [54, 57, undefined, {0: Y, 3: Y}], [58, 61, undefined, {2: Y, 3: Y}], [62, 65],
  [66, 69, undefined, {3: Y}], [70, 73, undefined, {3: R}], [74, 76], [77, 79, undefined, {2: R}],
  [80, 81], [82, 84, undefined, {2: Y}], [85, 87], [88, 89, undefined, {1: G}],
  [90, 92], [93, 95, 'POR 800 REAIS', {1: G, 2: G}], [96, 98], [99, 100, undefined, {0: Y, 1: Y}],
  [101, 103, undefined, {2: Y}], [104, 106, undefined, {2: R}], [107, 110, undefined, {3: Y}],
  [111, 114, undefined, {1: Y, 3: R}], [115, 118, undefined, {1: Y, 3: R}],
  [119, 122], [123, 126, undefined, {2: Y, 3: Y}],
  [127, 129, undefined, {2: Y}], [130, 131, undefined, {1: R}], [132, 134, undefined, {2: Y}], [135, 138, undefined, {2: Y, 3: Y}],
  [139, 141], [142, 146, undefined, {2: Y, 4: Y}], [147, 150, undefined, {3: G}],
  [151, 154, undefined, {3: Y}], [155, 158, undefined, {1: G, 3: Y}],
  [159, 160], [161, 164], [165, 168, undefined, {1: Y, 2: Y}],
];
const capY = () => 1590;
const Captions = makeCaptions2(W, CHUNKS, capY);

const Stamp: React.FC<{at: number; x: number; y: number; text: string; color?: string; size?: number; r?: number}> = ({at, x, y, text, color = C.redPill, size = 110, r = -12}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = Math.max(1, 2.2 - (f - at) * 0.3);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, border: `12px solid ${color}`, borderRadius: 20, padding: '2px 34px', fontSize: size, fontFamily: F2, color, background: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap', filter: stickerFx(5)}}>{text}</div>;
};

/** câmera padrão parada (identidade) */
const K = (at: number, x = 540, y = 900, z = 1): CamKey => ({at, x, y, z});

/** foco: escurece em volta do ponto (vinheta) pra guiar o olho junto com o zoom */
const Vignette: React.FC<{keys: CamKey[]}> = ({keys}) => {
  const f = useCurrentFrame();
  let z = keys[0].z;
  for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].at) z = keys[i].z + (keys[i + 1].z - keys[i].z) * Math.min(1, (f - keys[i].at) / Math.max(1, keys[i + 1].at - keys[i].at));
  const o = Math.min(0.55, Math.max(0, (z - 1) * 0.45));
  return <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 45% at 50% 47%, transparent 40%, rgba(12,8,24,${o}) 100%)`}} />;
};

/** Uno padrão no meio da rua: x=160 y=980 w=760 → porta(arame) ≈ (772,1250), escada ≈ (553,1056), janelas ≈ (540,1157) */
const UX = 160, UY = 980;

const Odometer: React.FC<{v: number}> = ({v}) => {
  const s = Math.round(v).toString().padStart(6, '0');
  return (
    <div style={{background: 'linear-gradient(#2A2733,#121018)', border: `9px solid ${P2.ink}`, borderRadius: 30, padding: '26px 34px', display: 'flex', gap: 10, boxShadow: 'inset 0 6px 0 rgba(255,255,255,0.15)'}}>
      {s.split('').map((d, i) => (
        <div key={i} style={{width: 108, height: 150, borderRadius: 12, background: 'linear-gradient(#FFFFFF,#D9D5CC 50%,#BDB7AB 51%,#F2F0EA)', border: `6px solid ${P2.ink}`, fontFamily: F2, fontSize: 120, color: P2.ink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{d}</div>
      ))}
      <div style={{alignSelf: 'flex-end', fontFamily: F2, fontSize: 60, color: '#fff', marginLeft: 10}}>KM</div>
    </div>
  );
};

/** varal de corda com roupa pendurada, de (x1,y1) até (x2,y2) */
const Varal: React.FC<{x1: number; y1: number; x2: number; y2: number; tight?: number}> = ({x1, y1, x2, y2, tight = 0}) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 70 * (1 - tight);
  const pt = (k: number) => ({x: (1 - k) ** 2 * x1 + 2 * (1 - k) * k * mx + k * k * x2, y: (1 - k) ** 2 * y1 + 2 * (1 - k) * k * my + k * k * y2});
  const clothes = [[0.3, '#E5484D'], [0.55, '#2EB6E6'], [0.78, '#F5C431']] as const;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={P2.ink} strokeWidth={14} />
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#EFE6CF" strokeWidth={7} />
      {clothes.map(([k, c], i) => {
        const p = pt(k);
        return i === 1 ? (
          <path key={i} d={`M${p.x - 34},${p.y} L${p.x + 34},${p.y} L${p.x + 26},${p.y + 70} L${p.x + 4},${p.y + 70} L${p.x},${p.y + 30} L${p.x - 4},${p.y + 70} L${p.x - 26},${p.y + 70} Z`} fill={c} stroke={P2.ink} strokeWidth={5} />
        ) : (
          <path key={i} d={`M${p.x - 40},${p.y} L${p.x + 40},${p.y} L${p.x + 30},${p.y + 80} L${p.x - 30},${p.y + 80} Z`} fill={c} stroke={P2.ink} strokeWidth={5} />
        );
      })}
    </svg>
  );
};

const Valdir: React.FC<React.ComponentProps<typeof Person>> = (p) => <Person skin="#D69A6A" hat="none" hair="short" hairColor="#5A5A5A" shirt="#F5C431" bottomColor="#3A3A48" shades chain shade {...p} />;
const Jurandir: React.FC<React.ComponentProps<typeof Person>> = (p) => <Person skin="#8A5634" hat="cap" hatColor="#F08A2C" shirt="#E9E6E0" bottomColor="#5B6E8A" shade {...p} />;

export const Uno: React.FC = () => {
  const f = useCurrentFrame();
  const B = (seed: number) => blinking(f, seed);
  const END = UNO_DURATION;

  // ---- câmeras (foco no que a narração cita) ----
  const k1: CamKey[] = [K(0, 540, 900, 1.25), K(t(3), 540, 1150, 1.0), K(t(8) + 20, 540, 1100, 1.05)];
  const k3: CamKey[] = [K(cut(21), 540, 1000, 1.0), K(t(22) + 4, 640, 1180, 1.25), K(t(26), 772, 1250, 2.1), K(cut(29), 772, 1250, 2.3)];
  const k3b: CamKey[] = [K(cut(29), 300, 1250, 2.0), K(t(32), 426, 1250, 2.2), K(cut(35), 480, 1200, 1.6)];
  const k4: CamKey[] = [K(cut(35), 540, 1150, 1.0), K(t(38), 553, 1060, 2.0), K(t(44), 553, 1060, 2.2), K(cut(49), 553, 1100, 1.6)];
  const k5: CamKey[] = [K(cut(49), 540, 1000, 1.0), K(t(54), 540, 1060, 1.2), K(t(60), 560, 1140, 1.7), K(cut(66), 560, 1140, 1.9)];
  const k6: CamKey[] = [K(cut(66), 540, 1150, 1.0), K(t(73), 540, 1100, 1.15), K(cut(80), 600, 1000, 1.25)];
  const k8: CamKey[] = [K(cut(90), 540, 1000, 1.0), K(t(94), 330, 820, 1.8), K(t(97) - 2, 330, 820, 1.9), K(t(97) + 1, 540, 1000, 1.0), K(cut(101), 560, 1020, 1.08)];
  const k9: CamKey[] = [K(cut(101), 540, 900, 1.0), K(t(106), 540, 1220, 1.6), K(cut(111), 540, 1240, 1.75)];
  const k11: CamKey[] = [K(cut(119), 700, 900, 1.5), K(t(122), 200, 1250, 1.7), K(t(125), 200, 1250, 2.1), K(cut(127), 200, 1250, 2.2)];
  const k12: CamKey[] = [K(cut(127), 300, 1150, 1.0), K(t(129), 300, 1150, 1.15), K(t(134), 300, 1010, 1.9), K(t(137), 300, 1090, 2.0), K(cut(139), 400, 1100, 1.0)];
  const k13: CamKey[] = [K(cut(139), 540, 1100, 1.0), K(t(144), 560, 1170, 1.8), K(t(147), 560, 1170, 1.8), K(t(150), 300, 1100, 1.5), K(cut(151), 300, 1100, 1.6)];
  const k14: CamKey[] = [K(cut(151), 540, 1000, 1.0), K(t(156), 540, 1000, 1.12), K(cut(159), 540, 1000, 1.16)];

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: F2}}>
      <Audio src={staticFile('uno/mix.wav')} />

      {/* 1 — Esse é o Uno da firma. E ele não morre. */}
      <Scene from={0} to={cut(10)} zoom={0} pan={[0, 0]}>
        <Cam keys={k1}>
          <DOF keys={k1}><NightStreet sky="day" lights={false} /></DOF>
          <Contact x={UX + 40} y={UY + 370} w={700} />
          <At x={UX - interpolate(f, [0, 30], [700, 0], {extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3})} y={UY}>
            <UnoCar w={760} speed={f < 30 ? 1 : 0} smoke={f < 40} />
          </At>
        </Cam>
        <NameTag2 at={t(3)} x={70} y={420} title="esse é o" name="UNO DA FIRMA" />
        <Big2 at={t(8)} top={650} size={150} color={P2.yellow} r={-4}>ELE NÃO MORRE</Big2>
        <Sparkles at={t(8)} x={540} y={1150} n={12} color="#fff" />
      </Scene>

      {/* 2 — 650 mil km / nunca viu oficina */}
      <Scene from={cut(10)} to={cut(21)} zoom={0.06} pan={[0, -20]} hardCut>
        {f < t(15) ? (
          <>
            <PopBG a="#2B9FE6" b="#1F86C9" />
            <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
              <div style={{transform: `scale(${0.8 + 0.25 * pop(f, cut(10), 12)}) rotate(-3deg) translateX(${shake(f, t(14), 12, 10)}px)`, filter: stickerFx(6)}}>
                <Odometer v={countUp(f, t(10), t(14), 0, 650000)} />
              </div>
            </AbsoluteFill>
          </>
        ) : (
          <>
            <NightStreet sky="day" lights={false} />
            <At x={250} y={600}>
              <div style={{width: 600, height: 650, background: 'linear-gradient(#E7E2D6,#C9C1B0)', border: `9px solid ${P2.ink}`}}>
                <div style={{background: '#2C3E66', color: '#fff', fontSize: 90, textAlign: 'center', borderBottom: `9px solid ${P2.ink}`, padding: '10px 0'}}>OFICINA</div>
                <div style={{margin: '60px auto 0', width: 420, height: 380, background: 'repeating-linear-gradient(#9AA0AA 0 22px,#7A808A 22px 30px)', border: `8px solid ${P2.ink}`}} />
              </div>
            </At>
            <Contact x={-200} y={1380} w={560} />
            <At x={interpolate(f, [t(15), cut(21)], [-560, 1100])} y={1060} s={0.75}><UnoCar w={760} speed={1} smoke /></At>
            <Stamp at={t(18)} x={240} y={840} text="NUNCA VIU" size={120} />
          </>
        )}
      </Scene>

      {/* 3 — porta do motorista amarrada com arame (zoom na porta) */}
      <Scene from={cut(21)} to={cut(29)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k3}>
          <DOF keys={k3}><NightStreet sky="day" lights={false} /></DOF>
          <Contact x={UX + 40} y={UY + 370} w={700} />
          <At x={UX} y={UY}><UnoCar w={760} /></At>
        </Cam>
        <Vignette keys={k3} />
        {f >= t(26) && <At x={120} y={380} s={pop(f, t(26), 11)} r={-5}><HandSign text="ARAME 100% ORIGINAL" w={520} /></At>}
      </Scene>

      {/* 3b — a do passageiro nem existe (outro lado, buraco) */}
      <Scene from={cut(29)} to={cut(35)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k3b}>
          <DOF keys={k3b}><NightStreet sky="day" lights={false} /></DOF>
          <Contact x={UX + 20} y={UY + 370} w={700} />
          <At x={UX} y={UY}><UnoCar w={760} side="passenger" /></At>
          {f >= t(32) && <At x={340} y={1120 + bob(f, 2, 4)} s={0.9}>
            <div style={{fontFamily: F2, fontSize: 120, color: P2.yellow, WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill', transform: `rotate(${Math.sin(f / 4) * 8}deg)`}}>?</div>
          </At>}
        </Cam>
        <Vignette keys={k3b} />
        <Big2 at={t(32)} top={420} size={110} color="#fff" r={3}>NEM EXISTE MAIS</Big2>
      </Scene>

      {/* 4 — em cima, uma escada (zoom no teto) */}
      <Scene from={cut(35)} to={cut(49)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k4}>
          <DOF keys={k4}><NightStreet sky="day" lights={false} /></DOF>
          <Contact x={UX + 40} y={UY + 370} w={700} />
          <At x={UX} y={UY}><UnoCar w={760} /></At>
          {f >= t(39) && [0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 420 + i * 90, top: 960 - i * 12 + Math.sin(f / 5 + i) * 6, fontFamily: F2, fontSize: 70, color: P2.yellow, WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill', transform: `scale(${pop(f, t(39) + i * 4, 10)})`}}>?</div>
          ))}
        </Cam>
        <Vignette keys={k4} />
        <NameTag2 at={t(38)} x={90} y={420} name="A ESCADA" bg={P2.cyan} r={-5} />
        {f >= t(44) && <At x={520} y={600} s={pop(f, t(44), 11)} r={6}><HandSign text="ACOMPANHA O CARRO" w={460} color={P2.ink} bg={P2.yellow} r={0} /></At>}
      </Scene>

      {/* 5 — cabe o Jurandir, 3 sacos de cimento e 6 pedreiros */}
      <Scene from={cut(49)} to={cut(66)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k5}>
          <DOF keys={k5}><NightStreet sky="day" lights={false} /></DOF>
          <Contact x={UX + 40} y={UY + 370} w={700} />
          <At x={UX} y={UY + (f >= t(60) ? 12 + Math.abs(Math.sin(f / 3)) * 4 : f >= t(54) ? 6 : 0)}>
            <UnoCar w={760} cement={f >= t(54)} crowd={f < t(60) ? (f >= t(51) ? 1 : 0) : Math.min(7, 1 + Math.floor((f - t(60)) / 4))} />
          </At>
          {f < t(52) && <At x={interpolate(f, [cut(49), t(51)], [1100, 820], {extrapolateRight: 'clamp'})} y={880} s={0.9}><Jurandir width={260} expr="happy" blink={B(2)} look={[-0.6, 0]} /></At>}
        </Cam>
        <NameTag2 at={t(51)} x={560} y={430} title="o ajudante" name="JURANDIR" bg={P2.yellow} r={5} />
        {f < t(60) && <Big2 at={t(54)} top={620} size={110} color="#fff" r={-3}>+3 SACOS DE CIMENTO</Big2>}
        <Big2 at={t(60)} top={620} size={140} color={P2.yellow} r={3}>+6 PEDREIROS</Big2>
      </Scene>

      {/* 6 — sobe a ladeira de ré (de frente não tem força) */}
      <Scene from={cut(66)} to={cut(80)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k6}>
          <DOF keys={k6}><Ladeira /></DOF>
          {(() => {
            const k = interpolate(f, [cut(66), cut(80)], [0, 1]);
            const x = -40 + k * 520, y = 1170 - k * 340;
            return <At x={x} y={y + Math.sin(f / 2) * 2} r={-33}><UnoCar w={560} side="passenger" crowd={7} cement speed={-0.6} smoke /></At>;
          })()}
        </Cam>
        <Big2 at={t(73)} top={420} size={170} color={P2.yellow} r={-6}>DE RÉ</Big2>
        {f >= t(76) && <At x={160} y={640} s={pop(f, t(76), 11)} r={-3}><HandSign text="de frente não tem força" w={720} /></At>}
      </Scene>

      {/* 7 — Seu Valdir ficou rico */}
      <Scene from={cut(80)} to={cut(90)} zoom={0.08} pan={[0, -20]} hardCut>
        <PopBG a="#FFB020" b="#F29A10" />
        {f >= t(88) && <CoinRain from={t(88)} to={cut(90)} n={16} />}
        <At x={290} y={760 + bob(f, 1, 5)}><Valdir width={500} expr={f >= t(88) ? 'happy' : 'neutral'} blink={B(3)} armUp={f >= t(89) ? 'both' : 'none'} /></At>
        <NameTag2 at={t(84)} x={70} y={420} title="dono da firma" name="SEU VALDIR" bg={P2.cyan} r={-5} />
        <Big2 at={t(89)} top={620} size={170} color="#fff" r={4}>FICOU RICO</Big2>
      </Scene>

      {/* 8 — vendeu por 800 e comprou caminhonete zero */}
      <Scene from={cut(90)} to={cut(101)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k8}>
          <DOF keys={k8}><NightStreet sky="day" lights={false} /></DOF>
          {f < t(97) ? (
            <>
              <Contact x={UX + 40} y={UY + 370} w={700} />
              <At x={UX} y={UY}><UnoCar w={760} /></At>
              <At x={140} y={700} r={-6}><HandSign text="VENDE-SE R$ 800" w={380} /></At>
            </>
          ) : (
            <>
              <Contact x={60} y={1390} w={960} o={0.5} />
              <At x={40} y={970 - (1 - pop(f, t(97), 10)) * 200}><Caminhonete w={1000} /></At>
              <Sparkles at={t(99)} x={540} y={1100} n={18} color="#fff" />
            </>
          )}
        </Cam>
        <Vignette keys={k8} />
        {f >= t(99) && <Big2 at={t(99)} top={460} size={140} color={P2.yellow} r={-4}>CAMINHONETE ZERO</Big2>}
      </Scene>

      {/* 9 — primeira chuva: atolou na rua de barro */}
      <Scene from={cut(101)} to={cut(111)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k9}>
          <DOF keys={k9}><MudRoad /></DOF>
          <At x={90} y={950}><Caminhonete w={900} mud={interpolate(f, [cut(101), t(106)], [0.2, 0.85], {extrapolateRight: 'clamp'})} sink={interpolate(f, [t(104), t(106) + 10], [0, 50], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} spin={f >= t(105)} /></At>
          <div style={{position: 'absolute', left: 0, top: 1330, width: 1080, height: 120, background: 'linear-gradient(rgba(122,84,52,0),#7A5434 40%)'}} />
        </Cam>
        <Stamp at={t(106)} x={260} y={600} text="ATOLOU" size={140} />
      </Scene>

      {/* 10 — o guincho não subiu */}
      <Scene from={cut(111)} to={cut(115)} zoom={0.06} pan={[0, 0]} hardCut>
        <MudRoad />
        <At x={160 + shake(f, t(112), 60, 6)} y={1010} r={-4}><Guincho w={760} spin={f >= t(113)} /></At>
        <div style={{position: 'absolute', left: 0, top: 1330, width: 1080, height: 120, background: 'linear-gradient(rgba(122,84,52,0),#7A5434 40%)'}} />
        <NameTag2 at={t(112)} x={90} y={430} name="GUINCHO" bg={P2.yellow} r={-4} />
        <Stamp at={t(113)} x={290} y={700} text="NÃO SUBIU" size={110} />
      </Scene>

      {/* 10b — o trator não subiu */}
      <Scene from={cut(115)} to={cut(119)} zoom={0.06} pan={[0, 0]} hardCut>
        <MudRoad />
        <At x={240 + shake(f, t(116), 60, 6)} y={950} r={-3}><Trator w={640} spin={f >= t(117)} /></At>
        <div style={{position: 'absolute', left: 0, top: 1330, width: 1080, height: 120, background: 'linear-gradient(rgba(122,84,52,0),#7A5434 40%)'}} />
        <NameTag2 at={t(116)} x={90} y={430} name="TRATOR" bg={P2.lime} r={-4} />
        <Stamp at={t(117)} x={290} y={700} text="NÃO SUBIU" size={110} />
      </Scene>

      {/* 11 — lá de baixo, um barulho conhecido (foco na curva lá embaixo) */}
      <Scene from={cut(119)} to={cut(127)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k11}>
          <DOF keys={k11} k={4}><MudRoad /></DOF>
          <At x={420} y={950}><Caminhonete w={900} mud={0.85} sink={50} /></At>
          <At x={720} y={640}><Valdir width={300} expr="worried" blink={B(4)} look={[-0.8, 0.6]} /></At>
          {f >= t(123) && [0, 1, 2, 3].map((i) => {
            const tt = ((f - t(123) + i * 10) % 40) / 40;
            return <div key={i} style={{position: 'absolute', left: 120 + tt * 60, top: 1300 - tt * 160, width: 50 + tt * 80, height: 50 + tt * 80, borderRadius: '50%', background: `rgba(140,140,150,${0.7 * (1 - tt)})`}} />;
          })}
        </Cam>
        {f >= t(125) && (
          <div style={{position: 'absolute', left: 90, top: 520, fontFamily: F2, fontSize: 120, color: P2.yellow, WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `7px 8px 0 ${P2.magenta}`, transform: `rotate(-6deg) scale(${pop(f, t(125), 10)}) translateX(${Math.sin(f / 2) * 5}px)`}}>
            PÓ-PÓ-PÓ...
          </div>
        )}
      </Scene>

      {/* 12 — era o Uno. De ré. Com a escada. E os seis pedreiros. */}
      <Scene from={cut(127)} to={cut(139)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k12}>
          <DOF keys={k12}><MudRoad /></DOF>
          <At x={560} y={1010}><Caminhonete w={620} mud={0.85} sink={40} /></At>
          {(() => {
            const x = interpolate(f, [cut(127), t(131) + 10], [-600, 0], {extrapolateRight: 'clamp', easing: (v) => 1 - (1 - v) ** 3});
            return <At x={x} y={1060 + Math.sin(f / 2) * 2}><UnoCar w={560} side="passenger" crowd={7} smoke speed={f < t(131) + 10 ? -1 : 0} dirt={0.6} /></At>;
          })()}
        </Cam>
        <Vignette keys={k12} />
        <Big2 at={t(129)} top={420} size={170} color={P2.yellow} r={-5}>ERA O UNO</Big2>
        {f >= t(131) && <Big2 at={t(131)} top={610} size={140} color="#fff" r={4}>DE RÉ</Big2>}
        <Flash at={t(129)} max={0.35} />
      </Scene>

      {/* 13 — puxou com corda de varal e ainda deu tchau */}
      <Scene from={cut(139)} to={cut(151)} zoom={0} pan={[0, 0]} hardCut>
        {(() => {
          const pull = interpolate(f, [t(139), t(147)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const ux = 20 - pull * 240, cx = 600 - Math.max(0, pull - 0.15) * 300;
          const tight = Math.min(1, pull * 4);
          return (
            <Cam keys={k13}>
              <DOF keys={k13}><MudRoad /></DOF>
              <At x={cx} y={1010 + (1 - Math.min(1, pull * 1.5)) * 40}><Caminhonete w={620} mud={0.85} spin={pull > 0 && pull < 1} /></At>
              <At x={ux} y={1060 + Math.sin(f / 2) * 2}><UnoCar w={520} side="passenger" crowd={7} smoke={pull < 1} speed={pull < 1 ? 1 : 0} dirt={0.6} /></At>
              <Varal x1={ux + 470} y1={1250} x2={cx + 30} y2={1210} tight={tight} />
              {f >= t(147) && (
                <At x={ux + 150} y={850} s={0.8}>
                  <Jurandir width={240} expr="happy" blink={B(6)} armUp="right" look={[0.6, 0.2]} style={{transform: `rotate(${Math.sin(f / 3) * 6}deg)`}} />
                </At>
              )}
            </Cam>
          );
        })()}
        <Vignette keys={k13} />
        {f >= t(144) && <NameTag2 at={t(144)} x={500} y={430} title="corda de" name="VARAL" bg={P2.yellow} r={5} />}
        <Big2 at={t(150)} top={600} size={160} color={P2.lime} r={-4}>TCHAU</Big2>
      </Scene>

      {/* 14 — hoje o Seu Valdir paga aluguel pro Uno */}
      <Scene from={cut(151)} to={cut(159)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={k14}>
          <DOF keys={k14}><NightStreet sky="dusk" lights={false} /></DOF>
          <Contact x={60} y={1370} w={640} />
          <At x={20} y={1050}><UnoCar w={620} crowd={0} /></At>
          <At x={640} y={720 + bob(f, 2, 4)}><Valdir width={360} expr="worried" blink={B(7)} look={[-0.8, 0.2]} armUp="left" /></At>
          {f >= t(155) && <At x={140} y={620} s={pop(f, t(155), 10)} r={-4}><Orcamento w={500} title="RECIBO" lines={['Aluguel do Uno', 'Pago: Seu Valdir']} total="R$ 800/mês" /></At>}
        </Cam>
        <Big2 at={t(156)} top={330} size={130} color={P2.yellow} r={-4}>PAGA ALUGUEL</Big2>
      </Scene>

      {/* 15 — comenta aí */}
      {f >= cut(159) && (
        <Scene from={cut(159)} to={END} zoom={0.06} pan={[0, -20]} hardCut>
          <NightStreet sky="day" lights={false} />
          <Contact x={UX + 40} y={UY + 370} w={700} />
          <At x={UX} y={UY}><UnoCar w={760} crowd={7} cement /></At>
          <AbsoluteFill style={{background: 'rgba(15,10,25,0.45)'}} />
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 330, gap: 40}}>
            <div style={{background: P2.magenta, color: '#fff', border: `7px solid ${P2.ink}`, borderRadius: 18, padding: '4px 44px', fontSize: 96, transform: `scale(${pop(f, t(159), 12)}) rotate(-4deg)`, WebkitTextStroke: `6px ${P2.ink}`, paintOrder: 'stroke fill', filter: stickerFx(5)}}>COMENTA AÍ!</div>
            <div style={{fontSize: 96, lineHeight: 1.0, textAlign: 'center', color: '#fff', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `7px 8px 0 ${P2.cyan}`, transform: `scale(${pop(f, t(161), 12)}) rotate(2deg)`}}>
              TUA FIRMA TEM UM<br /><span style={{color: P2.yellow}}>CARRO IMORTAL?</span>
            </div>
            <div style={{marginTop: 20, fontSize: 84, color: P2.yellow, WebkitTextStroke: `12px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `6px 7px 0 ${P2.magenta}`, transform: `scale(${pop(f, t(166), 10)}) translateY(${Math.sin(f / 5) * 8}px)`}}>↓ CONTA AQUI ↓</div>
          </AbsoluteFill>
        </Scene>
      )}

      <Grain />
      {f < cut(159) && <Captions />}
    </AbsoluteFill>
  );
};
