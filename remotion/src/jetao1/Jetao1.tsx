import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import align from './align.json';
import {C, FONT, FPS, strokeText} from '../theme';
import {bob, blinking, pop, ramp, sec, shake} from '../components/anim';
import {Cleiton, Vizinha, Person} from '../components/Person';
import {Balloon} from '../components/ui';
import {Scene, Par, At as At0, Word, Punch, Flash, Sparkles, CoinRain, countUp} from '../components/scene';
import {F2, MARKER, P2, stickerFx, Grain, PopBG, NameTag2, Big2, Poll2, makeCaptions2, Chunk2} from '../components/estilo2';
import {NightStreet, Sedan, SportsCar, Hatch, SpeedBump, TrafficLight, Padaria, Turbo, ZapPhone, Shadow, Orcamento} from '../components/carros';

/** tudo que é ator (personagem, carro, objeto) vira figurinha: contorno branco + sombra dura */
const At: React.FC<React.ComponentProps<typeof At0>> = (p) => <div style={{filter: stickerFx(5)}}><At0 {...p} /></div>;

const W = align.words as Word[];
const t = (i: number) => sec(W[i].start);
export const JETAO1_DURATION = Math.round((align.duration + 2.5) * FPS);

const Y = C.yellow, R = C.red, G = C.green;
// legenda: palavrão com asterisco SÓ aqui
const CHUNKS: Chunk2[] = [
  [0, 2], [3, 4, 'JETTÃO BENGADOR.', {0: Y, 1: Y}], [5, 8], [9, 9, undefined, {0: Y}], [10, 12],
  [13, 16, undefined, {3: Y}], [17, 18], [19, 21], [22, 23, 'MENOS ELE.', {0: R, 1: R}],
  [24, 26, undefined, {1: Y}], [27, 29, undefined, {0: Y}], [30, 32], [33, 33, 'PORR*.', {0: R}],
  [34, 38, 'PRIMEIRO VEIO O STAGE 1.', {3: Y, 4: Y}], [39, 42, 'O FAMOSO KIT PADARIA.', {2: Y, 3: Y}],
  [43, 47, undefined, {4: Y}], [48, 50, undefined, {1: R, 2: R}],
  [51, 55, 'DEPOIS VEIO O STAGE 2.', {3: Y, 4: Y}], [56, 58, undefined, {2: Y}], [59, 60, undefined, {1: R}],
  [61, 63], [64, 65, undefined, {1: Y}], [66, 68, undefined, {1: R, 2: R}],
  [69, 70, undefined, {1: Y}], [71, 74, undefined, {3: Y}], [75, 78, 'ÀS 2 DA MANHÃ.', {1: R, 2: R}],
  [79, 80, undefined, {1: Y}], [81, 84, undefined, {3: R}], [85, 86], [87, 88], [89, 91, undefined, {2: Y}],
  [92, 92], [93, 96], [97, 101, undefined, {4: R}], [102, 102, undefined, {0: Y}], [103, 105], [106, 108, undefined, {2: Y}],
  [109, 111], [112, 114, undefined, {2: R}], [115, 118, undefined, {3: Y}], [119, 121], [122, 124, 'NEM VIU ELE.', {0: R, 1: R, 2: R}],
  [125, 127, undefined, {2: Y}], [128, 131], [132, 133, undefined, {1: G}],
  [145, 148], [149, 151], [152, 154, undefined, {1: G}], [155, 156], [157, 159, 'DO STAGE 3.', {1: Y, 2: Y}],
  [163, 165, undefined, {2: Y}], [166, 167], [168, 169, undefined, {1: R}],
];

const T = {S1: 0, S2: 3.98, S3: 8.08, S4: 11.8, S5: 14.8, S6: 17.96, S7: 21.48, S8: 24.9, S9: 28.69, S10: 32.3, S11: 39.6, S12: 44.77, S13: 52.18, S14: 57.36, POLL: 61.7};
const capY = (s: number) => (s < T.S4 ? 1560 : s < T.S7 ? 1580 : s < T.S13 ? 1580 : 1600);
const Captions = makeCaptions2(W, CHUNKS, capY);

const Big: React.FC<{at: number; top: number; size: number; color: string; children: React.ReactNode; stroke?: number; r?: number}> = ({at, top, size, color, children, r = -3}) => <Big2 at={at} top={top} size={size} color={color} r={r}>{children}</Big2>;
const Stamp: React.FC<{at: number; x: number; y: number; text: string; color?: string; size?: number; r?: number}> = ({at, x, y, text, color = C.redPill, size = 110, r = -12}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = Math.max(1, 2.2 - (f - at) * 0.3);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, border: `12px solid ${color}`, borderRadius: 20, padding: '2px 34px', fontSize: size, fontFamily: F2, color, background: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', filter: stickerFx(5)}}>{text}</div>;
};

export const Jetao1: React.FC = () => {
  const f = useCurrentFrame();
  const B = (seed: number) => blinking(f, seed);
  const F = (k: keyof typeof T) => sec(T[k]);
  const END = JETAO1_DURATION;

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: F2}}>
      <Audio src={staticFile('jetao1/mix.wav')} />

      {/* 1 — "Esse é o Jetão Bengador. E esse é o Cleiton, o dono dele." */}
      <Scene from={F('S1')} to={F('S2')} zoom={0.07} pan={[0, -30]}>
        <Par depth={0.5}><NightStreet /></Par>
        <At x={-120} y={1010}><Sedan w={960} sticker="Jettão Bengador" pops={f % 40 < 10} /></At>
        <Shadow x={640} y={1440} w={400} />
        <At x={640} y={640 + bob(f, 1, 5)}><Cleiton width={400} expr="happy" blink={B(1)} look={[-0.6, 0]} /></At>
        <NameTag2 at={t(3)} x={50} y={470} title="esse é o" name="JETTÃO BENGADOR" />
        <NameTag2 at={t(9)} x={620} y={500} name="CLEITON" bg={P2.cyan} r={6} />
        <Sparkles at={t(4)} x={330} y={1180} n={14} />
      </Scene>

      {/* 2 — todo mundo tem carro normal... menos ele */}
      <Scene from={F('S2')} to={F('S3')} zoom={0.05} pan={[60, 0]}>
        <Par depth={0.5}><NightStreet /></Par>
        {[['#D9C9A3', 0], ['#B9C7D6', 1]].map(([c, i]: any) => <At key={i} x={-200 + i * 560} y={1080}><Hatch w={540} color={c} /></At>)}
        {f >= t(22) ? (
          <At x={60} y={1030 + (1 - pop(f, t(22), 10)) * 260}><Sedan w={960} sticker="Jettão Bengador" pops /></At>
        ) : (
          <At x={700} y={1080}><Hatch w={540} color="#C9B79A" /></At>
        )}
        {f >= t(22) && <Big at={t(22)} top={560} size={150} color={C.yellow} r={-4}>MENOS ELE</Big>}
        <Flash at={t(22)} max={0.45} />
      </Scene>

      {/* 3 — original de fábrica? Claro que não, porr* */}
      <Scene from={F('S3')} to={F('S4')} zoom={0.06} pan={[0, -24]}>
        <Par depth={0.5}><NightStreet lights={false} /></Par>
        <At x={160} y={1020}><Sedan w={940} sticker="Jettão Bengador" /></At>
        {f < t(30) && <div style={{position: 'absolute', left: 420, top: 560, fontSize: 280, fontWeight: 700, color: C.yellow, ...strokeText(20), transform: `scale(${pop(f, t(24), 9)}) rotate(${Math.sin(f / 4) * 6}deg)`}}>?</div>}
        <Stamp at={t(30) + 4} x={190} y={620} text="ORIGINAL? NÃO" />
        <At x={-40} y={680}><Cleiton width={400} expr={f >= t(30) ? 'happy' : 'neutral'} blink={B(2)} look={[0.8, 0]} /></At>
      </Scene>

      {/* 4 — Stage 1: o famoso kit padaria */}
      <Scene from={F('S4')} to={F('S5')} zoom={0.06} pan={[0, -24]}>
        <Punch at={[t(37), t(41)]}>
          <PopBG a="#232035" b="#2D2944" dots="rgba(46,230,230,0.18)" />
          <At x={340} y={500} s={pop(f, t(34), 10)}><Turbo w={400} spin={f * 25} /></At>
          <Big at={t(37)} top={930} size={170} color={C.yellow}>STAGE 1</Big>
          {f >= t(39) && <div style={{position: 'absolute', left: 170, top: 1130, transform: `scale(${pop(f, t(39), 9)}) rotate(-4deg)`, background: P2.yellow, border: `9px solid ${C.ink}`, borderRadius: 20, padding: '6px 40px', fontSize: 104, fontFamily: F2, color: P2.ink, filter: stickerFx(6)}}>🥖 KIT PADARIA</div>}
          <Sparkles at={t(41)} x={540} y={1200} n={14} />
        </Punch>
      </Scene>

      {/* 5 — vai na padaria em 4 segundos */}
      <Scene from={F('S5')} to={F('S6')} zoom={0.05} pan={[-40, 0]}>
        <Par depth={0.4}><NightStreet sky="dusk" hill={false} /></Par>
        <At x={600} y={807}><Padaria w={460} /></At>
        <At x={-960 + ramp(f, t(46), t(50) + 8, 0, 1140)} y={1060}><Sedan w={900} sticker="Jettão Bengador" speed={3} pops /></At>
        {f >= t(46) && Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: ((f * 40 + i * 190) % 1300) - 200, top: 1150 + i * 40, width: 200, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.55)'}} />)}
        {f >= t(48) && <div style={{position: 'absolute', left: 300, top: 520, background: C.ink, border: `7px solid ${C.ink}`, borderRadius: 60, padding: '8px 40px', fontSize: 110, fontWeight: 700, color: C.green, transform: `scale(${pop(f, t(48), 9)})`}}>⏱ {(Math.min(4, ramp(f, t(48), t(50) + 6, 0, 4))).toFixed(1)}s</div>}
      </Scene>

      {/* 6 — Stage 2: a padaria ficou pequena */}
      <Scene from={F('S6')} to={F('S7')} zoom={0.05} pan={[0, -24]}>
        <Punch at={[t(54), t(60)]}>
          <Par depth={0.4}><NightStreet sky="dusk" hill={false} /></Par>
          <Big at={t(54)} top={480} size={170} color={C.yellow}>STAGE 2</Big>
          <At x={560} y={850} s={ramp(f, t(56), t(60) + 6, 1, 0.22)}><Padaria w={400} /></At>
          <At x={-60} y={1060}><Sedan w={900} sticker="Jettão Bengador" pops /></At>
          {f >= t(60) && <div style={{position: 'absolute', left: 620, top: 1100, fontFamily: MARKER, fontSize: 70, fontWeight: 700, color: '#fff', ...strokeText(10), transform: `scale(${pop(f, t(60), 9)})`}}>← PADARIA</div>}
        </Punch>
      </Scene>

      {/* 7 — rebaixado: o quebra-molas virou inimigo pessoal */}
      <Scene from={F('S7')} to={F('S8')} zoom={0.07} pan={[30, -20]}>
        <Par depth={0.5}><NightStreet /></Par>
        <At x={360} y={1330}><SpeedBump w={600} angry={f >= t(65)} /></At>
        <At x={-700 + ramp(f, F('S7'), t(65), 0, 480)} y={1030 + (f >= t(65) ? shake(f, t(65), 30, 8) : 0)}><Sedan w={900} lowered={1.4} sticker="Jettão Bengador" /></At>
        {f >= t(65) && [0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 380 + i * 30 + Math.sin(f + i) * 20, top: 1320 - ((f * 5 + i * 13) % 60), fontSize: 40, color: '#FFB020', ...strokeText(5)}}>✦</div>)}
        {f >= t(66) && <Big at={t(66)} top={560} size={110} color={C.red}>INIMIGO PESSOAL</Big>}
      </Scene>

      {/* 8 — o escapamento estala que nem pipoca às 2 da manhã */}
      <Scene from={F('S8')} to={F('S9')} zoom={0.06} pan={[0, -24]}>
        <Par depth={0.5}><NightStreet /></Par>
        <AbsoluteFill style={{background: 'rgba(5,5,25,0.35)'}} />
        <At x={200} y={1030}><Sedan w={940} sticker="Jettão Bengador" pops /></At>
        {f >= t(71) && [0, 1, 2].map((i) => {
          const on = Math.floor((f - t(71)) / 7) % 3 === i;
          return on ? <div key={i} style={{position: 'absolute', left: 20 + i * 110, top: 900 - i * 70, fontSize: 110, fontWeight: 700, color: C.yellow, ...strokeText(12), transform: `rotate(${-12 + i * 10}deg)`}}>POW!</div> : null;
        })}
        {f >= t(75) && <div style={{position: 'absolute', left: 340, top: 500, background: C.ink, border: `7px solid ${C.ink}`, borderRadius: 60, padding: '8px 40px', fontSize: 110, fontWeight: 700, color: C.red, transform: `scale(${pop(f, t(75), 9)})`}}>02:00</div>}
      </Scene>

      {/* 9 — a vizinha chamou a polícia 3 vezes: pro barulho, não pro Cleiton */}
      <Scene from={F('S9')} to={F('S10')} zoom={0.07} pan={[0, -30]}>
        <Par depth={0.5}><NightStreet /></Par>
        <AbsoluteFill style={{background: 'rgba(5,5,25,0.3)'}} />
        <div style={{position: 'absolute', left: 140, top: 480, width: 800, height: 790, background: '#B784D9', border: `9px solid ${C.ink}`, borderRadius: 14}}>
          <div style={{position: 'absolute', left: 70, top: 70, width: 640, height: 560, background: '#FFD97A', border: `8px solid ${C.ink}`}} />
        </div>
        <At x={290} y={520}><Vizinha width={500} expr={f >= t(87) ? 'serious' : 'surprised'} holdPhone blink={B(3)} look={[0.4, 0.2]} /></At>
        <div style={{position: 'absolute', left: 230, top: 1270, display: 'flex', gap: 40}}>
          {[0, 1, 2].map((i) => f >= t(84) + i * 6 ? <div key={i} style={{width: 110, height: 110, borderRadius: 55, background: i % 2 ? '#3C86D6' : '#E5484D', border: `7px solid ${C.ink}`, fontSize: 64, textAlign: 'center', lineHeight: '96px', transform: `scale(${pop(f, t(84) + i * 6, 9)})`}}>🚨</div> : null)}
        </div>
        {f >= t(85) && <Big at={t(85)} top={1410} size={120} color={C.yellow}>3 VEZES</Big>}
      </Scene>

      {/* 10 — domingo, sinal vermelho, Ferrari do lado, acelerou, piscadinha */}
      <Scene from={F('S10')} to={F('S11')} zoom={0.05} pan={[0, -20]}>
        <Par depth={0.5}><NightStreet sky="day" lights={false} /></Par>
        <At x={900} y={600}><TrafficLight state="red" h={520} /></At>
        <At x={250} y={1130}><SportsCar w={760} /></At>
        <At x={-180} y={1180 + (f >= t(102) ? shake(f, t(102), 14, 6) : 0)}><Sedan w={960} sticker="Jettão Bengador" pops={f >= t(102) && f < t(102) + 30} /></At>
        {f >= t(102) && f < t(103) && <Big at={t(102)} top={560} size={120} color={C.yellow}>VRUM VRUM!</Big>}
        {f >= t(103) && (
          <div style={{position: 'absolute', left: 120, top: 420, width: 520, height: 520, borderRadius: 260, overflow: 'hidden', border: `10px solid ${C.ink}`, background: '#9FC6E6', transform: `scale(${pop(f, t(103), 10)})`}}>
            <div style={{position: 'absolute', left: 60, top: 60}}><Cleiton width={420} expr="happy" wink={f >= t(108)} blink={false} look={[0.9, 0]} /></div>
          </div>
        )}
      </Scene>

      {/* 11 — o sinal abriu... a Ferrari tava fazendo o retorno. Nem viu ele. */}
      <Scene from={F('S11')} to={F('S12')} zoom={0.05} pan={[0, -20]}>
        <Par depth={0.5}><NightStreet sky="day" lights={false} /></Par>
        <At x={900} y={600}><TrafficLight state={f >= t(111) ? 'green' : 'yellow'} h={520} /></At>
        {(() => {
          const p = ramp(f, t(116), t(121) + 10);
          const x = 250 - p * 900, flip = p > 0.25;
          return <At x={x} y={1130 - p * 160}><div style={{transform: `scale(${1 - p * 0.35})`}}><SportsCar w={760} flip={flip} /></div></At>;
        })()}
        <At x={-180 + ramp(f, t(111), t(112), 0, 40)} y={1180}><Sedan w={960} sticker="Jettão Bengador" /></At>
        <Stamp at={t(122)} x={180} y={560} text="NEM VIU ELE" />
      </Scene>

      {/* 12 — contou pra rua inteira que ganhou: "deixei a Ferrari no chinelo" */}
      <Scene from={F('S12')} to={F('S13')} zoom={0.06} pan={[30, -20]}>
        <Par depth={0.5}><NightStreet /></Par>
        {[[-40, '#6E3F22', 'short', '#3FA86A'], [180, '#9A5C36', 'puffs', '#E86A9A'], [820, '#C98A5E', 'short', '#5BB0D9']].map(([x, sk, hr, sh]: any, i) => (
          <At key={i} x={x} y={960 + (i % 2) * 30}><Person width={300} skin={sk} hair={hr} shirt={sh} expr={f >= t(137) ? 'surprised' : 'neutral'} blink={B(10 + i)} look={[x < 500 ? 0.8 : -0.8, 0]} /></At>
        ))}
        <At x={400} y={740 + Math.abs(Math.sin(f / 5)) * -12}><Cleiton width={440} expr="happy" blink={B(4)} look={[0, 0]} armUp={f >= t(135) ? 'right' : 'none'} /></At>
        {f >= t(134) && f < t(140) && <Balloon text={<>MANO, DEIXEI A FERRARI<br /><span style={{color: C.redPill}}>NO CHINELO</span>.</>} at={t(134)} x={60} y={460} w={900} tail="down" size={64} />}
        {f >= t(140) && <Balloon text={<>TAVA ATÉ COM<br /><span style={{color: C.redPill}}>VERGONHA DELA</span>.</>} at={t(140)} x={120} y={460} w={820} tail="down" size={66} />}
      </Scene>

      {/* 13 — segunda-feira: WhatsApp com o orçamento do Stage 3 */}
      <Scene from={F('S13')} to={F('S14')} zoom={0.06} pan={[0, -30]}>
        <PopBG a="#0E7C66" b="#0B6A57" />
        <At x={160} y={300 + Math.sin(f * 2.2) * (f < t(152) ? 3 : 0)}>
          <ZapPhone w={760} contact="Oficina do Tuca 🔧" msgs={[
            {t: 'Fala Cleiton!! 🔥', at: t(149)},
            {t: 'Segue o orçamento do STAGE 3:', at: t(155)},
            {t: 'R$ 18.000', at: t(160), big: true},
          ]} />
        </At>
      </Scene>

      {/* 14 — R$ 18 mil · e o Jetão ainda tava no boleto */}
      <Scene from={F('S14')} to={F('POLL')} zoom={0.06} pan={[0, -24]}>
        <Punch at={[t(160), t(169)]}>
          <PopBG a="#FF3D8B" b="#E52A78" />
          <Big at={t(160)} top={470} size={230} color="#fff" stroke={24}>R$ {countUp(f, t(160), t(162), 0, 18)} MIL</Big>
          {f >= t(165) && <At x={220} y={760} s={pop(f, t(165), 10)} r={-3}><Orcamento w={640} title="BOLETO — FINANCIAMENTO" lines={['Jettão Bengador', 'Parcela 14 de 60 😭']} total="EM ABERTO" /></At>}
          <At x={300} y={1150 + shake(f, t(169), 20, 8)}><Cleiton width={480} expr={f >= t(169) ? 'worried' : 'surprised'} blink={false} look={[0, -0.6]} /></At>
        </Punch>
        <Flash at={t(160)} max={0.4} />
      </Scene>

      {/* 15 — comenta aí: faz o Stage 3 ou vende o rim? */}
      {f >= F('POLL') && (
        <>
          <Scene from={F('POLL')} to={END} zoom={0.06} pan={[0, -20]}>
            <NightStreet />
            <At x={-120} y={1060}><Sedan w={920} sticker="Jettão Bengador" /></At>
            <At x={660} y={720}><Cleiton width={400} expr="worried" blink={B(5)} look={[-0.6, -0.4]} /></At>
          </Scene>
          <Poll2 title="COMENTA AÍ!" question="O CLEITON..." a="FAZ O STAGE 3" b="VENDE O RIM" at={t(170)} aAt={t(174)} bAt={t(178)} ctaAt={t(181)} />
        </>
      )}

      <Grain />
      <Captions />
    </AbsoluteFill>
  );
};
