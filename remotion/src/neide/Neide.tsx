import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import align from './align.json';
import {C, FPS} from '../theme';
import {bob, blinking, pop, sec, shake} from '../components/anim';
import {Person} from '../components/Person';
import {Scene, At as At0, Flash, Sparkles, countUp} from '../components/scene';
import {F2, P2, stickerFx, Grain, PopBG, NameTag2, Big2, makeCaptions2, Chunk2} from '../components/estilo2';
import {Cam, DOF, CamKey, HandSign} from '../components/uno';
import {SalaNeide, Celular, Bolha, AudioMsg, FlorBomDia, Geladeira, Relogio, ModoAviao, Porta} from '../components/neide';

const At: React.FC<React.ComponentProps<typeof At0>> = (p) => <div style={{filter: stickerFx(5)}}><At0 {...p} /></div>;

type W2 = {w: string; start: number; end: number; spk: string};
const W = align.words as W2[];
const t = (i: number) => sec(W[i].start);
const cut = (i: number) => sec(W[i].start - 0.12);
export const NEIDE_DURATION = Math.round((align.duration + 2.2) * FPS);

const Y = C.yellow, R = C.red, G = C.green;
// falas da Neide: legenda com sombra ciano (narrador = magenta)
const CHUNKS: Chunk2[] = [
  [0, 4, undefined, {3: Y, 4: Y}], [5, 10, undefined, {2: Y, 5: Y}], [11, 12], [13, 17, 'CINCO E DOZE DA MANHÃ,', {0: Y, 2: Y}], [18, 21, undefined, {2: Y, 3: Y}],
  [22, 25, 'BOM DIAAA, FAMÍLIA ABENÇOADA!'], [26, 28], [29, 31], [32, 35],
  [36, 39, undefined, {2: Y}], [40, 42], [43, 47, 'PORR* DE FLOR É AQUELA.', {0: R, 2: Y}], [48, 49],
  [50, 51], [52, 54, undefined, {2: Y}], [55, 61, '7 MINUTOS E 42 SEGUNDOS.', {0: R, 1: R, 3: R, 4: R}],
  [62, 66], [67, 70],
  [71, 75, undefined, {3: Y}], [76, 77, 'VINTE SEGUNDOS.', {0: G, 1: G}], [78, 81], [82, 84, undefined, {2: Y}],
  [85, 87], [88, 88], [89, 92],
  [93, 94, undefined, {1: Y}], [95, 96, undefined, {1: R}],
  [97, 100, 'REPASSA PRA DEZ PESSOAS...'], [101, 105],
  [106, 110, undefined, {2: Y, 3: R}], [111, 113], [114, 117, undefined, {1: Y, 3: R}], [118, 121],
  [122, 125], [126, 128, undefined, {0: Y, 2: Y}], [129, 129, undefined, {0: R}], [130, 132, undefined, {0: Y, 2: Y}], [133, 133, undefined, {0: R}],
  [134, 134, undefined, {0: Y}], [135, 138, undefined, {3: R}], [139, 144, 'PELA PRIMEIRA VEZ EM 11 ANOS.', {4: Y, 5: Y}],
  [145, 149, undefined, {4: R}], [150, 154, undefined, {1: Y, 4: Y}], [155, 160, undefined, {1: Y, 2: Y, 5: Y}], [161, 164, undefined, {1: Y}], [165, 167, undefined, {2: Y}],
  [168, 170, undefined, {0: R}], [171, 174], [175, 176, undefined, {1: Y}], [177, 178, undefined, {1: Y}],
  [179, 180], [181, 185, 'EU TAVA NO MODO AVIÃO.'], [186, 189], [190, 192],
  [193, 198, undefined, {4: Y, 5: Y}], [199, 200], [201, 205, 'CAÍRAM 312 MENSAGENS', {1: Y, 2: Y}], [206, 208], [209, 212, undefined, {2: Y, 3: Y}],
];
const neideChunk = new Set(CHUNKS.map((c, k) => (W[c[0]].spk === 'c' ? k : -1)).filter((k) => k >= 0));
const Captions = makeCaptions2(W, CHUNKS, () => 1600, (k) => (neideChunk.has(k) ? P2.cyan : P2.magenta));

const Stamp: React.FC<{at: number; x: number; y: number; text: string; color?: string; size?: number; r?: number}> = ({at, x, y, text, color = C.redPill, size = 110, r = -12}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = Math.max(1, 2.2 - (f - at) * 0.3);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${r}deg)`, border: `12px solid ${color}`, borderRadius: 20, padding: '2px 34px', fontSize: size, fontFamily: F2, color, background: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap', filter: stickerFx(5)}}>{text}</div>;
};
const K = (at: number, x = 540, y = 900, z = 1): CamKey => ({at, x, y, z});

/** a Neide fala? (boca mexe só nas palavras dela) */
const talking = (f: number) => {
  const s = f / FPS;
  return W.some((w) => w.spk === 'c' && s >= w.start - 0.03 && s <= w.end + 0.03) && Math.floor(f / 3) % 2 === 0;
};
const Neide: React.FC<React.ComponentProps<typeof Person>> = (p) => (
  <Person skin="#C68B5E" hair="bun" hairColor="#C9C9D1" shirt="#E86F9E" bottom="skirt" bottomColor="#6A4C93" glasses="eyes" shade {...p} />
);
const Wellington: React.FC<React.ComponentProps<typeof Person>> = (p) => <Person skin="#8A5634" hat="cap" hatColor="#2B9FE6" shirt="#F5C431" bottomColor="#2C3E66" shade {...p} />;
const Cida: React.FC<React.ComponentProps<typeof Person>> = (p) => <Person skin="#E2B48A" hat="curlers" hair="short" hairColor="#7A3E2A" shirt="#8BC48A" bottom="skirt" bottomColor="#B5446E" shade {...p} />;
const Cunhado: React.FC<React.ComponentProps<typeof Person>> = (p) => <Person skin="#D69A6A" hair="short" hairColor="#2A2230" shirt="#E5484D" bottomColor="#3A3A48" chain shade {...p} />;

/** rostinho da Neide falando no canto (durante os áudios) */
const TalkingHead: React.FC<{x?: number; y?: number}> = ({x = 40, y = 1150}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 330, height: 330, borderRadius: '50%', overflow: 'hidden', border: `9px solid ${P2.ink}`, background: 'linear-gradient(#FFD9A8,#F6B98A)', filter: stickerFx(5), transform: `rotate(${Math.sin(f / 8) * 3}deg)`}}>
      <div style={{position: 'absolute', left: 15, top: 20}}><Neide width={300} expr="happy" mouthOpen={talking(f)} blink={blinking(f, 9)} /></div>
    </div>
  );
};

export const Neide1: React.FC = () => {
  const f = useCurrentFrame();
  const B = (seed: number) => blinking(f, seed);
  const END = NEIDE_DURATION;
  const talk = talking(f);
  const prog = (i0: number, i1: number) => interpolate(f, [t(i0), sec(W[i1].end)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // câmeras de foco
  const kA: CamKey[] = [K(0, 540, 1000, 1.0), K(t(3), 540, 900, 1.35), K(t(10), 540, 950, 1.25)];
  const kB: CamKey[] = [K(cut(11), 540, 900, 1.0), K(t(13), 540, 760, 1.5), K(t(18), 540, 820, 1.25), K(cut(22), 540, 800, 1.4)];
  const kD: CamKey[] = [K(cut(36), 540, 900, 1.0), K(t(38), 540, 720, 1.9), K(t(43), 540, 720, 2.1), K(cut(50), 540, 720, 2.2)];
  const kE: CamKey[] = [K(cut(50), 540, 900, 1.0), K(t(55), 640, 1020, 1.9), K(cut(62), 640, 1020, 2.0)];
  const kG: CamKey[] = [K(cut(71), 540, 1000, 1.0), K(t(82), 540, 950, 1.1), K(t(84), 520, 740, 2.0), K(cut(85), 520, 740, 2.1)];
  const kH: CamKey[] = [K(cut(85), 300, 900, 1.3), K(t(88), 800, 900, 1.3), K(t(90), 540, 900, 1.1), K(t(92), 520, 740, 1.9), K(cut(93), 520, 740, 2.0)];
  const kJ: CamKey[] = [K(cut(97), 540, 900, 1.0), K(t(101), 540, 820, 1.4), K(t(105), 540, 800, 1.7)];
  const kN: CamKey[] = [K(cut(145), 1300, 900, 0.85), K(t(150), 540, 900, 1.0), K(t(155) - 4, 540, 900, 1.0), K(t(155) + 8, 1300, 900, 1.0), K(t(161) - 4, 1300, 900, 1.0), K(t(161) + 8, 2060, 900, 1.0), K(cut(168), 2060, 900, 1.1)];
  const kO: CamKey[] = [K(cut(168), 230, 950, 1.4), K(t(171), 230, 950, 1.4), K(t(174), 480, 1000, 1.15), K(t(177), 900, 950, 1.5), K(cut(179), 900, 950, 1.6)];
  const kP: CamKey[] = [K(cut(179), 540, 900, 1.0), K(t(181), 540, 860, 1.3), K(t(184), 640, 760, 1.6), K(cut(193), 640, 760, 1.7)];
  const kR: CamKey[] = [K(cut(199), 540, 900, 1.0), K(t(205), 540, 900, 1.15), K(cut(213), 540, 900, 1.2)];

  const phoneAt = (children: React.ReactNode, opts: {clock?: string; airplane?: boolean} = {}) => (
    <div style={{position: 'absolute', left: 180, top: 230}}><Celular w={720} clock={opts.clock} airplane={opts.airplane}>{children}</Celular></div>
  );

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: F2}}>
      <Audio src={staticFile('neide/mix.wav')} />

      {/* A — Essa é a Dona Neide, a dona do grupo da família */}
      <Scene from={0} to={cut(11)} zoom={0} pan={[0, 0]}>
        <Cam keys={kA}>
          <DOF keys={kA}><SalaNeide /></DOF>
          <At x={330} y={640 + bob(f, 1, 5)}><Neide width={420} expr="happy" blink={B(1)} holdPhone look={[0.5, 0]} /></At>
        </Cam>
        <NameTag2 at={t(3)} x={60} y={400} title="essa é a" name="DONA NEIDE" bg={P2.yellow} />
        {f >= t(6) && <At x={300} y={1260} s={pop(f, t(6), 11)} r={4}><HandSign text="dona do grupo da família" w={560} color={P2.ink} bg="#fff" r={0} /></At>}
      </Scene>

      {/* B — todo dia, 5h12, chega o bom dia */}
      <Scene from={cut(11)} to={cut(22)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={kB}>
          <DOF keys={kB}><SalaNeide night /></DOF>
          <div style={{position: 'absolute', left: 220, top: 640, transform: `scale(${pop(f, cut(11), 12)})`, filter: stickerFx(6)}}><Relogio t="05:12" w={640} /></div>
        </Cam>
        {f >= t(18) && (
          <div style={{position: 'absolute', left: 90, top: 300 + (1 - pop(f, t(18), 12)) * -300, width: 900, background: '#fff', border: `7px solid ${P2.ink}`, borderRadius: 30, padding: '22px 30px', fontSize: 54, color: P2.ink, filter: stickerFx(5)}}>
            <div style={{fontSize: 38, color: '#22906C'}}>FAMÍLIA ABENÇOADA</div>Neide: Bom diaaa família!!
          </div>
        )}
      </Scene>

      {/* C — áudio 1: bom dia com flor */}
      <Scene from={cut(22)} to={cut(36)} zoom={0.05} pan={[0, -20]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        {phoneAt(<>
          <Bolha who="Neide" s={pop(f, cut(22), 12)}><FlorBomDia w={520} /></Bolha>
          <Bolha who="Neide" s={pop(f, t(23), 12)}><AudioMsg w={720} progress={prog(22, 35)} dur="0:06" playing /></Bolha>
        </>)}
        <TalkingHead />
      </Scene>

      {/* D — com uma flor brilhando (zoom na flor) */}
      <Scene from={cut(36)} to={cut(50)} zoom={0} pan={[0, 0]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        <Cam keys={kD}>
          {phoneAt(<>
            <Bolha who="Neide"><FlorBomDia w={520} /></Bolha>
            <Bolha who="Neide"><AudioMsg w={720} progress={1} dur="0:06" /></Bolha>
          </>)}
        </Cam>
        <Sparkles at={t(38)} x={540} y={760} n={16} color="#fff" />
        {f >= t(40) && [0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 200 + i * 300, top: 380 + Math.sin(f / 5 + i) * 10, fontSize: 130, color: P2.yellow, WebkitTextStroke: `12px ${P2.ink}`, paintOrder: 'stroke fill', transform: `scale(${pop(f, t(40) + i * 4, 10)}) rotate(${(i - 1) * 12}deg)`}}>?</div>)}
        <Big2 at={t(43)} top={1180} size={100} color="#fff" r={-3}>QUE PORR* DE FLOR É ESSA</Big2>
      </Scene>

      {/* E — às sete vem o áudio: 7:42 */}
      <Scene from={cut(50)} to={cut(62)} zoom={0} pan={[0, 0]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        <Cam keys={kE}>
          {phoneAt(<>
            <Bolha who="Neide"><FlorBomDia w={360} /></Bolha>
            {f >= t(52) && <Bolha who="Neide" s={pop(f, t(52), 12)}><AudioMsg w={720} progress={0} dur="7:42" /></Bolha>}
          </>, {clock: '07:00'})}
        </Cam>
        {f >= t(55) && <Stamp at={t(55)} x={250} y={420} text="7:42" size={170} r={-8} />}
      </Scene>

      {/* F — áudio 2: "vou falar rapidinho" */}
      <Scene from={cut(62)} to={cut(71)} zoom={0.06} pan={[0, -20]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        {phoneAt(<>
          <Bolha who="Neide"><FlorBomDia w={360} /></Bolha>
          <Bolha who="Neide"><AudioMsg w={720} progress={prog(62, 70) * 0.05} dur="7:42" playing /></Bolha>
        </>, {clock: '07:00'})}
        <TalkingHead />
        {f >= t(69) && <At x={560} y={1250} s={pop(f, t(69), 10)} r={6}><HandSign text="rapidinho?" w={400} /></At>}
      </Scene>

      {/* G — vinte segundos; o resto é procurando o óculos (que tá na cabeça) */}
      <Scene from={cut(71)} to={cut(85)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={kG}>
          <DOF keys={kG}><SalaNeide /></DOF>
          <At x={330} y={640 + bob(f, 2, 5)}><Neide width={420} expr={f >= t(78) ? 'worried' : 'happy'} glasses={f >= t(78) ? 'head' : 'eyes'} blink={B(2)} look={f >= t(78) ? [Math.sin(f / 10), 0] : [0.4, 0]} /></At>
        </Cam>
        {f < t(78) && <Big2 at={t(76)} top={420} size={130} color={P2.lime} r={-4}>0:20 FALANDO</Big2>}
        {f >= t(78) && <Big2 at={t(78)} top={380} size={110} color="#fff" r={3}>7:22 PROCURANDO O ÓCULOS</Big2>}
      </Scene>

      {/* H — áudio 3: "cadê meu óculos?" (tá na cabeça) */}
      <Scene from={cut(85)} to={cut(93)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={kH}>
          <DOF keys={kH} k={4}><SalaNeide /></DOF>
          <At x={330} y={640 + bob(f, 3, 5)}><Neide width={420} expr="worried" glasses="head" mouthOpen={talk} blink={B(3)} look={[Math.sin(f / 7), -0.2]} /></At>
        </Cam>
        {f >= t(92) && <At x={160} y={330} s={pop(f, t(92), 10)} r={-5}><HandSign text="TÁ NA CABEÇA, NEIDE" w={760} /></At>}
      </Scene>

      {/* I — às nove, a corrente */}
      <Scene from={cut(93)} to={cut(97)} zoom={0.06} pan={[0, 0]} hardCut>
        <PopBG a="#2A2340" b="#221C36" dots="rgba(255,80,80,0.18)" />
        <div style={{position: 'absolute', left: 220, top: 640, filter: stickerFx(6)}}><Relogio t="09:00" w={640} color="#FF6B6B" /></div>
        <Big2 at={t(96)} top={1120} size={160} color={C.red} r={-4}>A CORRENTE</Big2>
      </Scene>

      {/* J — áudio 4: repassa pra 10 pessoas senão a geladeira queima */}
      <Scene from={cut(97)} to={cut(106)} zoom={0} pan={[0, 0]} hardCut>
        <PopBG a="#2A2340" b="#221C36" dots="rgba(255,80,80,0.18)" />
        <Cam keys={kJ}>
          {phoneAt(<>
            <Bolha who="Neide" s={pop(f, cut(97), 12)}>
              <div style={{fontSize: 56, color: '#C0392B', lineHeight: 1.05}}>!!! URGENTE !!!<br />REPASSA PRA 10 PESSOAS</div>
              <div style={{fontSize: 44, color: P2.ink}}>{f >= t(101) ? 'senão a tua GELADEIRA QUEIMA' : '...'}</div>
            </Bolha>
            <Bolha who="Neide"><AudioMsg w={720} progress={prog(97, 105)} dur="0:04" playing /></Bolha>
          </>, {clock: '09:00'})}
        </Cam>
        <TalkingHead x={700} y={1180} />
        <Flash at={t(105)} color="#FF3B3B" max={0.45} />
      </Scene>

      {/* K — o Wellington não repassou: geladeira queimou */}
      <Scene from={cut(106)} to={cut(118)} zoom={0.05} pan={[0, -20]} hardCut>
        <SalaNeide />
        <At x={100} y={620 + bob(f, 4, 5)}><Wellington width={400} expr={f >= t(117) ? 'scream' : 'neutral'} blink={B(4)} holdPhone look={[0.6, 0]} /></At>
        {f >= t(111) && <At x={620 + shake(f, t(117), 20, 10)} y={560} s={pop(f, t(111), 11)}><Geladeira w={340} burnt={f >= t(116)} /></At>}
        <NameTag2 at={t(108)} x={60} y={400} title="o primo" name="WELLINGTON" bg={P2.cyan} r={-4} />
        {f >= t(110) && f < t(111) && <Stamp at={t(110)} x={120} y={1180} text="NÃO REPASSOU" size={90} />}
        <Stamp at={t(117)} x={500} y={440} text="QUEIMOU" size={120} r={8} />
      </Scene>

      {/* K2 — desde então ninguém arrisca */}
      <Scene from={cut(118)} to={cut(122)} zoom={0.06} pan={[0, -20]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        {phoneAt(<>
          {['Tia Cida', 'Wellington', 'Cunhado', 'Vó Lurdes', 'Primo Jeff'].map((n, i) => f >= cut(118) + i * 4 && <Bolha key={i} who={n} me={i % 2 === 1} s={pop(f, cut(118) + i * 4, 12)}>REPASSADO!! AMÉM</Bolha>)}
        </>, {clock: '09:01'})}
      </Scene>

      {/* L — até que um dia: 5:12 nada, 5:13 nada */}
      <Scene from={cut(122)} to={cut(134)} zoom={0.06} pan={[0, 0]} hardCut>
        <SalaNeide night />
        <AbsoluteFill style={{background: 'rgba(10,8,20,0.45)'}} />
        <div style={{position: 'absolute', left: 220, top: 560, filter: stickerFx(6)}}><Relogio t={f >= t(130) ? '05:13' : '05:12'} w={640} /></div>
        {f >= t(129) && f < t(130) && <Big2 at={t(129)} top={1050} size={170} color="#fff" r={-4}>NADA.</Big2>}
        {f >= t(133) && <Big2 at={t(133)} top={1050} size={200} color={C.red} r={4}>NADA.</Big2>}
      </Scene>

      {/* M — meio-dia, silêncio pela primeira vez em 11 anos */}
      <Scene from={cut(134)} to={cut(145)} zoom={0.08} pan={[0, -20]} hardCut>
        <PopBG a="#F2A23A" b="#E08E28" />
        <div style={{position: 'absolute', left: 220, top: 300, filter: stickerFx(6)}}><Relogio t="12:00" w={640} color="#FFE45C" /></div>
        {f >= t(136) && <div style={{position: 'absolute', left: 340, top: 640, transform: `scale(${pop(f, t(136), 12)}) rotate(4deg)`, filter: stickerFx(5)}}><Celular w={400} clock="12:00" /></div>}
        {f >= t(138) && <Stamp at={t(138)} x={260} y={900} text="SILÊNCIO" size={120} color={P2.ink} r={-6} />}
        {f >= t(143) && <Big2 at={t(143)} top={1390} size={110} color={P2.yellow} r={3}>{`1ª VEZ EM ${countUp(f, t(143), t(144) + 6, 0, 11)} ANOS`}</Big2>}
      </Scene>

      {/* N — pânico: hospital, polícia, cunhado de olho na casa (câmera passa de um pro outro) */}
      <Scene from={cut(145)} to={cut(168)} zoom={0} pan={[0, 0]} hardCut>
        <PopBG a="#E5484D" b="#C93A3F" />
        <Cam keys={kN}>
          <At x={340} y={640 + shake(f, t(149), 30, 6)}><Wellington width={400} expr="scream" blink={false} holdPhone /></At>
          <At x={1100} y={640 + bob(f, 5, 5)}><Cida width={400} expr="scream" blink={false} holdPhone /></At>
          <At x={1860} y={640 + bob(f, 6, 4)}><Cunhado width={400} expr={f >= t(165) ? 'happy' : 'serious'} blink={B(6)} look={[-0.5, -0.3]} /></At>
          {f >= t(154) && <At x={330} y={420} s={pop(f, t(154), 10)} r={-5}><HandSign text="ALÔ, HOSPITAL?" w={440} /></At>}
          {f >= t(160) && <At x={1100} y={420} s={pop(f, t(160), 10)} r={5}><HandSign text="ALÔ, POLÍCIA?" w={440} /></At>}
          {f >= t(166) && <At x={1840} y={420} s={pop(f, t(166), 10)} r={-4}><HandSign text="e a casa, fica pra quem?" w={440} color={P2.ink} bg={P2.yellow} /></At>}
        </Cam>
        {f < t(150) && <Big2 at={t(149)} top={380} size={170} color="#fff" r={-4}>PÂNICO</Big2>}
        {f >= t(160) && f % 16 < 8 && <AbsoluteFill style={{background: 'rgba(40,90,255,0.12)'}} />}
      </Scene>

      {/* O — arrombaram a porta... ela no sofá vendo novela */}
      <Scene from={cut(168)} to={cut(179)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={kO}>
          <DOF keys={kO} k={4}><SalaNeide tv /></DOF>
          <At x={80} y={560}><Porta w={300} broken={interpolate(f, [t(169), t(170) + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></At>
          <At x={300} y={700}><Neide width={360} expr="happy" blink={B(7)} look={[1, 0]} /></At>
        </Cam>
        <Flash at={t(170)} max={0.5} />
        {f < t(172) && <Big2 at={t(168)} top={380} size={140} color="#fff" r={-5}>ARROMBARAM</Big2>}
        {f >= t(178) && <Big2 at={t(178)} top={380} size={130} color={P2.yellow} r={4}>VENDO NOVELA</Big2>}
      </Scene>

      {/* P — áudio 5: "eu tava no modo avião" (zoom no ícone) */}
      <Scene from={cut(179)} to={cut(193)} zoom={0} pan={[0, 0]} hardCut>
        <Cam keys={kP}>
          <DOF keys={kP} k={4}><SalaNeide tv /></DOF>
          <At x={300} y={640}><Neide width={440} expr={f < t(181) ? 'surprised' : 'happy'} mouthOpen={talk} blink={B(8)} look={[0, 0]} /></At>
          {f >= t(183) && <At x={660} y={560} s={pop(f, t(183), 11)}><ModoAviao on w={220} /></At>}
        </Cam>
        {f >= t(190) && <At x={110} y={1260} s={pop(f, t(190), 10)} r={-4}><HandSign text="pra economizar a internet" w={600} /></At>}
      </Scene>

      {/* Q — ela tinha descoberto o modo avião */}
      <Scene from={cut(193)} to={cut(199)} zoom={0.1} pan={[0, -20]} hardCut>
        <PopBG a="#FFB020" b="#F29A10" />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{transform: `scale(${pop(f, cut(193), 12)}) rotate(-4deg)`, filter: stickerFx(6)}}><ModoAviao on w={520} /></div>
        </AbsoluteFill>
        <Big2 at={t(197)} top={330} size={160} color="#fff" r={-4}>MODO AVIÃO</Big2>
      </Scene>

      {/* R — desligou: 312 mensagens de bom dia */}
      <Scene from={cut(199)} to={cut(213)} zoom={0} pan={[0, 0]} hardCut>
        <PopBG a="#22906C" b="#1C7C5C" dots="rgba(255,255,255,0.15)" />
        <Cam keys={kR}>
          <div style={{position: 'absolute', left: 180 + shake(f, t(201), 60, 8), top: 230}}>
            <Celular w={720} clock="12:47">
              {f >= t(201) && Array.from({length: 7}, (_, i) => {
                const k = Math.floor((f - t(201)) / 3) + i;
                return <Bolha key={k} who="Neide">{['Bom diaaa!', 'BOM DIA FAMÍLIA', 'Bom dia flor', 'Deus no comando', 'BOM DIA!!!', 'Bom dia abençoado'][k % 6]}</Bolha>;
              })}
            </Celular>
          </div>
        </Cam>
        {f < t(201) && <div style={{position: 'absolute', left: 280, top: 700, transform: `scale(${pop(f, cut(199), 12)})`, filter: stickerFx(6)}}><ModoAviao on={f < t(200)} w={520} /></div>}
        {f >= t(201) && (
          <div style={{position: 'absolute', left: 640, top: 250, width: 260, height: 260, borderRadius: '50%', background: C.red, border: `10px solid ${P2.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, color: '#fff', WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill', transform: `scale(${pop(f, t(201), 10)}) rotate(8deg)`, filter: stickerFx(5)}}>{countUp(f, t(201), t(205), 0, 312)}</div>
        )}
        {f >= t(209) && <Big2 at={t(209)} top={1200} size={130} color={P2.yellow} r={-4}>TODAS DE BOM DIA</Big2>}
      </Scene>

      {/* S — comenta aí */}
      {f >= cut(213) && (
        <Scene from={cut(213)} to={END} zoom={0.06} pan={[0, -20]} hardCut>
          <SalaNeide />
          <At x={330} y={700 + bob(f, 9, 5)}><Neide width={420} expr="happy" blink={B(9)} holdPhone /></At>
          <AbsoluteFill style={{background: 'rgba(15,10,25,0.45)'}} />
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 330, gap: 40}}>
            <div style={{background: P2.magenta, color: '#fff', border: `7px solid ${P2.ink}`, borderRadius: 18, padding: '4px 44px', fontSize: 96, transform: `scale(${pop(f, t(213), 12)}) rotate(-4deg)`, WebkitTextStroke: `6px ${P2.ink}`, paintOrder: 'stroke fill', filter: stickerFx(5)}}>COMENTA AÍ!</div>
            <div style={{fontSize: 92, lineHeight: 1.0, textAlign: 'center', color: '#fff', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `7px 8px 0 ${P2.cyan}`, transform: `scale(${pop(f, t(215), 12)}) rotate(2deg)`}}>
              QUEM É A <span style={{color: P2.yellow}}>DONA NEIDE</span><br />DA TUA FAMÍLIA?
            </div>
            <div style={{marginTop: 20, fontSize: 90, color: P2.yellow, WebkitTextStroke: `12px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `6px 7px 0 ${P2.magenta}`, transform: `scale(${pop(f, t(223), 10)}) translateY(${Math.sin(f / 5) * 8}px)`}}>↓ MARCA ELA ↓</div>
          </AbsoluteFill>
        </Scene>
      )}

      <Grain />
      {f < cut(213) && <Captions />}
    </AbsoluteFill>
  );
};
