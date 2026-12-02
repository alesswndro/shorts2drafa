import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import align from './align.json';
import {C, FONT, HAND, FPS, strokeText} from '../theme';
import {bob, blinking, pop, ramp, sec} from '../components/anim';
import {Rafa, Mae, Kaua, Biel, Duda, Person, SenhoraGeladinho} from '../components/Person';
import {Hud, Balloon, TitleCard, Poll, Sunburst} from '../components/ui';
import {KitchenNight, EvictionDoor, NotebookPage, Planks, StreetMorning} from '../components/sets';
import {SchoolGate} from '../components/sets2';
import {Freezer} from '../components/sets3';
import {BikeFrame} from '../components/BikeRide';
import {Scene, Par, At, Write, makeCaptions, Chunk, Word, Punch, Flash, Sparkles, CoinRain, countUp} from '../components/scene';

const W = align.words as Word[];
const t = (i: number) => sec(W[i].start);
export const EP11_DURATION = Math.round((align.duration + 3) * FPS);

const Y = C.yellow, R = C.red, G = C.green;
const CHUNKS: Chunk[] = [
  [0, 1, undefined, {0: Y, 1: Y}], [2, 4], [5, 7], [8, 10, undefined, {1: Y}], [11, 13], [14, 15, undefined, {1: G}],
  [16, 17], [18, 19, undefined, {1: Y}], [20, 22, undefined, {1: Y}], [23, 24, undefined, {0: R, 1: R}], [25, 26], [27, 29, undefined, {1: Y}],
  [30, 31], [32, 33], [34, 36, undefined, {1: Y}], [37, 38, undefined, {0: R, 1: R}], [39, 40], [41, 42, undefined, {0: Y, 1: Y}], [43, 45], [46, 48, undefined, {2: R}],
  [49, 51], [52, 54, undefined, {1: Y, 2: Y}], [55, 57, undefined, {2: Y}], [58, 60, undefined, {1: G, 2: G}],
  [61, 63], [64, 67, undefined, {3: Y}], [68, 70], [71, 72], [73, 74],
  [89, 90], [95, 97], [98, 99], [100, 102, undefined, {1: Y, 2: Y}], [103, 106],
  [116, 118], [119, 120], [126, 128], [129, 131, undefined, {1: Y}], [132, 134], [135, 137],
  [148, 149], [150, 152, undefined, {1: Y}], [153, 154, undefined, {1: Y}],
  [170, 172], [173, 175], [176, 177], [178, 179], [180, 182, undefined, {1: Y}],
];

const T = {S1: 0, VOTE: 6.2, S3: 12.0, S4: 19.5, S5: 33.1, S6: 43.3, S7: 47.0, S8: 57.2, S9: 68.4, POLL: 75.1, FIM: 86.3};
const capY = (s: number) =>
  s < T.S4 ? 1720 : s < T.S5 ? 1740 : s < T.S6 ? 1720 : s < T.S7 ? 1720 : s < T.S8 ? 1720 : s < T.S9 ? 1740 : 1720;
const Captions = makeCaptions(W, CHUNKS, capY);

const Big: React.FC<{at: number; top: number; size: number; color: string; children: React.ReactNode; stroke?: number}> = ({at, top, size, color, children, stroke = 18}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontWeight: 700, fontSize: size, lineHeight: 1, color, ...strokeText(stroke), transform: `scale(${pop(f, at, 9)})`}}>{children}</div>;
};
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** cena da ponte alagada (EP02): Rafa com água no joelho e a bike no ombro */
const BridgeClip: React.FC<{w?: number}> = ({w = 760}) => {
  const f = useCurrentFrame();
  const k = w / 760;
  return (
    <div style={{position: 'relative', width: w, height: 760 * k, overflow: 'hidden', background: 'linear-gradient(#F3B27A, #F9D9A8)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380 * k, height: 60 * k, background: '#8E5E36'}} />
      <div style={{position: 'absolute', left: 150 * k + Math.sin(f / 9) * 6, top: 120 * k}}>
        <div style={{position: 'absolute', left: -40 * k, top: -60 * k, transform: 'rotate(-12deg)'}}>
          <svg viewBox="40 140 530 380" width={330 * k} height={236 * k} style={{overflow: 'visible'}}><BikeFrame /></svg>
        </div>
        <Rafa width={300 * k} expr="determined" look={[0.8, 0]} armUp="both" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 470 * k, bottom: 0, background: 'rgba(60,120,190,0.85)'}} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: ((i * 220 + f * 3) % (w + 200)) - 100, top: (490 + i * 50) * k, width: 140 * k, height: 10 * k, borderRadius: 5, background: 'rgba(255,255,255,0.6)'}} />)}
    </div>
  );
};

/** post de rede social com o vídeo da ponte */
const Post: React.FC<{views: number; caption?: boolean; capAt: number}> = ({views, caption, capAt}) => {
  const f = useCurrentFrame();
  return (
    <div style={{width: 820, background: '#fff', border: `9px solid ${C.ink}`, borderRadius: 40, overflow: 'hidden', fontWeight: 700}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '18px 26px'}}>
        <div style={{width: 64, height: 64, borderRadius: 32, background: '#F5D76E', border: `5px solid ${C.ink}`}} />
        <div style={{fontSize: 38, color: C.ink}}>@filha.do.raimundo</div>
      </div>
      <BridgeClip w={820} />
      <div style={{padding: '16px 26px', fontSize: 44, color: C.ink, display: 'flex', gap: 30, alignItems: 'center'}}>
        <span style={{color: C.redPill}}>♥</span><span>▶ {fmt(views)}</span>
      </div>
      {caption && f >= capAt && <div style={{padding: '0 26px 22px', fontSize: 36, color: '#3B3A44', lineHeight: 1.2, fontFamily: FONT, fontWeight: 500, clipPath: `inset(0 ${100 - ramp(f, capAt, capAt + 40) * 100}% 0 0)`}}>Esse menino salvou meu pai. Hoje ele vende geladinho pra salvar a casa dele. 🥺</div>}
    </div>
  );
};

export const Ep11: React.FC = () => {
  const f = useCurrentFrame();
  const B = (seed: number) => blinking(f, seed);
  const F = (k: keyof typeof T) => sec(T[k]);
  const END = EP11_DURATION;

  // HUD: dia 17 → 21 · R$ 436 → 2.536 (4 dias) → 736 (paga R$ 1.800) · despejo 14 → 10 (pago)
  const d0 = t(121), d1 = t(125) + 12;
  const day = f < d0 ? 17 : Math.min(21, 17 + Math.floor(ramp(f, d0, sec(47.4), 0, 4.99)));
  const pay = t(140) + 8;
  const guardado = f < pay ? countUp(f, d0, d1, 436, 2536) : countUp(f, pay, pay + 24, 2536, 736);
  const hud = {dia: day, guardado, despejo: 31 - day, meta: 98, metaAlert: true, hideMeta: f >= d0, despejoAlert: f >= t(37) && f < t(43)};

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: FONT}}>
      <Audio src={staticFile('ep11/mix.wav')} />

      {/* 1 — o post viral: 3 milhões viram o menino da ponte */}
      <Scene from={F('S1')} to={F('VOTE')} zoom={0.06} pan={[0, -30]}>
        <Sunburst color="#2E7D87" ray="#3A8F99" spin={0.25} />
        <At x={130} y={820}><Post views={countUp(f, 0, sec(5.5), 12, 3000000)} capAt={99999} /></At>
      </Scene>

      {/* 2 — "A maioria escolheu A: tirou R$ 600 e comprou um freezer novo" */}
      <Scene from={F('VOTE')} to={F('S3')} zoom={0.05} pan={[0, -24]}>
        <Sunburst color="#4B3A8C" ray="#56459A" spin={0.2} />
        <Punch at={[t(19), t(23)]}>
          <div style={{position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, t(16), 12)})`}}>
            <div style={{background: C.redPill, color: '#fff', border: `7px solid ${C.ink}`, borderRadius: 50, padding: '6px 44px', fontSize: 76, fontWeight: 700}}>A MAIORIA ESCOLHEU</div>
          </div>
          {f >= t(19) && (
            <div style={{position: 'absolute', top: 600, left: 100, transform: `scale(${pop(f, t(19), 10)})`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 30, background: C.cream, border: `8px solid ${C.ink}`, borderRadius: 34, padding: '26px 40px', width: 880, boxSizing: 'border-box', fontWeight: 700}}>
                <div style={{width: 120, height: 120, flex: 'none', borderRadius: 60, background: C.orange, border: `7px solid ${C.ink}`, color: '#fff', fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', ...strokeText(10)}}>A</div>
                <div style={{fontSize: 66, lineHeight: 1.05, color: C.ink, textAlign: 'center', flex: 1}}>R$&nbsp;600 NUM<br />FREEZER NOVO</div>
              </div>
              <div style={{position: 'absolute', right: -30, top: -50, width: 130, height: 130, borderRadius: 65, background: '#2DA44E', border: `8px solid ${C.ink}`, color: '#fff', fontSize: 90, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t(19) + 6, 8)})`}}>✓</div>
            </div>
          )}
          {f >= t(26) && <At x={300} y={1000} s={pop(f, t(26), 10)}><Freezer cap={20} filled={20} w={460} /></At>}
          {f >= t(23) && <div style={{position: 'absolute', left: 620, top: 920, transform: `scale(${pop(f, t(23), 9)}) rotate(6deg)`, background: C.redPill, border: `7px solid ${C.ink}`, borderRadius: 18, padding: '6px 26px', fontSize: 76, fontWeight: 700, color: '#fff', ...strokeText(6)}}>−R$ 600</div>}
        </Punch>
      </Scene>

      {/* 3 — recap: despejo */}
      <Scene from={F('S3')} to={F('S4')} zoom={0.05} pan={[-30, 0]}>
        <Par depth={0.6}><EvictionDoor stampAt={t(41)} /></Par>
        <At x={640} y={1180}><Rafa width={460} expr="determined" blink={B(1)} look={[-0.6, -0.4]} /></At>
      </Scene>

      {/* 4 — a filha do Seu Raimundo filmou a ponte e postou */}
      <Scene from={F('S4')} to={F('S5')} zoom={0.05} pan={[0, -24]}>
        {f < t(61) ? (
          <>
            <Par depth={0.5}><SchoolGate /></Par>
            <AbsoluteFill style={{background: 'rgba(40,90,150,0.25)'}} />
            <At x={300 + Math.sin(f / 10) * 8} y={900 + bob(f, 2, 7, 22)}><Person width={480} skin="#7E4A2A" hair="puffs" shirt="#F5D76E" expr="happy" blink={B(2)} look={[0.2 + 0.4 * Math.sin(f / 15), 0]} holdPhone /></At>
            <div style={{position: 'absolute', left: 120, top: 640, background: C.cream, border: `6px solid ${C.ink}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 700, transform: `scale(${pop(f, t(55), 10)})`}}>GORJETA: <span style={{color: C.greenDark}}>R$&nbsp;5</span> (PARTE 2)</div>
          </>
        ) : (
          <>
            <Sunburst color="#2E7D87" ray="#3A8F99" spin={0.2} />
            <At x={130} y={500}><Post views={countUp(f, t(73), F('S5'), 0, 4200)} caption capAt={t(75)} /></At>
          </>
        )}
      </Scene>

      {/* 5 — 3 milhões de views · fila que dobrava a esquina · "geladinho do menino da ponte" */}
      <Scene from={F('S5')} to={F('S6')} zoom={0.06} pan={[40, -20]}>
        {f < t(95) ? (
          <Punch at={[t(91)]}>
            <Sunburst color="#B3343C" ray="#C2434B" spin={0.35} />
            <Big at={t(91)} top={640} size={200} color="#fff">{fmt(countUp(f, t(91), t(94) + 10, 4200, 3000000))}</Big>
            <Big at={t(94)} top={880} size={90} color={C.yellow}>VISUALIZAÇÕES</Big>
            {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: (i * 97) % 980, top: 1800 - ((f - t(91)) * (9 + (i % 3) * 3) + i * 120) % 1300, fontSize: 70, color: i % 2 ? '#FF5A5F' : '#fff', ...strokeText(6)}}>{i % 3 ? '♥' : '💬'}</div>)}
          </Punch>
        ) : (
          <>
            <Par depth={0.5}><StreetMorning /></Par>
            <At x={20} y={900}><SenhoraGeladinho width={380} expr="surprised" blink={B(3)} look={[0.8, 0]} /></At>
            {Array.from({length: 9}, (_, i) => {
              const P: any = [Kaua, Duda, Biel, null][i % 4];
              const x = 380 + i * 90, y = 1060 - (i % 2) * 20 - i * 8;
              return <At key={i} x={x} y={y + Math.abs(Math.sin((f + i * 5) / 6)) * -6}>{P ? <P width={170 - i * 6} expr="happy" blink={B(10 + i)} look={[-0.8, 0]} /> : <Person width={170 - i * 6} skin={['#9A5C36', '#6E3F22', '#C98A5E'][i % 3]} hair={i % 2 ? 'short' : 'puffs'} shirt={['#5BB0D9', '#F0A04B', '#8BC48A'][i % 3]} expr="happy" blink={B(10 + i)} look={[-0.8, 0]} />}</At>;
            })}
            {f >= t(107) && <div style={{position: 'absolute', left: 90, top: 560, transform: `scale(${pop(f, t(107), 10)}) rotate(-3deg)`, background: C.yellow, border: `8px solid ${C.ink}`, borderRadius: 20, padding: '10px 30px', fontSize: 64, fontWeight: 700, color: C.ink, textAlign: 'center', lineHeight: 1.05}}>GELADINHO DO<br />MENINO DA PONTE</div>}
          </>
        )}
      </Scene>

      {/* 6 — o bairro inteiro emprestou freezer · 4 dias · 3 mil geladinhos */}
      <Scene from={F('S6')} to={F('S7')} zoom={0.06} pan={[0, -24]}>
        <Punch at={[t(116), t(121), t(123)]}>
          <Sunburst color="#1F8A4C" ray="#26A05A" spin={0.35} />
          <div style={{position: 'absolute', top: 470, left: 60, width: 960, display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center'}}>
            {Array.from({length: 6}, (_, i) => <div key={i} style={{transform: `scale(${pop(f, t(116) + i * 3, 10)})`}}><Freezer cap={10} filled={10} w={280} /></div>)}
          </div>
          <Big at={t(123)} top={1400} size={140} color="#fff">{fmt(countUp(f, t(123), t(125) + 12, 0, 3000))} GELADINHOS</Big>
          <CoinRain from={t(121)} to={t(125) + 10} n={14} />
        </Punch>
      </Scene>

      {/* 7 — dia 21: R$ 1.800 na mão, 10 dias antes do prazo → PAGO */}
      <Scene from={F('S7')} to={F('S8')} zoom={0.06} pan={[-30, -10]}>
        <Par depth={0.6}><EvictionDoor stampAt={-999} /></Par>
        <At x={600} y={1100}><Rafa width={460} expr="determined" blink={B(4)} look={[-0.7, -0.3]} /></At>
        {f >= t(138) && <div style={{position: 'absolute', left: 560, top: 1240, transform: `scale(${pop(f, t(138), 10)}) rotate(-8deg)`, background: '#8BC48A', border: `7px solid ${C.ink}`, borderRadius: 12, padding: '14px 30px', fontSize: 64, fontWeight: 700, color: C.ink}}>R$&nbsp;1.800</div>}
        {f >= t(143) && <div style={{position: 'absolute', left: 250, top: 900, transform: `scale(${Math.max(1, 2.2 - (f - t(143)) * 0.25)}) rotate(-12deg)`, border: `14px solid ${C.greenDark}`, borderRadius: 24, padding: '4px 40px', fontSize: 190, fontWeight: 700, color: C.greenDark, background: 'rgba(255,255,255,0.75)'}}>PAGO</div>}
        <Sparkles at={t(143) + 4} x={540} y={1040} n={20} />
        <Big at={t(144)} top={1500} size={84} color={C.yellow}>10 DIAS ANTES DO PRAZO</Big>
        <Flash at={t(143)} max={0.5} />
      </Scene>

      {/* 8 — o caderno: R$ 12 → R$ 2.536 · "Tu salvou a nossa casa, meu filho." */}
      <Scene from={F('S8')} to={F('S9')} zoom={0.06} pan={[0, -24]}>
        {f < t(163) ? (
          <>
            <Planks color="#8E5E36" seam="#6E4526" vertical={false} />
            <AbsoluteFill style={{transform: `translateY(${(1 - pop(f, F('S8'), 13)) * 900}px)`}}>
              <NotebookPage rot={-1}>
                {f < t(159) ? (
                  <>
                    <div style={{fontSize: 70, opacity: 0.7}}>Dia 1</div>
                    <Write at={t(157)} dur={10}><div style={{fontSize: 200, color: '#2A3A8C'}}>R$ 12</div></Write>
                  </>
                ) : (
                  <>
                    <div style={{fontSize: 70, opacity: 0.7}}>Dia 21</div>
                    <Write at={t(161)} dur={14}><div style={{fontSize: 180, color: C.greenDark, whiteSpace: 'nowrap', textDecoration: 'underline'}}>R$ 2.536</div></Write>
                  </>
                )}
              </NotebookPage>
            </AbsoluteFill>
            <Sparkles at={t(162) + 6} x={540} y={900} n={18} />
          </>
        ) : (
          <>
            <KitchenNight />
            <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, rgba(255,226,150,0.45), transparent 55%)'}} />
            <At x={120} y={820}><Mae width={480} expr="happy" blink={B(5)} look={[0.7, 0]} /></At>
            <At x={480} y={870}><Rafa width={460} expr="happy" blink={B(6)} look={[-0.7, 0]} /></At>
            <Balloon text={<>TU SALVOU A NOSSA CASA,<br /><span style={{color: C.redPill}}>MEU FILHO.</span></>} at={t(163)} x={80} y={450} w={860} tail="left" size={60} />
            {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 300 + i * 220, top: 820 - ((f + i * 20) % 80), fontSize: 80, color: '#E86A9A', ...strokeText(8), opacity: 0.9}}>♥</div>)}
          </>
        )}
      </Scene>

      {/* 9 — o telefone de novo: supermercado quer comprar a marca por R$ 30 mil */}
      <Scene from={F('S9')} to={F('POLL')} zoom={0.07} pan={[0, -24]}>
        <Punch at={[t(176), t(185)]}>
          <Sunburst color="#1F8A4C" ray="#26A05A" spin={0.3} />
          <At x={360} y={500 + Math.sin(f * 2.3) * (f < t(176) ? 4 : 0)}>
            <div style={{width: 360, height: 560, background: '#2B2A33', border: `9px solid ${C.ink}`, borderRadius: 50, padding: 22, boxSizing: 'border-box'}}>
              <div style={{width: '100%', height: '100%', background: '#7CE0B8', borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: C.ink, textAlign: 'center'}}>
                <div style={{fontSize: 36, opacity: 0.7}}>CHAMANDO...</div>
                <div style={{fontSize: 56, lineHeight: 1.05, marginTop: 10}}>SUPER<br />MERCADO</div>
              </div>
            </div>
          </At>
          <Big at={t(184)} top={1120} size={230} color={C.green} stroke={24}>R$ {countUp(f, t(184), t(186) + 10, 0, 30)} MIL</Big>
          <CoinRain from={t(185)} to={t(186) + 20} n={16} />
          <At x={40} y={1300}><Rafa width={420} expr="surprised" blink={false} look={[0.8, -0.6]} /></At>
        </Punch>
      </Scene>

      {/* 10 — voto final: "E se fosse você?" */}
      {f >= F('POLL') && f < F('FIM') && (
        <>
          <Scene from={F('POLL')} to={F('FIM')} zoom={0.06} pan={[0, -20]}>
            <Sunburst color="#1F8A4C" ray="#26A05A" spin={0.2} />
            <At x={290} y={1250}><Rafa width={500} expr="determined" blink={B(7)} look={[0, -0.5]} /></At>
          </Scene>
          <Poll parte={11} title="E SE FOSSE VOCÊ?" question="O QUE VOCÊ FARIA?" a="VENDIA A MARCA POR R$ 30 MIL" b="ABRIA A PRÓPRIA FÁBRICA" at={t(187)} aAt={t(191)} bAt={t(201)} voteAt={t(211)} />
        </>
      )}

      {/* 11 — FIM: todo mundo junto */}
      <Scene from={F('FIM')} to={END} zoom={0.05} pan={[0, -20]}>
        <Par depth={0.5}><StreetMorning /></Par>
        <AbsoluteFill style={{background: 'rgba(255,180,90,0.18)'}} />
        {[[SenhoraGeladinho, 620, 880, 380], [Mae, 40, 860, 400], [Kaua, 300, 1120, 220], [Duda, 520, 1130, 220], [Biel, 740, 1120, 220]].map(([P, x, y, w]: any, i) => (
          <At key={i} x={x} y={y + Math.abs(Math.sin((f + i * 9) / 7)) * -8}><P width={w} expr="happy" blink={B(20 + i)} look={[0, 0.2]} /></At>
        ))}
        <At x={300} y={1000 + Math.abs(Math.sin(f / 6)) * -14}><Rafa width={460} expr="happy" blink={B(30)} look={[0, 0]} armUp="both" /></At>
        <Big at={F('FIM') + 4} top={440} size={240} color={C.yellow} stroke={24}>FIM</Big>
        <Big at={t(222)} top={700} size={54} color="#fff">OBRIGADO POR DECIDIR COM A GENTE</Big>
        <Sparkles at={F('FIM') + 6} x={540} y={560} n={20} />
        <CoinRain from={F('FIM')} to={END} n={10} />
      </Scene>

      {/* overlays globais */}
      {f >= F('S3') && f < F('S8') && <Hud s={hud} enterAt={F('S3')} />}
      <Captions />
      <TitleCard parte={11} big="3 MILHÕES" bigColor={C.yellow} l2="DE PESSOAS VIRAM" l3="O MENINO DA PONTE" l3Color={C.yellow} out={sec(5.9)} bigSize={230} l2Size={118} l3Size={112} />
    </AbsoluteFill>
  );
};
