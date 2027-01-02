// Capas do longo do Gol com foto de carro de verdade, recortada à mão (coordenadas em pixels da foto original).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {SF, useSF} from '../rx7/Cover';
import {pintaOficina} from './Capa';

const LAR = '#FF5A36';
type Foto = {src: string; w: number; h: number; s: number; x: number; y: number; corpo: string; vidros?: string[]; pretos?: string[]; cor?: string; filtro: string; sombra: string; pneus: [number, number, number][]};
const FOTOS: Record<'vermelho' | 'primeiro', Foto> = {
  vermelho: {
    src: 'longogol/fotos/gol-gti-ok.jpg', w: 1440, h: 960, s: 1.17, x: 285, y: 18, filtro: 'saturate(1.3) contrast(1.16) brightness(1.1)',
    corpo: '201,560 260,536 360,506 460,481 528,467 560,440 600,400 640,366 668,343 720,329 800,325 870,317 920,311 1000,305 1060,303 1140,304 1196,308 1240,329 1274,347 1310,347 1340,353 1346,376 1356,386 1366,412 1372,440 1374,480 1380,500 1376,530 1324,549 1323,600 1314,642 1296,668 1270,677 1240,670 1222,650 1205,633 1190,636 1100,645 1000,672 900,702 800,732 770,742 760,754 735,792 714,830 680,866 640,879 600,873 560,850 532,822 490,832 420,836 370,830 330,815 292,790 270,752 246,722 235,745 222,738 215,702 192,670 184,632 190,615 201,606',
    sombra: '250,780 520,800 760,740 1220,620 1400,540 1400,620 1300,700 760,880 560,905 330,860', pneus: [[645, 872, 120], [1268, 672, 80]],
  },
  primeiro: {
    src: 'longogol/fotos/vw-gol-frente.jpg', w: 1424, h: 1068, s: 1.38, x: 24, y: -268, cor: '#ffc21f', filtro: 'brightness(.9) contrast(1.32)',
    corpo: '361,684 400,669 450,653 500,641 560,626 612,617 624,603 660,571 700,536 730,511 758,493 800,484 860,476 920,472 1000,471 1080,475 1150,483 1205,491 1226,500 1246,506 1300,541 1350,579 1360,596 1362,630 1366,633 1364,665 1358,672 1357,692 1367,694 1365,711 1354,722 1325,733 1317,744 1312,772 1306,804 1293,828 1274,843 1254,843 1240,826 1226,798 1205,783 1100,805 1000,828 890,855 886,880 878,915 862,945 838,963 805,968 777,954 757,925 748,895 738,880 705,885 640,891 600,890 540,878 480,860 440,848 420,838 400,814 354,776 346,762 370,751 363,735 358,710',
    vidros: ['640,598 700,548 757,500 800,500 880,505 961,520 935,575 900,640 890,651 860,648 800,630 720,612', '934,652 965,590 1000,532 1030,521 1101,511 1118,560 1134,617 1060,634', '1121,509 1205,508 1240,522 1299,568 1299,583 1220,603 1158,618 1140,560'],
    pretos: ['388,695 577,742 630,752 637,806 575,796 390,745', '363,690 388,700 390,745 372,748 360,715', '346,762 375,750 610,826 690,826 692,870 640,870 600,850 350,780', '735,885 765,820 800,780 840,768 875,785 893,820 888,860 880,920 840,966 800,970 760,935', '1212,780 1238,732 1266,697 1292,689 1306,702 1315,735 1306,806 1270,846 1240,830', '1357,690 1368,690 1366,712 1325,733 1335,705', '1360,630 1368,630 1366,668 1358,668', '1010,612 1052,606 1050,629 1020,636 1016,662 1011,662', '418,797 492,818 496,866 430,846'],
    sombra: '380,830 740,880 1230,790 1350,730 1380,780 1290,860 880,985 740,990 470,900', pneus: [[815, 962, 85], [1270, 840, 60]],
  },
};
const Carro: React.FC<{f: Foto; id: string}> = ({f, id}) => (
  <div style={{position: 'absolute', left: f.x, top: f.y, width: f.w, height: f.h, transform: `scale(${f.s})`, transformOrigin: '0 0'}}>
    <svg width={f.w} height={f.h} style={{position: 'absolute', overflow: 'visible', filter: 'blur(16px)'}}><polygon points={f.sombra} fill="#0a0503" opacity={0.85} />{f.pneus.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.2} fill="#000" />)}</svg>
    <svg width={f.w} height={f.h} style={{position: 'absolute', isolation: 'isolate'}}>
      <defs>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation={1.1} /></filter><filter id={`${id}c`}><feGaussianBlur stdDeviation={1.6} /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={f.w} height={f.h}><polygon points={f.corpo} fill="#fff" stroke="#000" strokeWidth={1.5} strokeLinejoin="round" filter={`url(#${id}b)`} /></mask>
        <mask id={`${id}t`} maskUnits="userSpaceOnUse" x={0} y={0} width={f.w} height={f.h}><polygon points={f.corpo} fill="#fff" /><g filter={`url(#${id}c)`}>{[...(f.vidros ?? []), ...(f.pretos ?? [])].map((p, i) => <polygon key={i} points={p} fill="#000" />)}</g></mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <image href={staticFile(f.src)} width={f.w} height={f.h} style={{filter: f.filtro}} />
        {f.cor && <rect width={f.w} height={f.h} fill={f.cor} mask={`url(#${id}t)`} style={{mixBlendMode: 'multiply'}} />}
        {f.vidros?.map((p, i) => <polygon key={i} points={p} fill="#5d8790" style={{mixBlendMode: 'multiply'}} />)}
      </g>
    </svg>
  </div>
);
export const CapaGolFoto: React.FC<{carro: 'vermelho' | 'primeiro'; l1: string; l2: string; selo?: string; motor?: string}> = ({carro, l1, l2, selo, motor}) => {
  useSF(); const {width: w, height: h} = useVideoConfig();
  const fundo = React.useMemo(() => (pintaOficina(w, h, h * 0.56, false, true).image as HTMLCanvasElement).toDataURL('image/jpeg', 0.95), [w, h]);
  const linha = (t: string, tam: number, cor: string) => <div style={{fontSize: tam, lineHeight: 0.96, letterSpacing: -tam * 0.035, color: cor, WebkitTextStroke: `${tam * 0.035}px ${cor}`, textShadow: '0 8px 0 rgba(0,0,0,.6), 0 10px 34px rgba(0,0,0,.8)', whiteSpace: 'nowrap'}}>{t}</div>;
  const etiqueta: React.CSSProperties = {display: 'inline-block', padding: '8px 26px 11px', borderRadius: 14, background: '#fff', color: '#0b0d12', fontSize: 62, letterSpacing: -1.5, boxShadow: '0 10px 30px rgba(0,0,0,.5)', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: '#07080B', fontFamily: SF, fontWeight: 700}}>
      <Img src={fundo} style={{position: 'absolute', width: w, height: h}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 62% 66% at 20% 22%, rgba(3,14,20,.72), rgba(3,14,20,.4) 55%, transparent)'}} />
      <Carro f={FOTOS[carro]} id={carro} />
      <div style={{position: 'absolute', left: 64, top: 52}}>
        {linha(l1, 150, '#fff')}{linha(l2, 248, LAR)}
        {selo && <div style={{...etiqueta, marginTop: 26}}>{selo}</div>}
      </div>
      {motor && <div style={{position: 'absolute', right: 50, top: 16, width: 470, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: 322, height: 322, borderRadius: '50%', border: '11px solid #fff', overflow: 'hidden', position: 'relative', boxShadow: '0 12px 40px rgba(0,0,0,.65)'}}><Img src={staticFile('longogol/topicos/motor-ar.jpg')} style={{position: 'absolute', width: 1136 * 0.78, left: -372, top: -190, filter: 'contrast(1.2) saturate(1.45) brightness(1.15)'}} /></div>
        <div style={{...etiqueta, fontSize: 52, marginTop: -58, position: 'relative'}}>{motor}</div>
      </div>}
    </AbsoluteFill>
  );
};
