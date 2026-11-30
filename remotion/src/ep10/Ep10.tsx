import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import align from './align.json';
import {C, FONT, HAND, FPS, strokeText} from '../theme';
import {bob, blinking, pop, ramp, sec, shake} from '../components/anim';
import {Rafa, Mae, Biel, Bike} from '../components/Person';
import {Hud, Balloon, TitleCard, Poll, Sunburst, ClockPill} from '../components/ui';
import {KitchenNight, TableFront, EvictionDoor, NotebookPage, Planks, StreetMorning} from '../components/sets';
import {Geladinho} from '../components/sets2';
import {Freezer, GeladinhoRow} from '../components/sets3';
import {Scene, Par, At, Write, makeCaptions, Chunk, Word, Punch, Flash, Sparkles, CoinRain, countUp} from '../components/scene';

const W = align.words as Word[];
const t = (i: number) => sec(W[i].start);
export const EP10_DURATION = Math.round((align.duration + 3) * FPS);

const Y = C.yellow, R = C.red, G = C.green;
const CHUNKS: Chunk[] = [
  [0, 1, undefined, {0: G, 1: G}], [2, 4], [5, 6], [7, 8, undefined, {1: G}],
  [9, 10], [11, 12, undefined, {1: Y}], [13, 15, undefined, {1: Y, 2: Y}], [16, 17, undefined, {1: Y}],
  [18, 19], [20, 21], [22, 24, undefined, {1: Y}], [25, 26, undefined, {0: R, 1: R}], [27, 28], [29, 30, undefined, {0: Y, 1: Y}], [31, 33], [34, 36, undefined, {2: R}],
  [47, 48, undefined, {1: Y}], [49, 50], [51, 52], [53, 55],
  [56, 58], [59, 60], [61, 64, undefined, {2: Y, 3: Y}], [65, 67, undefined, {0: Y, 1: Y, 2: Y}],
  [68, 70, undefined, {2: G}], [71, 73], [74, 75, undefined, {0: G, 1: G}],
  [76, 78], [79, 81], [92, 95], [96, 98], [99, 101, undefined, {2: G}],
  [114, 116], [117, 118, undefined, {1: Y}], [119, 120, undefined, {1: G}],
  [121, 122], [123, 124], [125, 125, undefined, {0: R}], [126, 127], [128, 129, undefined, {0: Y, 1: Y}], [130, 130, undefined, {0: R}],
  [135, 136, undefined, {0: Y}], [137, 137, undefined, {0: R}], [138, 139], [140, 142, undefined, {0: R}],
];

const T = {S1: 0, VOTE: 5.2, S3: 9.3, S4: 17.1, S5: 23.7, S6: 31.0, S7: 42.8, S7b: 51.5, S8: 54.6, S9: 62.3, POLL: 67.6};
const capY = (s: number) =>
  s < T.S3 ? 1720 : s < T.S4 ? 1720 : s < T.S5 ? 1720 : s < T.S6 ? 470 : s < T.S7 ? 1720 : s < T.S7b ? 1740 : s < T.S8 ? 470 : s < T.S9 ? 1720 : 1720;
const Captions = makeCaptions(W, CHUNKS, capY);

const Big: React.FC<{at: number; top: number; size: number; color: string; children: React.ReactNode; stroke?: number}> = ({at, top, size, color, children, stroke = 18}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontWeight: 700, fontSize: size, lineHeight: 1, color, ...strokeText(stroke), transform: `scale(${pop(f, at, 9)})`}}>{children}</div>;
};
const Tag: React.FC<{at: number; x: number; y: number; bg: string; children: React.ReactNode; r?: number; size?: number}> = ({at, x, y, bg, children, r = 0, size = 52}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `scale(${pop(f, at, 10)}) rotate(${r}deg)`, background: bg, border: `6px solid ${C.ink}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 700, color: '#fff', ...strokeText(6), whiteSpace: 'nowrap'}}>{children}</div>;
};
const Handshake: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f, at, 10);
  const shk = Math.sin((f - at) / 2.2) * 10 * Math.max(0, 1 - (f - at) / 40);
  return (
    <svg width={420} height={220} style={{position: 'absolute', left: x, top: y + shk, transform: `scale(${s})`, overflow: 'visible'}}>
      <rect x={-40} y={70} width={170} height={70} rx={30} fill={C.skin} stroke={C.ink} strokeWidth={9} />
      <rect x={290} y={70} width={170} height={70} rx={30} fill="#A86A44" stroke={C.ink} strokeWidth={9} />
      <ellipse cx={170} cy={110} rx={90} ry={56} fill={C.skin} stroke={C.ink} strokeWidth={9} />
      <ellipse cx={250} cy={100} rx={92} ry={58} fill="#A86A44" stroke={C.ink} strokeWidth={9} />
      <path d="M200,80 Q230,95 260,80 M205,105 Q235,120 265,105" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

export const Ep10: React.FC = () => {
  const f = useCurrentFrame();
  const B = (seed: number) => blinking(f, seed);
  const F = (k: keyof typeof T) => sec(T[k]);
  const END = EP10_DURATION;

  // semana (dias 12→16): guardado 336 → 1.036 · despejo 19 → 15 · meta 78 → 51 (amarela)
  const w0 = t(82), w1 = t(91) + 10;
  const day = f < w0 ? 12 : Math.min(16, 12 + Math.floor(ramp(f, w0, w1, 0, 4.99)));
  const guardado = countUp(f, w0, w1, 336, 1036);
  const newMeta = f >= t(113);
  const hud = {dia: day, guardado, despejo: 31 - day, meta: newMeta ? 51 : 78, metaAlert: !newMeta, despejoAlert: f >= t(25) && f < t(31)};

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: FONT}}>
      <Audio src={staticFile('ep10/mix.wav')} />

      {/* 1 — R$ 1.036: a conta fechando */}
      <Scene from={F('S1')} to={F('VOTE')} zoom={0.07} pan={[0, -24]}>
        <Sunburst color="#1F8A4C" ray="#26A05A" spin={0.3} />
        <At x={90} y={1150}><Rafa width={900} expr="happy" blink={B(1)} look={[0, -0.8]} /></At>
        <CoinRain from={0} to={sec(4)} n={14} />
        <Sparkles at={t(6)} x={540} y={1000} n={16} />
      </Scene>

      {/* 2 — "A maioria escolheu A: o Rafa perdoou o Biel" */}
      <Scene from={F('VOTE')} to={F('S3')} zoom={0.05} pan={[0, -24]}>
        <Sunburst color="#4B3A8C" ray="#56459A" spin={0.2} />
        <Punch at={[t(12), t(15)]}>
          <div style={{position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, t(9), 12)})`}}>
            <div style={{background: C.redPill, color: '#fff', border: `7px solid ${C.ink}`, borderRadius: 50, padding: '6px 44px', fontSize: 76, fontWeight: 700}}>A MAIORIA ESCOLHEU</div>
          </div>
          {f >= t(12) && (
            <div style={{position: 'absolute', top: 600, left: 100, transform: `scale(${pop(f, t(12), 10)})`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 30, background: C.cream, border: `8px solid ${C.ink}`, borderRadius: 34, padding: '26px 40px', width: 880, boxSizing: 'border-box', fontWeight: 700}}>
                <div style={{width: 120, height: 120, flex: 'none', borderRadius: 60, background: C.orange, border: `7px solid ${C.ink}`, color: '#fff', fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', ...strokeText(10)}}>A</div>
                <div style={{fontSize: 62, lineHeight: 1.05, color: C.ink, textAlign: 'center', flex: 1}}>PERDOA E O BIEL<br />PAGA AOS POUCOS</div>
              </div>
              <div style={{position: 'absolute', right: -30, top: -50, width: 130, height: 130, borderRadius: 65, background: '#2DA44E', border: `8px solid ${C.ink}`, color: '#fff', fontSize: 90, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t(12) + 6, 8)})`}}>✓</div>
            </div>
          )}
          <Sparkles at={t(12) + 6} x={900} y={620} n={12} />
          {f >= t(14) && <At x={40} y={1080 + (1 - pop(f, t(14), 12)) * 600}><Rafa width={440} expr="happy" blink={B(2)} look={[0.8, 0]} /></At>}
          {f >= t(17) && <At x={600} y={1110 + (1 - pop(f, t(17), 12)) * 600}><Biel width={400} expr="happy" blink={B(3)} look={[-0.8, 0]} /></At>}
        </Punch>
      </Scene>

      {/* 3 — recap: despejo */}
      <Scene from={F('S3')} to={F('S4')} zoom={0.05} pan={[-30, 0]}>
        <Par depth={0.6}><EvictionDoor stampAt={t(29)} /></Par>
        <At x={640} y={1180}><Rafa width={460} expr="determined" blink={B(4)} look={[-0.6, -0.4]} /></At>
      </Scene>

      {/* 4 — "Tu paga aos poucos, Biel. E cuida da tua irmã." → aperto de mão */}
      <Scene from={F('S4')} to={F('S5')} zoom={0.07} pan={[0, -30]}>
        <KitchenNight table={false} />
        <At x={-60} y={880}><Rafa width={560} expr="happy" blink={B(5)} look={[0.8, 0]} /></At>
        <At x={540} y={900}><Biel width={520} expr={f >= t(51) ? 'happy' : 'sad'} blink={B(6)} look={[-0.8, f >= t(47) ? 0.4 : 0]} /></At>
        {f < t(47) && <Balloon text={<>TU PAGA AOS POUCOS, BIEL.<br /><span style={{color: C.greenDark}}>E CUIDA DA TUA IRMÃ.</span></>} at={t(37)} x={60} y={460} w={820} tail="left" size={56} />}
        <Handshake at={t(52)} x={330} y={1330} />
        <Sparkles at={t(52)} x={540} y={1440} n={10} />
      </Scene>

      {/* 5 — 5 da manhã: Biel chega primeiro, vende o dobro, devolve R$ 8 */}
      <Scene from={F('S5')} to={F('S6')} zoom={0.06} pan={[40, -10]}>
        <Par depth={0.5}><StreetMorning /></Par>
        <AbsoluteFill style={{background: 'linear-gradient(rgba(60,40,110,0.45), rgba(240,140,80,0.15))'}} />
        <ClockPill text="5:00" x={660} y={470} at={t(65)} size={72} />
        <At x={380 - ramp(f, t(56), t(59) + 10, -500, 0)} y={1040}>
          <div style={{position: 'relative'}}>
            <Bike width={300} style={{position: 'absolute', left: -70, top: 380}} />
            <Biel width={260} expr="determined" blink={B(7)} look={[-0.6, 0]} />
          </div>
        </At>
        <Tag at={t(68)} x={140} y={640} bg={C.greenDark} size={64} r={-4}>VENDEU O DOBRO</Tag>
        {f >= t(74) && <div style={{position: 'absolute', left: 560, top: 800 - ramp(f, t(74), t(74) + 20, 0, 60), background: '#fff', border: `6px solid ${C.ink}`, borderRadius: 40, padding: '6px 28px', fontSize: 70, fontWeight: 700, color: C.greenDark, transform: `scale(${pop(f, t(74), 9)})`}}>+ R$ 8</div>}
      </Scene>

      {/* 6 — a semana inteira: dias 12→16, 200/dia, R$ 132/dia, número verde */}
      <Scene from={F('S6')} to={F('S7')} zoom={0.05} pan={[0, -24]}>
        <Punch at={[t(82), t(84), t(88)]}>
          <Sunburst color="#1F8A4C" ray="#26A05A" spin={0.25} />
          <div style={{position: 'absolute', top: 470, left: 60, width: 960, display: 'flex', justifyContent: 'space-between'}}>
            {[12, 13, 14, 15, 16].map((d, i) => {
              const on = f >= w0 + i * ((w1 - w0) / 5);
              return (
                <div key={d} style={{width: 170, background: C.cream, border: `7px solid ${C.ink}`, borderRadius: 18, textAlign: 'center', fontWeight: 700, transform: `scale(${on ? pop(f, w0 + i * ((w1 - w0) / 5), 10) : 0.85})`, opacity: on ? 1 : 0.5}}>
                  <div style={{background: C.redPill, color: '#fff', fontSize: 34, borderRadius: '10px 10px 0 0', padding: '4px 0'}}>DIA</div>
                  <div style={{fontSize: 84, color: C.ink}}>{d}</div>
                  <div style={{fontSize: 60, color: C.greenDark}}>{on ? '✓' : ''}</div>
                </div>
              );
            })}
          </div>
          <Big at={t(84)} top={840} size={110} color="#fff">200 POR DIA</Big>
          <Big at={t(88)} top={980} size={150} color={C.green}>R$ 132 POR DIA</Big>
          {f >= t(92) && Array.from({length: 14}, (_, i) => {
            const y = 1700 - ((f - t(92)) * (10 + (i % 4) * 3) + i * 70) % 1300;
            return <div key={i} style={{position: 'absolute', left: (i * 151) % 980, top: y, fontSize: 56, fontWeight: 700, color: C.green, ...strokeText(8)}}>+132</div>;
          })}
          <At x={290} y={1330}><Rafa width={500} expr="happy" blink={B(8)} look={[0, -0.8]} /></At>
        </Punch>
      </Scene>

      {/* 7 — Dia 16: R$ 1.036 · faltam 764 · 15 dias · meta cai pra R$ 51 */}
      <Scene from={F('S7')} to={F('S7b')} zoom={0.04} pan={[0, -20]}>
        <Planks color="#8E5E36" seam="#6E4526" vertical={false} />
        <AbsoluteFill style={{transform: `translateY(${(1 - pop(f, F('S7'), 13)) * 900}px)`}}>
          <NotebookPage rot={-1}>
            <Write at={t(102)} dur={12}><div style={{fontSize: 80}}>Dia 16</div></Write>
            <Write at={t(104)} dur={18}><div style={{fontSize: 140, color: C.greenDark, whiteSpace: 'nowrap', textDecoration: 'underline'}}>R$ 1.036</div></Write>
            <Write at={t(107)} dur={16}><div style={{fontSize: 92, whiteSpace: 'nowrap'}}>faltam <span style={{color: '#C0392B'}}>764</span></div></Write>
            <Write at={t(109)} dur={16}><div style={{fontSize: 92, whiteSpace: 'nowrap'}}>em <span style={{color: '#2A3A8C'}}>15 dias</span></div></Write>
            <Write at={t(113)} dur={16}><div style={{fontSize: 92, whiteSpace: 'nowrap', color: C.greenDark}}>= R$ 51 por dia ✓</div></Write>
          </NotebookPage>
        </AbsoluteFill>
        <Sparkles at={t(113) + 8} x={540} y={1300} n={14} />
      </Scene>

      {/* 7b — a mãe dormiu tranquila */}
      <Scene from={F('S7b')} to={F('S8')} zoom={0.06} pan={[0, -20]}>
        <KitchenNight table={false} dim={0.3} />
        <div style={{position: 'absolute', left: 100, top: 1180, width: 880, height: 240, background: '#8E5E36', border: `8px solid ${C.ink}`, borderRadius: 20}} />
        <div style={{position: 'absolute', left: 120, top: 1060, width: 840, height: 150, background: '#F4F6FA', border: `8px solid ${C.ink}`, borderRadius: 30}} />
        <div style={{position: 'absolute', left: 140, top: 990, width: 240, height: 120, background: '#FFFFFF', border: `7px solid ${C.ink}`, borderRadius: 50}} />
        <div style={{position: 'absolute', left: 170, top: 625, transform: 'rotate(-90deg)', transformOrigin: 'center center'}}><Mae width={330} expr="happy" blink look={[0, 0]} /></div>
        <div style={{position: 'absolute', left: 330, top: 930, width: 650, height: 270, background: '#5B6FA8', border: `8px solid ${C.ink}`, borderRadius: 50, transform: `translateY(${Math.sin(f / 14) * 4}px)`}} />
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 260 + i * 60, top: 860 - i * 70 - ((f / 2) % 40), fontSize: 60 + i * 14, fontWeight: 700, color: '#fff', ...strokeText(8), opacity: 0.85}}>Z</div>)}
      </Scene>

      {/* 8 — meia-noite: o telefone · Dona Graça chorando · "o freezer queimou" */}
      <Scene from={F('S8')} to={F('S9')} zoom={0.08} pan={[0, -30]}>
        <Punch at={[t(125), t(133)]}>
          <KitchenNight table={false} dim={0.55} />
          <ClockPill text="00:00" x={340} y={470} at={t(125)} size={90} red />
          <At x={330 + shake(f, t(121), 200, 3)} y={760}>
            <div style={{width: 400, height: 640, background: '#2B2A33', border: `9px solid ${C.ink}`, borderRadius: 56, padding: 24, boxSizing: 'border-box', transform: `rotate(${Math.sin(f * 2.3) * (f < t(131) ? 3 : 0)}deg)`}}>
              <div style={{width: '100%', height: '100%', background: f < t(131) ? '#7CE0B8' : '#F2C6C6', borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: C.ink, textAlign: 'center'}}>
                <div style={{fontSize: 40, opacity: 0.7}}>{f < t(131) ? 'CHAMANDO...' : 'EM LIGAÇÃO'}</div>
                <div style={{fontSize: 66, lineHeight: 1.05, marginTop: 10}}>DONA<br />GRAÇA</div>
              </div>
            </div>
          </At>
          {f < t(131) && f >= t(121) && <div style={{position: 'absolute', left: 760, top: 900, fontSize: 90, color: C.red, fontWeight: 700, ...strokeText(10), opacity: Math.floor(f / 4) % 2}}>)))</div>}
          {f >= t(130) && f < t(131) + 4 && [0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 380 + i * 160, top: 1420 + ((f * 3 + i * 20) % 60), width: 22, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#7EC8F0', border: `4px solid ${C.ink}`}} />)}
          {f >= t(131) && <Balloon text={<>RAFA... O FREEZER<br /><span style={{color: C.redPill, fontSize: 84}}>QUEIMOU.</span></>} at={t(131)} x={180} y={560} w={720} tail="down" size={64} />}
          <At x={40} y={1330}><Rafa width={340} expr={f >= t(131) ? 'surprised' : 'worried'} blink={false} look={[0.8, -0.6]} /></At>
        </Punch>
      </Scene>

      {/* 9 — 200 derretendo · amanhã: 0 */}
      <Scene from={F('S9')} to={F('POLL')} zoom={0.08} pan={[0, -30]}>
        <Punch at={[t(135), t(140)]}>
          <KitchenNight dim={0.35} />
          <At x={560} y={560}><Freezer cap={20} filled={20} w={440} /></At>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 620 + i * 80, top: 520 - ((f * 2.4 + i * 40) % 260), width: 90, height: 90, borderRadius: 45, background: 'rgba(80,80,90,0.55)', border: `5px solid ${C.ink}`}} />)}
          <div style={{position: 'absolute', left: 30, top: 820, width: 520}}><GeladinhoRow n={35} w={34} melting /></div>
          <Big at={t(135)} top={1300} size={110} color={C.red}>200 DERRETENDO</Big>
          <Big at={t(140)} top={1440} size={130} color="#fff">AMANHÃ: <span style={{color: C.red}}>0</span></Big>
        </Punch>
        <Flash at={t(135)} max={0.3} color="#FF5A5F" />
      </Scene>

      {/* 10 — voto */}
      {f >= F('POLL') && (
        <>
          <Scene from={F('POLL')} to={END} zoom={0.06} pan={[0, -20]}>
            <KitchenNight dim={0.35} />
            <At x={560} y={560}><Freezer cap={20} filled={20} w={440} /></At>
            <At x={60} y={1000}><Rafa width={440} expr="worried" blink={B(9)} look={[0.6, -0.4]} /></At>
          </Scene>
          <Poll parte={11} a="R$ 600 NUM FREEZER NOVO" b="VOLTA PRO GELO COM SAL" at={t(143)} aAt={t(147)} bAt={t(161)} voteAt={t(172)} />
        </>
      )}

      {/* overlays globais */}
      {f >= F('S3') && f < F('POLL') && <Hud s={hud} enterAt={F('S3')} />}
      {f >= t(113) && f < t(113) + 26 && <Sparkles at={t(113)} x={540} y={365} n={12} spread={220} />}
      <Captions />
      <TitleCard parte={10} big="R$ 1.036" bigColor={C.green} l2="QUASE LÁ..." l3="ATÉ MEIA-NOITE" l3Color={C.red} out={sec(4.8)} bigSize={250} />
    </AbsoluteFill>
  );
};
