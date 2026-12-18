import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {F2, MARKER, P2, Grain} from '../components/estilo2';
import {useR6, Expr as RExpr, Pose} from '../blocky/r6';
import {Luz, CamRig, B} from '../blocky/cidade';
import {P, CH, CharDef, V3} from '../cinco/Cinco';
import {C as TC} from '../tochegando/TC';
import {C as COM} from '../comida/COM';
import {C as ALI} from '../vouali/ALI';
import {Rafa, Mae, Kaua, Biel, Duda, SenhoraGeladinho, Cleiton, Vizinha} from '../components/Person';

// ================= NESSA CIDADE (R6 3D) =================
type R6Card = {nome: string; sub: string; ch: CharDef; expr: RExpr; pose?: Pose; bg: string};
export const ELENCO_R6: R6Card[] = [
  {nome: 'EU', sub: 'o narrador que sempre se ferra', ch: CH.eu, expr: 'confiante', bg: '#3E5A8C'},
  {nome: 'MÃE', sub: 'a lei dessa cidade', ch: CH.mae, expr: 'desconfiado', bg: '#2BA59A'},
  {nome: 'JEFFERSON', sub: 'o filho da vizinha que pode tudo', ch: COM.jefC, expr: 'sorrisao', pose: {armR: [-2.6, 0, -0.3]}, bg: '#3DBF6B'},
  {nome: 'IRMÃO', sub: 'o caçula protegido', ch: COM.irmao, expr: 'feliz', bg: '#E5484D'},
  {nome: 'PAI', sub: '"vou ali e já volto"', ch: ALI.pai, expr: 'feliz', pose: {armR: [-2.4, 0, -0.4]}, bg: '#6B7480'},
  {nome: 'TIO', sub: 'o do churrasco', ch: TC.tio, expr: 'sorrisao', bg: '#2B9FE6'},
  {nome: 'DONA NEIDE', sub: 'a do grupo da família', ch: TC.neide, expr: 'feliz', bg: '#E86F9E'},
  {nome: 'VÓ', sub: 'a que sempre acha que tá magro', ch: TC.vo, expr: 'feliz', bg: '#8E6CC9'},
  {nome: 'VIZINHO', sub: 'o da rua', ch: CH.viz, expr: 'confiante', bg: '#FF8A3D'},
  {nome: 'CHEFE', sub: 'o do trampo', ch: CH.chefe, expr: 'bravo', bg: '#26324A'},
];

const look = (pos: V3, look: V3, fov: number) => <CamRig pos={pos} look={look} fov={fov} />;

const Palco: React.FC<{c: string}> = ({c}) => (
  <>
    <B p={[0, -0.25, 0]} s={[60, 0.5, 60]} c={c} rough={0.9} />
    <B p={[0, 10, -8]} s={[60, 20.5, 0.5]} c={c} rough={0.95} />
  </>
);

const nameCard = (nome: string, sub: string, cor: string) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{fontFamily: F2, fontSize: nome.length > 10 ? 84 : 130, whiteSpace: "nowrap", lineHeight: 1, color: "#fff", WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${cor}`, transform: 'rotate(-2deg)'}}>{nome}</div>
    <div style={{marginTop: 18, background: P2.ink, color: '#fff', fontFamily: MARKER, fontSize: 46, padding: '6px 26px', borderRadius: 14, transform: 'rotate(1deg)'}}>{sub}</div>
  </div>
);

/** card individual 4:5 (1080x1350) */
export const CardR6: React.FC<{i: number}> = ({i}) => {
  const base = useR6();
  const c = ELENCO_R6[i];
  return (
    <AbsoluteFill style={{background: c.bg}}>
      {base && (
        <ThreeCanvas width={1080} height={1350} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz sun={[6, 14, 12]} />
          <Palco c={c.bg} />
          <P base={base} ch={c.ch} p={[0, 0, 0]} r={-0.28} expr={c.expr} pose={c.pose} />
          {look([0, 1.7, 8.8], [0, 1.2, 0], 32)}
        </ThreeCanvas>
      )}
      {nameCard(c.nome, c.sub, c.bg)}
      <div style={{position: 'absolute', top: 50, left: 0, right: 0, textAlign: 'center', fontFamily: MARKER, fontSize: 54, color: '#fff', WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill'}}>NESSA CIDADE</div>
      <Grain />
    </AbsoluteFill>
  );
};

/** banner 16:9 com o elenco todo */
export const BannerR6: React.FC = () => {
  const base = useR6();
  const n = ELENCO_R6.length;
  const front = ELENCO_R6.slice(0, 5), back = ELENCO_R6.slice(5);
  const sp = 2.25;
  return (
    <AbsoluteFill style={{background: '#FFD23F'}}>
      {base && (
        <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
          <Luz sun={[6, 14, 12]} />
          <Palco c="#FFC52E" />
          <B p={[0, 0.65, -2.6]} s={[13, 1.3, 2]} c="#E5484D" round={0.05} />
          {back.map((c, k) => (
            <P key={c.nome} base={base} ch={c.ch} p={[(k - 2) * sp + 0.6, 1.3, -2.6]} r={(k - 2) * -0.08} expr={c.expr} />
          ))}
          {front.map((c, k) => (
            <P key={c.nome} base={base} ch={c.ch} p={[(k - 2) * sp - 0.5, 0, 0]} r={(k - 2) * -0.08} expr={c.expr} />
          ))}
          {look([0, 4.3, 15.5], [0, 2.75, -1], 30)}
        </ThreeCanvas>
      )}
      <div style={{position: 'absolute', top: 36, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: F2, fontSize: 120, lineHeight: 1, color: '#fff', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 #E5484D`}}>NESSA CIDADE</div>
      </div>
      <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, textAlign: 'center', fontFamily: MARKER, fontSize: 46, color: P2.ink}}>{n} personagens · animação 3D por código</div>
      <Grain />
    </AbsoluteFill>
  );
};

// ================= SÉRIE RAFA (2D) =================
type R2 = {nome: string; sub: string; el: (w: number) => React.ReactNode; bg: string};
export const ELENCO_RAFA: R2[] = [
  {nome: 'RAFA', sub: '16 anos, juntando R$ 1.800', el: (w) => <Rafa width={w} expr="determined" />, bg: '#E5484D'},
  {nome: 'MÃE', sub: 'a mãe do Rafa', el: (w) => <Mae width={w} expr="worried" />, bg: '#8E6CC9'},
  {nome: 'KAUÃ', sub: 'o parceiro', el: (w) => <Kaua width={w} expr="happy" />, bg: '#3FA86A'},
  {nome: 'BIEL', sub: 'o amigo de boné', el: (w) => <Biel width={w} expr="happy" />, bg: '#E5A23D'},
  {nome: 'DUDA', sub: 'a amiga', el: (w) => <Duda width={w} expr="happy" />, bg: '#E86A9A'},
  {nome: 'SENHORA DO GELADINHO', sub: 'a concorrência', el: (w) => <SenhoraGeladinho width={w} expr="serious" />, bg: '#2BA59A'},
  {nome: 'CLEITON', sub: 'o dono do Jetão', el: (w) => <Cleiton width={w} expr="serious" />, bg: '#26324A'},
  {nome: 'VIZINHA', sub: 'a de bobes', el: (w) => <Vizinha width={w} expr="surprised" />, bg: '#B784D9'},
];

export const CardRafa: React.FC<{i: number}> = ({i}) => {
  const c = ELENCO_RAFA[i];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #FFFFFF33 0%, transparent 60%), ${c.bg}`}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 120}}>{c.el(440)}</AbsoluteFill>
      {nameCard(c.nome, c.sub, c.bg)}
      <div style={{position: 'absolute', top: 50, left: 0, right: 0, textAlign: 'center', fontFamily: MARKER, fontSize: 54, color: '#fff', WebkitTextStroke: `8px ${P2.ink}`, paintOrder: 'stroke fill'}}>SÉRIE RAFA</div>
    </AbsoluteFill>
  );
};

export const BannerRafa: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 60%, #F5E6C8 60%, #E8D4A8 100%)'}}>
    <div style={{position: 'absolute', top: 36, left: 0, right: 0, textAlign: 'center', fontFamily: F2, fontSize: 120, lineHeight: 1, color: '#fff', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: '8px 10px 0 #E5484D'}}>SÉRIE RAFA</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 0}}>
      {ELENCO_RAFA.map((c, k) => <div key={c.nome} style={{margin: '0 -14px'}}>{c.el(k === 0 ? 300 : 250)}</div>)}
    </div>
    <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, textAlign: 'center', fontFamily: MARKER, fontSize: 46, color: P2.ink}}>{ELENCO_RAFA.length} personagens · animação 2D por código</div>
  </AbsoluteFill>
);
