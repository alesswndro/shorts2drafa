// Piloto longo 16:9: "Sobrevivi 7 dias NESSA CIDADE"
import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import align from '../../public/longo7/align.json';
import {FPS} from '../theme';
import {pop} from '../components/anim';
import {P2, F2, Big2, Grain, Caption2, NameTag2, stickerFx} from '../components/estilo2';
import {useR6} from '../blocky/r6';
import {B, Luz, Placa, Quarto, Gelo, Teia} from '../blocky/cidade';
import {Cam, ck, cc, CK, V3, CharDef, P, K, Hum, Cidade, Stamp, Flash, blinkAt, Barba, CH} from '../cinco/Cinco';
import {C as CTC, Poof, Fone, POSE_FONE, Bobes} from '../tochegando/TC';
import {C as CCAS, NuvemPessoal, Casaco, Ovo, Sol} from '../casaco/CAS';
import {QuartoX, Boletim, Miojo, Controle, NA_MAO, Vinheta} from '../achar/ACH';
import {burn, Raio, Fumaca, Chocolate, Prato, NuvemPreta} from '../juro/JR';
import {C as CLW, Lajes, CadeiraPraia, Maquininha, Tablet} from '../lajewifi/LW';
import {Bone} from '../aos18/A18';
import {Boca, Barriga, Peru, Panetone, Tigela, Bolo, Rabanada, Gorro} from '../fome/FOME';
import {Caixa, CaixaGrande, Manual, Celular, Prancheta, Copo, Refri, Oculos, Sorvete, OlhosRadar, OnibusFora, OnibusDentro, SalaNova, Cozinha, FestaNeide, Tribunal, Janta, FeijaoCabeca} from './sets';

type Wd = {w: string; start: number; end: number; spk: string; clip: string};
const W = align.words as Wd[];
const MK = align.marks as Record<string, number>;
const sec = (s: number) => Math.round(s * FPS);
const ts = (i: number) => sec(W[i].start);
const te = (i: number) => sec(W[i].end);
const mk = (id: string) => sec(MK[id]);
export const L7_AUDIO = sec(align.duration);
const END = L7_AUDIO;
export const L7_DURATION = END + 6 * FPS;

// ---------- elenco ----------
const C: Record<string, CharDef> = {
  ...CH, ...CTC, ...CLW, ...CCAS,
  fiscal: {o: {skin: '#B97A50', top: {kind: 'social', c: '#3A5A8C', tie: '#1A1A22'}, bottom: {kind: 'calca', c: '#1E2A44', shoes: '#1A1A1A'}}, h: {style: 'raspado', c: '#1A1414'}},
};
const SEAT = {legL: [-1.45, 0, 0.12] as V3, legR: [-1.45, 0, -0.12] as V3};
const HOLD = {armR: [-1.75, 0, 0.1] as V3};
const UP = {armR: [-2.7, 0, 0.15] as V3};
const SHRUG = {armL: [0, 0, 0.55] as V3, armR: [0, 0, -0.55] as V3};

// ---------- eventos ----------
const VD = [0, mk('d1a') - sec(1.3), mk('d2a') - sec(1.3), mk('d3a') - sec(1.3), mk('mae4') - sec(1.3), mk('d5a') - sec(1.3), mk('d6a') - sec(1.3), mk('fis2') - sec(1.5)];
const REW = te(44) + 4;
const POOF1 = te(110) + sec(0.35), INF1 = POOF1 + 5;
const NUV2 = ts(154), NEVE = ts(155), ICE = te(158) + 2, INF2 = ICE + 10, SOL = ts(166);
const RADAR = ts(209), BOL = ts(226), MIO = ts(228), CTL = ts(234), INF3 = te(238) + sec(0.35);
const RAIO4 = te(271) + sec(1.5), INF4 = RAIO4 + 6;
const POOF6 = te(430) + sec(0.45), INF5 = POOF6 + 6, INF6 = POOF6 + sec(1.55);
const RAION = te(509) + sec(0.55), ZERA = ts(519), MORADOR = te(521) + 4;
const POOFF = te(531) + sec(0.35), INFF = POOFF + 6;
const RA0 = ts(9), PF0 = ts(12), ICE0 = 14; // flashes da abertura
const INFS: [number, number][] = [[INF1, 1], [INF2, 2], [INF3, 3], [INF4, 4], [INF5, 5], [INF6, 6], [INFF, 1]];
const infAt = (f: number) => (f >= INFF ? 1 : f >= ZERA ? 0 : [...INFS].slice(0, 6).reverse().find(([a]) => f >= a)?.[1] ?? 0);
const dayAt = (f: number) => { let d = 0; VD.forEach((v, i) => { if (i > 0 && f >= v) d = i; }); return d; };
export const CAPITULOS = VD.slice(1).map((v, i) => [i + 1, v / FPS] as const);

const flapOn = (f: number, clips: string[]) => Math.floor(f / 3) % 2 === 0 && W.some((w) => clips.includes(w.clip) && f >= sec(w.start - 0.03) && f <= sec(w.end + 0.03));
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------- tomadas ----------
type Cm = [V3, number, number, number, number?];
type Shot = {at: number; set: string; mode?: string; a: Cm; b?: Cm; shake?: number};
const S: Shot[] = ([
  // ABERTURA (flash-forward)
  {at: 0, set: 'rua', mode: 'gelo', a: [[0.4, 1.7, -3.6], 16, 5, 3.2, 34], b: [[0.4, 1.6, -3.6], 8, 6, 4.0, 36]},
  {at: ts(6), set: 'cozinha', mode: 'abre', a: [[-1.5, 2.2, -0.7], 26, 6, 3.2, 34], b: [[-1.5, 2.0, -0.7], 20, 8, 4.2, 38], shake: 0},
  {at: ts(11), set: 'festa', mode: 'abre', a: [[0, 1.9, -1.4], 0, 8, 4.6, 36], b: [[0, 2.0, -1.2], 4, 6, 3.6, 34]},
  {at: ts(15), set: 'tribunal', mode: 'abre3', a: [[0, 3.1, -4.3], 0, 4, 3.6, 36], b: [[0, 3.2, -4.3], 0, 3, 2.8, 34]},
  {at: ts(22), set: 'rua', mode: 'expulsa', a: [[1.0, 1.6, -3.6], 6, 6, 4.4, 36], b: [[1.0, 1.7, -3.6], 2, 5, 3.6, 34]},
  {at: ts(30), set: 'tribunal', mode: 'abre5', a: [[0, 2.3, -0.55], 180, 3, 2.4, 32], b: [[0, 2.35, -0.55], 176, 3, 2.0, 32]},
  {at: ts(38), set: 'tribunal', mode: 'abre6', a: [[0, 2.4, -1.5], 0, 12, 7.0, 44], b: [[0, 2.5, -1.8], 0, 10, 6.0, 42]},
  {at: REW, set: 'rew', a: [[0, 0, 0], 0, 0, 1]},
  {at: mk('ab2'), set: 'rua', mode: 'entrada', a: [[-3.2, 2.6, -3.0], 28, 8, 7.0, 40], b: [[-2.6, 2.4, -2.0], 18, 6, 7.5, 40]},
  // DIA 1
  {at: VD[1] + 10, set: 'rua', mode: 'entrada', a: [[0, 1.8, 1.5], -30, 6, 4.4, 38], b: [[1.5, 1.8, 1.5], -38, 5, 4.4, 38]},
  {at: ts(53), set: 'onibus', a: [[-0.95, 2.35, 0], 24, 4, 2.2, 34], b: [[-0.95, 2.4, 0], 18, 3, 1.9, 34]},
  {at: ts(62), set: 'onibus', a: [[0, 1.9, 2.4], 180, 8, 5.4, 56], b: [[0, 1.95, 2.0], 180, 7, 4.8, 56]},
  {at: ts(72), set: 'onibus', a: [[-0.15, 2.3, 0.8], -172, 5, 2.6, 50], b: [[-0.15, 2.35, 0.8], -168, 5, 2.35, 50]},
  {at: mk('fis1'), set: 'onibus', a: [[0.45, 2.45, 1.25], -130, 3, 2.1, 50], b: [[0.45, 2.48, 1.25], -126, 3, 1.8, 50]},
  {at: ts(87), set: 'onibus', a: [[0.45, 2.75, 1.25], -160, 3, 1.75, 50], b: [[0.45, 2.77, 1.25], -164, 3, 1.6, 50]},
  {at: mk('d1b'), set: 'onibus', a: [[-0.95, 2.2, 0], 22, 5, 2.6, 34], b: [[-0.95, 2.2, 0], 16, 5, 2.4, 34]},
  {at: ts(96), set: 'onibus', a: [[-0.95, 2.35, 0], 26, 4, 2.0, 34], b: [[-0.95, 2.4, 0], 22, 3, 1.75, 34]},
  {at: mk('mae1'), set: 'sala', a: [[1.9, 2.45, -0.9], -40, 3, 2.3, 32], b: [[1.9, 2.47, -0.9], -46, 3, 2.0, 32]},
  {at: mk('toch'), set: 'onibus', a: [[-0.95, 2.4, 0], 20, 3, 1.9, 34], b: [[-0.95, 2.42, 0], 16, 3, 1.6, 34]},
  {at: POOF1 - 1, set: 'sala', a: [[0, 1.7, -1.5], 0, 9, 5.4, 38], b: [[0, 1.8, -1.5], 0, 8, 4.8, 38], shake: 0.02},
  {at: ts(111), set: 'sala', a: [[0, 2.35, -1.5], 6, 5, 2.0, 32], b: [[0, 2.37, -1.5], 2, 5, 1.7, 32]},
  {at: ts(119), set: 'sala', a: [[4.4, 2.4, -4.7], -16, 3, 2.3, 32], b: [[4.4, 2.42, -4.7], -12, 3, 2.0, 32]},
  {at: ts(121), set: 'sala', a: [[0, 2.35, -1.5], -4, 5, 2.0, 32], b: [[0, 2.37, -1.5], 0, 5, 1.8, 32]},
  {at: ts(125), set: 'sala', a: [[0.4, 1.9, -2.0], -8, 12, 6.0, 40], b: [[0.4, 1.9, -2.0], -14, 14, 7.2, 42]},
  // DIA 2
  {at: VD[2], set: 'rua', mode: 'd2', a: [[0.2, 2.0, -4.6], 4, 6, 6.0, 38], b: [[0.3, 1.8, -4.0], 10, 5, 4.6, 36]},
  {at: ts(136), set: 'rua', mode: 'd2', a: [[0.4, 1.85, -3.6], 14, 4, 2.7, 32], b: [[0.4, 1.86, -3.6], 8, 4, 2.3, 32]},
  {at: mk('mae2'), set: 'rua', mode: 'd2', a: [[-1.3, 1.95, -4.5], 28, 4, 2.4, 32], b: [[-1.3, 1.97, -4.5], 22, 4, 2.0, 32], shake: 0.012},
  {at: mk('d2b'), set: 'rua', mode: 'd2', a: [[0.4, 1.86, -3.6], 12, 3, 2.1, 32], b: [[0.4, 1.88, -3.6], 6, 3, 1.8, 32]},
  {at: ts(152), set: 'rua', mode: 'd2', a: [[0.9, 1.9, -3.4], 10, 6, 3.6, 34], b: [[1.2, 1.9, -3.4], 4, 6, 3.2, 34]},
  {at: ICE - 2, set: 'rua', mode: 'd2', a: [[2.0, 1.7, -3.6], -4, 6, 4.6, 36], b: [[2.0, 1.7, -3.6], -10, 6, 4.0, 36]},
  {at: ts(159), set: 'rua', mode: 'd2', a: [[0.4, 1.86, -3.6], 16, 4, 2.4, 32], b: [[0.4, 1.88, -3.6], 10, 4, 2.0, 32]},
  {at: ts(163), set: 'rua', mode: 'd2', a: [[0.4, 1.8, -3.6], 0, 8, 3.6, 34], b: [[0.4, 1.85, -3.6], -6, 8, 3.0, 34]},
  {at: ts(172), set: 'rua', mode: 'd2', a: [[-1.3, 1.95, -4.5], 24, 4, 2.3, 32], b: [[-1.3, 1.97, -4.5], 18, 4, 2.0, 32]},
  // DIA 3
  {at: VD[3], set: 'quarto3', a: [[0.6, 1.8, -0.9], 18, 14, 6.2, 40], b: [[0.6, 2.0, -0.9], 22, 8, 3.4, 36]},
  {at: ts(190), set: 'quarto3', a: [[0.6, 2.45, -0.9], 26, 4, 2.2, 32], b: [[0.6, 2.47, -0.9], 20, 4, 1.9, 32]},
  {at: mk('mae3'), set: 'sala', mode: 'grita', a: [[1.9, 2.45, -0.9], -40, 4, 2.2, 32], b: [[1.9, 2.47, -0.9], -44, 4, 1.8, 32], shake: 0.015},
  {at: mk('d3b'), set: 'quarto3', a: [[3.2, 2.2, -2.6], -30, 6, 4.4, 38], b: [[3.0, 2.3, -2.2], -36, 5, 3.6, 36], shake: 0.01},
  {at: ts(205), set: 'quarto3', a: [[2.3, 2.5, -1.4], -58, 2, 1.6, 30], b: [[2.3, 2.52, -1.4], -60, 2, 1.1, 28]},
  {at: ts(213), set: 'quarto3', a: [[0.85, 2.1, -0.4], 30, 10, 1.6, 32], b: [[0.85, 2.15, -0.4], 26, 10, 1.3, 32]},
  {at: ts(219), set: 'quarto3', a: [[1.5, 2.3, -1.1], 0, 5, 3.6, 34], b: [[1.5, 2.3, -1.1], -6, 5, 3.2, 34]},
  {at: ts(221), set: 'quarto3', a: [[2.3, 2.6, -1.4], -60, 3, 2.3, 32], b: [[2.3, 2.62, -1.4], -64, 3, 2.0, 32]},
  {at: ts(232), set: 'quarto3', a: [[2.3, 2.6, -1.4], -54, 3, 2.1, 32], b: [[2.3, 2.62, -1.4], -58, 3, 1.8, 32]},
  {at: INF3 - 2, set: 'quarto3', mode: 'cama', a: [[-2.1, 1.9, -1.2], 80, 6, 3.0, 34], b: [[-2.1, 1.95, -1.2], 86, 6, 2.6, 34]},
  {at: ts(246), set: 'quarto3', mode: 'cama', a: [[-2.1, 2.3, -1.2], 90, 4, 2.0, 32], b: [[-2.1, 2.32, -1.2], 92, 4, 1.4, 30]},
  // DIA 4
  {at: VD[4], set: 'cozinha', a: [[0.2, 2.0, -1.6], 0, 10, 5.6, 40], b: [[1.5, 2.4, -0.6], -34, 4, 2.6, 32]},
  {at: mk('juro1'), set: 'cozinha', a: [[-1.5, 2.45, -0.7], 30, 4, 2.0, 32], b: [[-1.5, 2.47, -0.7], 26, 4, 1.8, 32]},
  {at: te(271) + 6, set: 'cozinha', a: [[-0.4, 2.4, -1.2], 10, 8, 5.2, 40], b: [[-0.6, 2.2, -1.2], 14, 8, 4.4, 38], shake: 0},
  {at: RAIO4 + 14, set: 'cozinha', a: [[-1.5, 2.4, -0.7], 30, 4, 2.2, 32], b: [[-1.5, 2.42, -0.7], 24, 4, 1.9, 32]},
  {at: ts(278), set: 'rua', mode: 'noticia', a: [[4.5, 1.8, -3.6], -14, 5, 3.6, 34], b: [[4.8, 1.8, -3.6], -20, 5, 3.2, 34]},
  {at: ts(283), set: 'rua', mode: 'noticia', a: [[-8.7, 1.9, -4.3], 20, 4, 2.4, 32], b: [[-8.7, 1.92, -4.3], 14, 4, 2.0, 32]},
  {at: mk('neide1'), set: 'rua', mode: 'noticia', a: [[-8.7, 1.95, -4.3], 24, 3, 1.9, 32], b: [[-8.7, 1.96, -4.3], 18, 3, 1.6, 32]},
  {at: ts(296), set: 'rua', mode: 'noticia', a: [[1.5, 1.6, -3.6], 0, 10, 7.0, 40], b: [[1.0, 1.7, -3.6], 4, 8, 5.8, 38]},
  // DIA 5
  {at: VD[5], set: 'quarto5', a: [[-2.8, 1.6, -3.4], 40, 45, 6.0, 40], b: [[-3.1, 1.6, -3.8], 32, 55, 3.6, 38]},
  {at: ts(306), set: 'quarto5', a: [[-3.2, 1.75, -3.95], 26, 62, 2.2, 32], b: [[-3.2, 1.75, -3.95], 22, 64, 1.9, 32]},
  {at: ts(310), set: 'quarto5', mode: 'acordou', a: [[-0.8, 2.45, -1.0], 14, 3, 2.0, 32], b: [[-0.8, 2.47, -1.0], 10, 3, 1.7, 32], shake: 0.01},
  {at: ts(315), set: 'rua', mode: 'gelado5', a: [[1.3, 1.7, -3.6], 14, 5, 3.6, 34], b: [[1.3, 1.75, -3.6], 8, 5, 3.0, 34]},
  {at: ts(322), set: 'quarto5', mode: 'manual', a: [[-0.94, 2.2, 0.25], 14, 2, 1.25, 32], b: [[-0.94, 2.2, 0.25], 10, 2, 1.0, 32]},
  {at: ts(330), set: 'quarto5', mode: 'manual', a: [[-0.8, 2.3, -1.0], 20, 4, 2.6, 32], b: [[-0.8, 2.35, -1.0], 14, 4, 2.2, 32]},
  {at: ts(346), set: 'laje', a: [[-0.5, 1.4, -1.0], 8, 16, 8.0, 40], b: [[-0.3, 1.5, -1.2], 4, 14, 7.0, 40]},
  {at: mk('jorge'), set: 'laje', a: [[0.8, 1.85, -2.2], -6, 3, 2.0, 32], b: [[0.8, 1.87, -2.2], -2, 3, 1.75, 32]},
  {at: mk('d5c'), set: 'laje', mode: 'lendo', a: [[-1.2, 2.2, -0.6], 30, 6, 3.0, 34], b: [[-1.2, 2.25, -0.6], 24, 6, 2.6, 34]},
  {at: ts(375), set: 'laje', mode: 'lendo', a: [[-1.2, 2.05, -0.6], 4, 30, 1.4, 32], b: [[-1.2, 2.05, -0.6], 4, 34, 1.1, 32]},
  {at: ts(385), set: 'laje', mode: 'lendo', a: [[-1.2, 2.3, -0.6], 26, 4, 2.0, 32], b: [[-1.2, 2.35, -0.6], 22, 4, 1.6, 32]},
  {at: ts(395), set: 'laje', mode: 'lendo', a: [[-1.2, 2.45, -0.6], 24, 2, 1.4, 30], b: [[-1.2, 2.47, -0.6], 22, 2, 1.1, 28]},
  // DIA 6
  {at: VD[6], set: 'festa', a: [[0, 2.0, -2.2], 0, 12, 6.4, 40], b: [[0, 2.0, -2.0], 4, 10, 5.6, 40]},
  {at: ts(413), set: 'festa', a: [[0, 2.45, -1.0], 10, 3, 2.1, 32], b: [[0, 2.47, -1.0], 6, 3, 1.8, 32]},
  {at: mk('neide2'), set: 'festa', a: [[1.6, 2.4, -0.8], -40, 3, 2.2, 32], b: [[1.6, 2.42, -0.8], -44, 3, 1.9, 32]},
  {at: mk('fome'), set: 'festa', a: [[0, 2.45, -1.0], -6, 3, 2.0, 32], b: [[0, 2.47, -1.0], -2, 3, 1.7, 32]},
  {at: POOF6 - 1, set: 'festa', a: [[0, 1.8, -1.6], 0, 10, 5.4, 38], b: [[0, 1.85, -1.5], 0, 9, 4.8, 38], shake: 0.02},
  {at: INF6 - 8, set: 'festa', a: [[-1.7, 2.35, -1.0], 34, 4, 2.0, 32], b: [[-1.7, 2.37, -1.0], 30, 4, 1.8, 32]},
  {at: mk('neide3'), set: 'festa', a: [[1.6, 2.4, -0.8], -36, 3, 2.4, 32], b: [[1.6, 2.42, -0.8], -40, 3, 2.0, 32], shake: 0.01},
  {at: mk('d6b'), set: 'festa', a: [[0, 2.25, -1.0], 4, 4, 2.6, 32], b: [[0, 2.3, -1.0], 0, 4, 2.1, 32]},
  // DIA 7
  {at: VD[7], set: 'tribunal', mode: 'd7', a: [[0, 2.4, -1.5], 0, 14, 8.0, 44], b: [[0, 2.5, -1.8], 0, 10, 6.4, 42]},
  {at: mk('fis2'), set: 'tribunal', mode: 'd7', a: [[0, 3.25, -4.35], 0, 2, 2.3, 32], b: [[0, 3.27, -4.35], 4, 2, 2.0, 32]},
  {at: mk('d7a'), set: 'tribunal', mode: 'd7', a: [[0, 2.45, -0.55], 180, 3, 2.1, 32], b: [[0, 2.47, -0.55], 176, 3, 1.8, 32]},
  {at: ts(468), set: 'tribunal', mode: 'd7', a: [[-1.5, 2.95, 1.8], 180, 3, 2.0, 32], b: [[-1.5, 2.97, 1.8], 176, 3, 1.8, 32]},
  {at: ts(472), set: 'tribunal', mode: 'd7', a: [[1.5, 2.95, 1.8], 180, 3, 2.0, 32], b: [[1.5, 2.97, 1.8], 184, 3, 1.8, 32]},
  {at: ts(476), set: 'tribunal', mode: 'd7', a: [[0, 2.45, -0.55], 184, 3, 1.9, 32], b: [[0, 2.47, -0.55], 180, 3, 1.6, 32]},
  {at: ts(485), set: 'laje', mode: 'flash', a: [[-1.2, 2.05, -0.6], 4, 30, 1.2, 32], b: [[-1.2, 2.05, -0.6], 4, 32, 1.0, 32]},
  {at: mk('juro2'), set: 'tribunal', mode: 'd7', a: [[0, 2.7, -0.55], 180, 4, 2.2, 34], b: [[0, 2.7, -0.55], 180, 4, 1.9, 34]},
  {at: te(503) + 8, set: 'tribunal', mode: 'd7', a: [[-0.5, 2.6, 1.2], 180, 10, 4.2, 40], b: [[-1.0, 2.8, 1.6], 176, 8, 3.6, 38]},
  {at: mk('neide4'), set: 'tribunal', mode: 'd7', a: [[-1.5, 2.95, 1.8], 180, 4, 2.0, 32], b: [[-1.5, 2.97, 1.8], 180, 4, 1.8, 32]},
  {at: RAION, set: 'tribunal', mode: 'd7', a: [[-1.0, 2.6, 2.0], 180, 8, 6.0, 40], b: [[-1.0, 2.6, 2.0], 180, 8, 5.4, 40], shake: 0.03},
  {at: mk('desejo'), set: 'tribunal', mode: 'd7', a: [[0, 2.4, -0.55], 180, 4, 2.4, 32], b: [[0, 2.45, -0.55], 176, 4, 2.0, 32]},
  {at: ts(516), set: 'tribunal', mode: 'd7', a: [[0, 2.6, -1.8], 0, 10, 6.8, 40], b: [[0, 2.6, -1.8], 0, 10, 6.0, 40]},
  // FINAL
  {at: VD[7] + 9999, set: 'x', a: [[0, 0, 0], 0, 0, 1]},
  {at: mk('mae5') - sec(1.6), set: 'rua', mode: 'saida', a: [[0.4, 1.7, -3.6], 20, 6, 4.0, 36], b: [[0.4, 1.8, -3.6], 14, 5, 3.0, 34]},
  {at: mk('mae5'), set: 'janta', a: [[2.2, 2.45, -1.5], -40, 3, 2.3, 32], b: [[2.2, 2.47, -1.5], -44, 3, 2.0, 32]},
  {at: mk('toch2'), set: 'rua', mode: 'saida', a: [[0.4, 1.86, -3.6], 16, 3, 2.1, 32], b: [[0.4, 1.88, -3.6], 12, 3, 1.8, 32]},
  {at: POOFF - 1, set: 'janta', a: [[0, 2.0, -2.6], 0, 10, 5.4, 38], b: [[0, 2.05, -2.6], 0, 9, 4.8, 38], shake: 0.02},
  {at: mk('explico') - 4, set: 'janta', a: [[0, 2.42, -2.75], 6, 5, 1.9, 32], b: [[0, 2.44, -2.75], 2, 5, 1.6, 32]},
  {at: END, set: 'fim', a: [[0, 0, 0], 0, 0, 1]},
] as Shot[]).filter((s) => s.set !== 'x').sort((a, b) => a.at - b.at);
const shotIdx = (f: number) => { let k = 0; S.forEach((s, i) => { if (f >= s.at) k = i; }); return k; };
const CITY = new Set(['rua']);
const camKeys = (k: number): CK[] => {
  const s = S[k], end = k + 1 < S.length ? S[k + 1].at : L7_DURATION;
  const b = s.b ?? [s.a[0], s.a[1] + 4, s.a[2], s.a[3] * 0.88, s.a[4]];
  const fn = CITY.has(s.set) ? cc : ck;
  return [fn(s.at, s.a[0], s.a[1], s.a[2], s.a[3], s.a[4] ?? 36), fn(end, b[0], b[1], b[2], b[3], b[4] ?? 36)];
};

// ---------- cenários ----------
const RUA_EU: V3 = [0.4, 0.24, -3.6];
const MAE_RUA: V3 = [-1.3, 0.24, -4.5];
const PLACA = 'BEM-VINDO!\nPOPULAÇÃO:\n3.412 (+1)';

type Ctx = {f: number; base: THREE.Group; mode?: string};
const Rua: React.FC<Ctx> = ({f, base, mode}) => {
  let inner: React.ReactNode = null;
  let luz = <Luz />;
  if (mode === 'gelo') {
    const k = ramp(f, ICE0, ICE0 + 8);
    inner = <>
      <Hum p={RUA_EU}><P base={base} ch={C.euR} p={[0, 0, 0]} expr={k > 0 ? 'choque' : 'preocupado'} blink={false} pose={{armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9]}} />
        <Gelo p={[0, 0, 0]} s={[2.1, 3.2, 1.4]} k={k} /></Hum>
      <NuvemPessoal p={[RUA_EU[0], 2.6, RUA_EU[2]]} f={f} from={-8} kind="neve" />
      <Hum p={[1.9, 0.24, -3.4]} r={-0.8}><P base={base} ch={C.v1} p={[0, 0, 0]} expr="feliz" blink={blinkAt(f, 2)} pose={{armL: [-1.2, 0, -0.1]}}><Oculos /><Sorvete /></P></Hum>
    </>;
  } else if (mode === 'expulsa') {
    inner = <>
      <Hum p={RUA_EU} r={0.5}><P base={base} ch={C.eu} p={[0, 0, 0]} expr="nervoso" face={{sweat: 1}} blink={blinkAt(f, 9)} pose={{armL: [0, 0, 0.3], armR: [0, 0, -0.3]}} /></Hum>
      <Hum p={[1.7, 0.24, -3.4]} r={-0.9}><P base={base} ch={C.fiscal} p={[0, 0, 0]} expr="bravo" blink={blinkAt(f, 3)} pose={{armL: [-1.5, 0, -0.9]}}><Bone /></P></Hum>
    </>;
  } else if (mode === 'entrada') {
    const bx = interpolate(f, [mk('ab2'), ts(53)], [-9, 3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    inner = <Hum p={[bx, 0.0, 1.6]}><OnibusFora p={[0, 0, 0]} /></Hum>;
  } else if (mode === 'd2') {
    const casaco = f >= ts(159);
    const iceK = !casaco ? ramp(f, ICE, ICE + 8) : 0;
    const solK = ramp(f, SOL, SOL + 8);
    const andando = f >= ts(152) && f < ICE;
    const ex = f < mk('d2b') ? 'feliz' : f < NUV2 ? 'bravo' : f < NEVE ? 'desconfiado' : !casaco ? 'choque' : f < SOL ? 'nervoso' : 'dor';
    const ux = andando ? RUA_EU[0] + (f - ts(152)) * 0.018 : f >= ICE && !casaco ? RUA_EU[0] + (ICE - ts(152)) * 0.018 : RUA_EU[0];
    const eu: V3 = [ux, RUA_EU[1], RUA_EU[2]];
    const maeOn = f >= mk('mae2') - 4;
    luz = <Luz sun={[12, 18, 10]} warm={solK > 0 ? '#FFD9A0' : '#FFF1D6'} />;
    inner = <>
      <Hum p={eu} r={andando ? Math.PI / 2 : 0.2}><P base={base} ch={casaco ? C.euC : C.euR} p={[0, 0, 0]} expr={ex as never} face={solK > 0 ? {sweat: 1} : {}} talk={flapOn(f, ['d2a', 'd2b', 'd2c'])}
        blink={iceK <= 0 && blinkAt(f, 9)} pose={andando ? {walk: 1} : iceK > 0 ? {armL: [-0.4, 0, -0.9], armR: [-0.4, 0, 0.9]} : solK > 0 ? {armL: [-0.2, 0, -0.5], armR: [-0.2, 0, 0.5]} : {}}>
        {solK > 0 && f >= SOL + 10 && <Ovo />}</P>
        <Gelo p={[0, 0, 0]} s={[2.1, 3.2, 1.4]} k={iceK} /></Hum>
      {!casaco && <NuvemPessoal p={[eu[0], 2.6, eu[2]]} f={f} from={NUV2} kind="neve" />}
      {f < NEVE && f >= NUV2 && null}
      {solK > 0 && <Sol p={[eu[0], 3.1, eu[2]]} k={solK} f={f} />}
      {maeOn && <Hum p={MAE_RUA} r={0.5}><P base={base} ch={C.mae} p={[0, 0, 0]} expr={f >= ts(172) ? 'confiante' : 'bravo'} talk={flapOn(f, ['mae2'])} blink={blinkAt(f, 2)}
        pose={f >= ts(172) ? {armL: [-0.9, 0, -0.9], armR: [-0.9, 0, 0.9]} : HOLD}>{f < ts(172) && <Casaco />}</P></Hum>}
      {f >= ICE - 4 && f < ts(159) && <>
        <Hum p={[2.2, 0.24, -3.5]} r={-0.9}><P base={base} ch={C.v1} p={[0, 0, 0]} expr="feliz" blink={blinkAt(f, 2)} pose={{armL: [-1.2, 0, -0.1]}}><Oculos /><Sorvete /></P></Hum>
        <Hum p={[3.1, 0.24, -4.0]} r={-0.7}><P base={base} ch={C.v3} p={[0, 0, 0]} expr="sorrisao" blink={blinkAt(f, 5)} pose={{armL: [-1.2, 0, -0.1]}}><Oculos /><Sorvete /></P></Hum>
      </>}
    </>;
  } else if (mode === 'noticia') {
    const fones = [[3.6, -3.5, -0.9, 'v2'], [4.6, -4.0, -0.6, 'fiel2'], [5.6, -3.4, -1.0, 'v1'], [6.4, -4.1, -0.8, 'v3']] as const;
    inner = <>
      <Hum p={RUA_EU} r={0.4}><P base={base} ch={burn(C.eu)} p={[0, 0, 0]} expr="nervoso" blink={false} pose={SHRUG} /><Fumaca from={ts(278) - 30} p={[0, 2.9, 0]} f={f} /></Hum>
      {fones.map(([x, z, r, ch], i) => <Hum key={i} p={[x, 0.24, z]} r={r}><P base={base} ch={C[ch]} p={[0, 0, 0]} expr={f >= ts(296) ? 'choque' : 'desconfiado'} blink={blinkAt(f, i + 2)}
        pose={f >= ts(296) ? {armR: [-1.5, 0, 0.3]} : HOLD}>{f < ts(296) && <Celular />}</P></Hum>)}
      <Hum p={[-8.7, 0.24, -4.3]} r={0.35}><P base={base} ch={C.neide} p={[0, 0, 0]} expr={f >= mk('neide1') ? 'sorrisao' : 'confiante'} talk={flapOn(f, ['neide1'])} blink={blinkAt(f, 4)} pose={POSE_FONE}><Bobes /><Fone /></P></Hum>
    </>;
  } else if (mode === 'gelado5') {
    inner = <Hum p={[1.3, 0.24, -3.6]} r={0.1}><P base={base} ch={C.v2} p={[0, 0, 0]} expr="sono" blink pose={{armL: [-0.3, 0, -0.2]}}><Barba len={1.3} c="#1A1414" /><Teia p={[0.4, 2.6, 0.3]} s={0.3} /></P>
      <Gelo p={[0, 0, 0]} s={[2.1, 3.4, 1.4]} k={1} /></Hum>;
  } else if (mode === 'saida') {
    luz = <Luz sun={[-14, 6, 8]} warm="#FFB37A" />;
    const tel = f >= mk('mae5') - sec(0.8);
    inner = <Hum p={RUA_EU} r={0.25}><P base={base} ch={C.eu} p={[0, 0, 0]} expr="sorrisao" talk={flapOn(f, ['toch2'])} blink={blinkAt(f, 9)} pose={tel ? POSE_FONE : {}}>{tel && <Fone />}</P></Hum>;
  }
  return <>{luz}<group scale={K}><Cidade placa={PLACA} />{inner}</group></>;
};

const Onibus: React.FC<Ctx> = ({f, base}) => {
  const fz = interpolate(f, [ts(62), ts(70)], [5.6, 1.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fiscalOn = f >= ts(62) && f < mk('d1b');
  const parado = f >= ts(70);
  const entregou = f >= ts(75);
  const jogou = f >= ts(79);
  const toss = ramp(f, ts(79), ts(79) + 10);
  const tel = f >= ts(96) + 8;
  const ex = f >= mk('toch') ? 'feliz' : jogou ? 'confiante' : entregou ? 'desconfiado' : 'sorrisao';
  return <>
    <Luz inside sun={[-6, 10, 4]} warm="#FFF6E0" />
    <OnibusDentro f={f} />
    <P base={base} ch={C.eu} p={[-0.95, 0.1, 0]} expr={ex as never} talk={flapOn(f, ['toch', 'd1b'])} blink={blinkAt(f, 9)}
      pose={{...SEAT, ...(tel ? POSE_FONE : entregou && !jogou ? {armL: [-1.1, 0, -0.2], armR: [-1.1, 0, 0.2]} : jogou && f < ts(79) + 12 ? {armR: [-2.6, 0, 0.3]} : {armL: [-0.7, 0, -0.2], armR: [-0.7, 0, 0.2]})}}>
      {!entregou && <Caixa p={[0, 1.15, 0.75]} s={[0.9, 0.6, 0.6]} />}
      {entregou && !jogou && <Manual p={[0, 1.75, 0.9]} r={[-0.3, 0, 0]} />}
      {tel && <Fone />}
    </P>
    {jogou && <group position={[-0.95 + toss * 0.6, 2.6 + Math.sin(toss * Math.PI) * 0.8 - toss * 1.6, -0.4 - toss * 1.4]} rotation={[toss * 5, toss * 2, 0]}><Manual p={[0, 0, 0]} /></group>}
    {fiscalOn && <P base={base} ch={C.fiscal} p={[0.45, 0, fz]} r={parado ? -2.28 : Math.PI} expr={f >= mk('fis1') ? 'bravo' : 'normal'} talk={flapOn(f, ['fis1'])} blink={blinkAt(f, 3)}
      pose={!parado ? {walk: 1} : f >= ts(87) ? {armR: [-1.4, 0, -1.0]} : !entregou ? HOLD : {}}><Bone />{parado && !entregou && <Manual />}</P>}
  </>;
};

const SalaNovaSc: React.FC<Ctx> = ({f, base, mode}) => {
  if (mode === 'grita') return <>
    <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
    <SalaNova />
    <P base={base} ch={C.mae} p={[1.9, 0, -0.9]} r={-0.7} expr="bravo" talk={flapOn(f, ['mae3'])} blink={blinkAt(f, 2)} pose={{armL: [-0.9, 0, -0.9], armR: [-1.3, 0, 0.4]}} />
  </>;
  const poof = f >= POOF1 + 2;
  return <>
    <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
    <SalaNova />
    {poof && <><CaixaGrande p={[0, 0, -1.5]} />
      <P base={base} ch={C.eu} p={[0, 0.12, -1.5]} expr={f >= ts(125) ? 'nervoso' : 'choque'} talk={flapOn(f, ['regra1'])} blink={blinkAt(f, 9)} face={{sweat: f >= ts(111) ? 1 : 0}} pose={POSE_FONE}><Fone /></P></>}
    <Poof at={POOF1} p={[0, 0.6, -1.4]} s={1.1} />
    <P base={base} ch={C.mae} p={[1.9, 0, -0.9]} r={-0.75} expr={poof ? 'choque' : 'bravo'} talk={flapOn(f, ['mae1'])} blink={!poof && blinkAt(f, 2)} pose={poof ? SHRUG : {...POSE_FONE, armL: [-0.9, 0, -0.9]}}>{!poof && <Fone />}</P>
    <P base={base} ch={C.v1} p={[-1.9, 0, -2.4]} r={0.55} expr={poof ? 'susto' : 'normal'} blink={!poof && blinkAt(f, 4)} pose={{armL: [-1.3, 0, -0.1], armR: [-1.3, 0, 0.1]}}><Caixa p={[0, 1.55, 0.75]} s={[0.9, 0.6, 0.6]} /></P>
    <P base={base} ch={C.v2} p={[-3.0, 0, -0.4]} r={0.9} expr={poof ? 'choque' : 'feliz'} blink={!poof && blinkAt(f, 6)} pose={poof ? SHRUG : {}} />
    {f >= ts(119) && <P base={base} ch={C.fiscal} p={[4.4, 0, -4.7]} r={-0.3} expr="confiante" blink={blinkAt(f, 3)} pose={{armL: [-1.2, 0, -0.1], armR: [-1.0, 0, 0.3 + Math.sin(f / 2) * 0.1]}}><Bone /><Prancheta /></P>}
  </>;
};

const Quarto3: React.FC<Ctx> = ({f, base, mode}) => {
  const maeIn = f >= mk('d3b');
  const maeWalk = interpolate(f, [mk('d3b'), ts(205)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const maeP: V3 = [4.6 - 2.3 * maeWalk, 0, -4.3 + 2.9 * maeWalk];
  const radar = f >= RADAR ? 1 : 0;
  const item = f >= CTL ? 'ctl' : f >= MIO ? 'mio' : f >= BOL ? 'bol' : null;
  const cama = mode === 'cama';
  const euEx = cama ? 'triste' : f >= ts(213) ? 'nervoso' : f >= mk('d3b') ? 'preocupado' : f >= ts(190) ? 'bravo' : 'desconfiado';
  return <>
    <Luz inside sun={[6, 14, 10]} warm={cama ? '#E8DCF0' : '#FFF1D6'} />
    <QuartoX />
    {[[1.8, -3.6], [-0.6, -4.6], [3.6, -1.0], [-1.0, 1.2], [3.9, 1.6]].map(([x, z], i) => <Caixa key={i} p={[x, 0, z]} r={i * 0.4} label={i % 2 ? 'BAGUNÇA' : undefined} />)}
    {cama
      ? <P base={base} ch={C.eu} p={[-2.1, 0.42, -1.2]} r={Math.PI / 2} expr="triste" talk={flapOn(f, ['d3c'])} blink={blinkAt(f, 9)} pose={{...SEAT, armL: [-0.5, 0, -0.1], armR: [-0.5, 0, 0.1], head: [0.25, 0, 0]}} />
      : <P base={base} ch={C.eu} p={[0.6, 0, -0.9]} r={0.35} expr={euEx as never} talk={flapOn(f, ['d3a'])} blink={blinkAt(f, 9)} pose={f >= ts(190) && f < mk('mae3') ? {...HOLD, armL: [-2.4, 0, -0.5]} : HOLD}><Celular /></P>}
    {maeIn && !cama && <P base={base} ch={C.mae} p={maeP} r={maeWalk < 1 ? -0.6 : -1.0} expr={f >= ts(221) ? 'bravo' : 'confiante'} blink={!radar && blinkAt(f, 2)}
      pose={maeWalk < 1 ? {walk: 1} : f >= ts(213) && f < BOL - 4 ? {armR: [-1.5, 0, -0.2]} : item ? HOLD : {}}>
      <OlhosRadar on={radar && f < ts(221) ? 1 : 0} />
      {item === 'bol' && <Boletim />}{item === 'mio' && <Miojo />}{item === 'ctl' && <Controle />}
    </P>}
    {maeIn && !cama && [BOL, MIO, CTL].map((a) => <Poof key={a} at={a - 2} p={[maeP[0] - 0.4, 1.9, maeP[2] + 0.6]} s={0.35} />)}
  </>;
};

const CozinhaSc: React.FC<Ctx> = ({f, base, mode}) => {
  const ab = mode === 'abre';
  const R = ab ? RA0 : RAIO4;
  const hit = f >= R + 2;
  const cloudK = ab ? ramp(f, ts(6), R - 4) * 1.1 : interpolate(f, [te(271) + 2, R - 6], [0, 1.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const eu: V3 = [-1.5, 0, -0.7];
  return <>
    <Luz inside sun={[4, 14, 10]} warm="#FFE9C8" />
    <Cozinha />
    <P base={base} ch={hit ? burn(C.eu) : C.eu} p={eu} r={0.55} expr={hit ? 'choque' : f >= mk('juro1') ? 'feliz' : 'desconfiado'} talk={flapOn(f, ['juro1', 'd4b'])} blink={!hit && blinkAt(f, 9)}
      face={hit ? {sweat: 1} : {}} pose={hit ? SHRUG : {armL: [-0.3, 0, -0.1], armR: [-0.3, 0, 0.1]}}><Chocolate /></P>
    <Raio at={R} p={[eu[0], 2.4, eu[2]]} f={f} top={5.5} />
    <Fumaca from={R + 3} p={[eu[0], 2.4, eu[2]]} f={f} />
    {!hit && <NuvemPreta k={cloudK} p={[eu[0], 4.0, eu[2]]} />}
    {!ab && <P base={base} ch={C.mae} p={[1.5, 0, -0.6]} r={-0.6} expr={hit ? 'choque' : 'desconfiado'} talk={flapOn(f, ['mae4'])} blink={!hit && blinkAt(f, 2)}
      pose={hit ? SHRUG : {armR: [-1.0, 0, 0.2], armL: [-0.3, 0, -0.1]}}>{!hit && <Prato sujo />}</P>}
    {!ab && <P base={base} ch={C.vo} p={[0.2, 0, -3.6]} expr={hit ? 'choque' : 'triste'} blink={blinkAt(f, 5)} pose={{armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2]}} />}
  </>;
};

const Festa: React.FC<Ctx> = ({f, base, mode}) => {
  const ab = mode === 'abre';
  const PF = ab ? PF0 : POOF6;
  const comeu = f >= PF + 2;
  const bk = comeu ? interpolate(f, [PF, PF + 8], [1.0, 1.75], {extrapolateRight: 'clamp'}) : 1;
  const neideTalk = flapOn(f, ['neide2', 'neide3']);
  return <>
    <Luz inside sun={[4, 12, 10]} warm="#FFE6C0" />
    <FestaNeide f={f}>
      {!comeu && <>
        <group position={[0, 1.31, -0.1]}><Peru /></group>
        <group position={[-1.4, 1.31, -0.2]}><Bolo f={f} /></group>
        <group position={[1.3, 1.31, -0.35]}><Panetone /></group>
        <group position={[-0.7, 1.31, 0.35]}><Tigela c="#E2C48A" /></group>
        <group position={[1.7, 1.31, 0.3]}><Rabanada /></group>
        <Refri p={[0.75, 1.31, 0.25]} />
      </>}
    </FestaNeide>
    <P base={base} ch={C.eu} p={[0, 0, -1.0]} expr={comeu ? (f >= mk('d6b') ? 'nervoso' : 'choque') : f >= mk('fome') ? 'confiante' : 'desconfiado'} face={comeu ? {sweat: 1} : {}}
      talk={flapOn(f, ['fome', 'd6a', 'd6b'])} blink={blinkAt(f, 9)} pose={comeu ? {armL: [-0.3, 0, -0.7], armR: [-0.3, 0, 0.7]} : {}}>
      <Barriga k={bk} />
      {comeu && <Boca skin="#C68B5E" k={1.3}><B p={[0.05, -0.02, 0.1]} r={[1.4, 0, 0.3]} s={[0.12, 0.32, 0.12]} c="#A0521E" round={0.06} /></Boca>}
      {comeu && <group position={[0.1, 2.95, 0]} scale={0.8}><Panetone /></group>}
    </P>
    <Poof at={PF} p={[0, 0.8, -1.2]} s={1.2} />
    <P base={base} ch={C.neide} p={[1.6, 0, -0.8]} r={-0.7} expr={comeu ? 'sorrisao' : 'feliz'} talk={neideTalk} blink={blinkAt(f, 4)}
      pose={f >= mk('neide3') ? {armR: [-1.6, 0, 0.5], armL: [-0.3, 0, -0.2]} : !comeu ? {armR: [-1.0, 0, 0.2]} : {}}><Bobes />{!comeu && <Prato />}</P>
    <P base={base} ch={C.fiscal} p={[-1.7, 0, -1.0]} r={0.6} expr={ab ? 'normal' : f >= INF6 - 8 && comeu ? 'bravo' : comeu ? 'choque' : 'normal'} blink={blinkAt(f, 3)}
      pose={f >= INF6 - 8 && comeu && !ab ? {armR: [-1.9, 0, 0.1]} : HOLD}><Bone /><Copo cheio={!comeu} /></P>
    <P base={base} ch={C.tio} p={[-3.3, 0, -3.4]} r={0.3} expr={comeu ? 'susto' : 'desconfiado'} blink={blinkAt(f, 2)} pose={HOLD}><Prato /></P>
    <P base={base} ch={C.vo} p={[3.3, 0, -3.2]} r={-0.4} expr={comeu ? 'choque' : 'desconfiado'} blink={blinkAt(f, 5)} />
    <P base={base} ch={C.v3} p={[-3.0, 0, -0.6]} r={0.7} expr={comeu ? 'susto' : 'desconfiado'} blink={blinkAt(f, 6)} />
  </>;
};

const Trib: React.FC<Ctx> = ({f, base, mode}) => {
  const d7 = mode === 'd7';
  const hitN = d7 && f >= RAION + 2;
  const cloudN = d7 ? interpolate(f, [te(503) + 6, RAION - 4], [0, 1.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const lookN = d7 && f >= te(503) + 14 && f < mk('desejo');
  const aplauso = d7 && f >= RAION + 8;
  const clap = Math.sin(f / 2.2) * 0.25;
  const crowd: [string, number, number][] = [['tio', -3.4, 1.8], ['neide', -1.5, 1.8], ['mae', 1.5, 1.8], ['vo', 3.4, 1.8], ['v1', -3.6, 3.6], ['v3', -1.6, 3.6], ['jorge', 1.6, 3.6], ['cleiton', 3.6, 3.6]];
  const euBarr = mode === 'abre5';
  const desejo = d7 && f >= mk('desejo');
  const euEx = mode === 'abre5' ? 'nervoso' : !d7 ? 'nervoso' : desejo ? 'sorrisao' : f >= mk('juro2') ? 'confiante' : 'nervoso';
  return <>
    <Luz inside sun={[3, 14, 8]} warm={mode === 'abre6' ? '#C8C8FF' : '#FFF1D6'} />
    <Tribunal f={f} confete={d7 ? ZERA : -1} />
    <P base={base} ch={C.fiscal} p={[0, 0.8, -4.35]} expr={mode === 'abre3' ? 'confiante' : desejo ? 'feliz' : 'bravo'} talk={flapOn(f, ['fis2'])} blink={blinkAt(f, 3)}
      pose={mode === 'abre3' ? UP : {armL: [-0.6, 0, -0.2], armR: [-0.6, 0, 0.2]}}><Bone />{mode === 'abre3' && <Manual p={[-0.45, 3.1, 0.6]} />}</P>
    {mode !== 'abre3' && <P base={base} ch={euBarr ? C.eu : C.eu} p={[0, 0, -0.55]} r={Math.PI} expr={euEx as never} face={!desejo ? {sweat: 1} : {}} talk={flapOn(f, ['d7a', 'juro2', 'desejo'])} blink={blinkAt(f, 9)}
      pose={d7 && f >= mk('juro2') && f < mk('desejo') ? UP : desejo ? HOLD : {armL: [-0.5, 0, -0.1], armR: [-0.5, 0, 0.1]}}>
      {euBarr && <Barriga k={1.6} />}{desejo && <Manual glow={1} />}</P>}
    {crowd.map(([ch, x, z], i) => {
      const isN = ch === 'neide';
      const ex = isN ? (hitN ? 'choque' : f >= mk('neide4') ? 'nervoso' : lookN ? 'susto' : 'confiante') : aplauso ? 'sorrisao' : lookN ? 'choque' : mode === 'abre6' ? 'desconfiado' : ch === 'mae' ? 'preocupado' : 'desconfiado';
      const head = lookN && !isN ? [0, x > -1.5 ? 0.7 : -0.7, 0] as V3 : [0, 0, 0] as V3;
      return <P key={ch} base={base} ch={isN && hitN ? burn(C.neide) : C[ch]} p={[x, 0.1, z]} r={Math.PI} expr={ex as never} talk={isN && flapOn(f, ['neide4'])} blink={blinkAt(f, i + 1)}
        face={isN && f >= te(503) + 14 ? {sweat: 1} : {}}
        pose={{...SEAT, head, ...(aplauso && !isN ? {armL: [-0.9, 0, -0.3 - clap], armR: [-0.9, 0, 0.3 + clap]} : isN && hitN ? {armL: [-0.2, 0, 0.6], armR: [-0.2, 0, -0.6]} : {})}}>
        {isN && <Bobes />}
      </P>;
    })}
    {d7 && f < RAION + 2 && <NuvemPreta k={cloudN} p={[-1.5, 4.7, 1.8]} />}
    {d7 && <Raio at={RAION} p={[-1.5, 2.9, 1.8]} f={f} top={7} />}
    {d7 && <Fumaca from={RAION + 3} p={[-1.5, 2.9, 1.8]} f={f} />}
  </>;
};

const Quarto5: React.FC<Ctx> = ({f, base, mode}) => {
  if (mode === 'acordou' || mode === 'manual') return <>
    <Luz inside sun={[6, 14, 10]} />
    <Quarto poster="ZZZ" wall="#CFE8C8" blanket="#7FB3FF" />
    <P base={base} ch={C.euP} p={[-0.8, 0, -1.0]} r={0.25} expr={mode === 'acordou' ? 'choque' : f >= ts(330) ? 'confiante' : 'preocupado'} face={mode === 'acordou' ? {sweat: 1} : {}}
      talk={flapOn(f, ['d5a', 'd5b'])} blink={mode !== 'acordou' && blinkAt(f, 9)} pose={mode === 'manual' ? HOLD : {armL: [-2.1, 0, -0.6], armR: [-2.1, 0, 0.6]}}>
      {mode === 'manual' && <Manual glow={0} />}</P>
  </>;
  return <>
    <Luz inside sun={[6, 14, 10]} />
    <Quarto ring={f < ts(310)} poster="ZZZ" wall="#CFE8C8" sleeper blanket="#7FB3FF" />
    <P base={base} ch={C.euP} lie p={[-3.2, 1.5, -1.73]} expr={f >= ts(306) ? 'sono' : 'dor'} blink={f < ts(306)} talk={flapOn(f, ['d5a'])} pose={{armL: [0, 0, 0.8 + Math.sin(f / 4) * 0.2]}} />
  </>;
};

const LajeSc: React.FC<Ctx> = ({f, base, mode}) => {
  const lendo = mode === 'lendo' || mode === 'flash';
  const glow = mode === 'flash' ? 1 : f >= ts(375) ? ramp(f, ts(385), ts(385) + 10) : 0;
  const sunT = mode === 'lendo' && f < ts(375) ? ramp(f, mk('d5c'), ts(375)) : 0;
  return <>
    <Luz sun={[10 - sunT * 20, 16 - sunT * 4, 12]} warm={sunT > 0.5 ? '#FFC89A' : '#FFF1D6'} />
    <Lajes f={f} on neideHand={null} />
    <CadeiraPraia p={[0.8, 0, -2.2]} />
    <P base={base} ch={C.jorge} p={[0.8, -0.63, -2.2]} expr="confiante" oculos talk={flapOn(f, ['jorge'])} blink={blinkAt(f, 2)}
      pose={{...SEAT, ...POSE_FONE, armL: [-0.4, 0, 0.1]}}><Maquininha /><Barba len={0.32} c="#D8D8DE" /></P>
    <P base={base} ch={C.fiel1} p={[-3.2, 0, -0.5]} r={0.5} expr="feliz" blink={blinkAt(f, 3)} talk={Math.floor(f / 5) % 3 === 0} pose={{...POSE_FONE, armL: [-0.9, 0, -0.1]}}><Fone /></P>
    <P base={base} ch={C.cleiton} p={[2.6, 0, 0.4]} r={-0.5} expr="confiante" blink={blinkAt(f, 6)} pose={{armL: [-0.9 + Math.sin(f / 6) * 0.25, 0, -0.2], armR: [-0.9, 0, 0.2]}} />
    <P base={base} ch={C.v1} p={[-2.2, 0, -3.7]} r={0.2} expr="preocupado" blink={blinkAt(f, 4)} pose={{armR: [-2.9, 0, 0.2], head: [-0.3, 0, 0]}}><Celular p={[-0.45, 3.2, 0.4]} /></P>
    <P base={base} ch={C.eu} p={[-1.2, 0, -0.6]} r={0.4} expr={glow > 0 ? 'choque' : lendo ? 'desconfiado' : 'normal'} talk={flapOn(f, ['d5c'])} blink={blinkAt(f, 9)}
      pose={lendo ? {armL: [-1.25, 0, -0.25], armR: [-1.25, 0, 0.25]} : POSE_FONE}>
      {lendo ? <><Tablet /><B p={[0, 1.97, 1.03]} r={[-0.2, 0, 0]} s={[0.74, 0.5, 0.01]} c="#FFF6D6" emissive="#FFD23F" ei={0.3 + glow * 2} round={0.01} shadow={false} />
        {glow > 0 && <pointLight position={[0, 2.2, 1.5]} intensity={glow * 6} distance={3} color="#FFD23F" />}</> : <Fone />}
    </P>
  </>;
};

const JantaSc: React.FC<Ctx> = ({f, base}) => {
  const poof = f >= POOFF + 2;
  return <>
    <Luz inside sun={[5, 14, 10]} warm="#FFE6C0" />
    <Janta />
    {poof && <P base={base} ch={C.eu} p={[0, 0.48, -2.75]} expr="nervoso" face={{sweat: 1}} talk={flapOn(f, ['explico'])} blink={blinkAt(f, 9)} pose={{armL: [0, 0, 0.3], armR: [0, 0, -0.3]}}><FeijaoCabeca /></P>}
    <Poof at={POOFF} p={[0, 1.6, -2.6]} s={1.0} />
    <P base={base} ch={C.mae} p={[2.2, 0, -1.5]} r={-0.7} expr={poof ? 'choque' : 'bravo'} talk={flapOn(f, ['mae5'])} blink={!poof && blinkAt(f, 2)} pose={poof ? SHRUG : {...POSE_FONE, armL: [-0.9, 0, -0.9]}}>{!poof && <Fone />}</P>
    <P base={base} ch={C.vo} p={[-1.3, 0, -3.9]} expr={poof ? 'choque' : 'feliz'} blink={!poof && blinkAt(f, 1)} />
    <P base={base} ch={C.tio} p={[1.2, 0, -4.4]} r={-0.2} expr={poof ? 'susto' : 'feliz'} blink={!poof && blinkAt(f, 4)} />
    <group position={[-2.6, 0, -2.0]} rotation={[0, 0.6, 0]} scale={0.72}><P base={base} ch={C.kid} p={[0, 0, 0]} expr={poof ? 'sorrisao' : 'feliz'} blink={blinkAt(f, 3)} pose={poof ? {armR: [-1.6, 0, 0.3]} : {}} /></group>
  </>;
};

const SETS: Record<string, React.FC<Ctx>> = {rua: Rua, onibus: Onibus, sala: SalaNovaSc, quarto3: Quarto3, cozinha: CozinhaSc, festa: Festa, tribunal: Trib, quarto5: Quarto5, laje: LajeSc, janta: JantaSc};

// ---------- overlays ----------
const Hud: React.FC<{f: number}> = ({f}) => {
  if (f < VD[1] || f >= END) return null;
  const d = dayAt(f), n = infAt(f);
  const lastInf = [...INFS].reverse().find(([a]) => f >= a);
  const bump = lastInf && f - lastInf[0] < 12 ? 1 + 0.25 * Math.max(0, 1 - (f - lastInf[0]) / 12) : 1;
  const zera = f >= ZERA && f < ZERA + 20;
  const danger = n >= 6 && Math.floor(f / 8) % 2 === 0;
  return <div style={{position: 'absolute', left: 36, top: 30, fontFamily: F2, filter: stickerFx(5)}}>
    <div style={{display: 'inline-block', background: P2.ink, color: '#fff', fontSize: 50, padding: '2px 26px', borderRadius: 16, transform: 'rotate(-3deg)'}}>DIA <span style={{color: P2.yellow}}>{d}</span>/7</div>
    <div style={{marginTop: 10, background: danger ? '#FFE0E0' : '#fff', border: `6px solid ${P2.ink}`, borderRadius: 18, padding: '8px 16px', transform: `scale(${bump})`, transformOrigin: 'left top'}}>
      <div style={{fontSize: 26, color: P2.ink, letterSpacing: 1}}>INFRAÇÕES</div>
      <div style={{display: 'flex', gap: 8, marginTop: 4}}>
        {Array.from({length: 7}, (_, i) => <div key={i} style={{width: 30, height: 30, borderRadius: 8, border: `4px solid ${P2.ink}`, background: i < n ? '#E5484D' : zera ? P2.yellow : '#EDEDED'}} />)}
        <div style={{fontSize: 36, color: n >= 6 ? '#E5484D' : P2.ink, marginLeft: 6, lineHeight: '38px'}}>{n}/7</div>
      </div>
    </div>
  </div>;
};
const DIA_SUB = ['', 'A MUDANÇA', '40 GRAUS', 'O CELULAR', 'O BOLO DA VÓ', 'O MANUAL', 'A FESTA', 'A AUDIÊNCIA'];
const DIA_COR = ['', '#2B9FE6', '#FF8A3D', '#E5484D', '#8E6CC9', '#3DBF6B', '#FF3D8B', '#14121A'];
const VinhetaDia: React.FC<{f: number}> = ({f}) => {
  const d = VD.findIndex((v, i) => i > 0 && f >= v && f < v + 36);
  if (d < 1) return null;
  const k = f - VD[d];
  const x = interpolate(k, [0, 6, 30, 36], [-2000, 0, 0, 2000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `translateX(${x}px)`, alignItems: 'center', justifyContent: 'center', background: DIA_COR[d], fontFamily: F2}}>
    <div style={{fontSize: 260, color: '#fff', WebkitTextStroke: `22px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `14px 16px 0 ${P2.ink}`, lineHeight: 1, transform: `scale(${pop(f, VD[d] + 4, 10)}) rotate(-4deg)`}}>DIA {d}<span style={{fontSize: 130}}>/7</span></div>
    <div style={{marginTop: 30, fontSize: 70, color: P2.yellow, WebkitTextStroke: `10px ${P2.ink}`, paintOrder: 'stroke fill'}}>{DIA_SUB[d]}</div>
  </AbsoluteFill>;
};
const Rebobina: React.FC<{f: number}> = ({f}) => {
  if (f < REW || f >= mk('ab2')) return null;
  return <AbsoluteFill style={{fontFamily: F2}}>
    <AbsoluteFill style={{background: 'rgba(20,10,40,0.35)', mixBlendMode: 'multiply'}} />
    {Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((i * 223 + f * 97) % 1080), height: 18 + (i % 3) * 10, background: 'rgba(255,255,255,0.35)'}} />)}
    <div style={{position: 'absolute', left: 70, top: 60, fontSize: 90, color: '#fff', textShadow: '4px 4px 0 #000'}}>◀◀ REBOBINANDO</div>
  </AbsoluteFill>;
};
const Termo: React.FC<{f: number}> = ({f}) => {
  const t = f >= ts(166) && f < ts(172) + 10 ? '50°' : f >= VD[2] + 30 && f < mk('mae2') ? '40°' : null;
  if (!t) return null;
  const at = t === '50°' ? ts(166) : VD[2] + 30;
  return <div style={{position: 'absolute', right: 70, top: 60, transform: `scale(${pop(f, at, 9)}) rotate(6deg)`, fontFamily: F2, filter: stickerFx(6), display: 'flex', alignItems: 'center', gap: 16}}>
    <div style={{width: 46, height: 190, borderRadius: 30, background: '#fff', border: `7px solid ${P2.ink}`, position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: t === '50°' ? '100%' : '78%', background: '#E5484D'}} /></div>
    <div style={{fontSize: 150, color: '#FF4A4A', WebkitTextStroke: `14px ${P2.ink}`, paintOrder: 'stroke fill'}}>{t}</div>
  </div>;
};
const CASTIGOS: [number, string][] = [[BOL + 4, '1 SEMANA'], [MIO + 6, '1 MÊS'], [CTL + 8, '6 MESES'], [ts(239), '1 ANO']];
const Castigo: React.FC<{f: number}> = ({f}) => {
  if (f < CASTIGOS[0][0] || f >= VD[4]) return null;
  let k = 0; CASTIGOS.forEach(([a], i) => { if (f >= a) k = i; });
  const [at, txt] = CASTIGOS[k];
  return <div style={{position: 'absolute', right: 70, top: 60, textAlign: 'center', fontFamily: F2, transform: 'rotate(3deg)'}}>
    <div style={{display: 'inline-block', background: '#1A1A22', color: '#fff', fontSize: 44, padding: '4px 26px', borderRadius: 16, border: `6px solid ${P2.ink}`}}>CASTIGO</div>
    <div style={{fontSize: 120, color: '#FF4A4A', WebkitTextStroke: `13px ${P2.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05, transform: `scale(${pop(f, at, 9)})`, textShadow: `7px 9px 0 ${P2.yellow}`}}>{txt}</div>
  </div>;
};
const Cartao: React.FC<{f: number; at: number; until: number; children: React.ReactNode; bg?: string; r?: number; top?: number}> = ({f, at, until, children, bg = '#FFF6D6', r = -3, top = 120}) => {
  if (f < at || f >= until) return null;
  return <div style={{position: 'absolute', left: '50%', top, transform: `translateX(-50%) scale(${pop(f, at, 9)}) rotate(${r}deg)`, background: bg, border: `10px solid ${P2.ink}`, borderRadius: 34, padding: '22px 54px', fontFamily: F2, textAlign: 'center', boxShadow: `12px 14px 0 ${P2.magenta}`, color: P2.ink, whiteSpace: 'pre', lineHeight: 1.05}}>{children}</div>;
};
const Paginas: React.FC<{f: number}> = ({f}) => {
  if (f < mk('d5c') || f >= ts(375)) return null;
  const n = Math.round(interpolate(f, [ts(370), ts(374)], [1, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return <div style={{position: 'absolute', right: 70, top: 60, fontFamily: F2, transform: `scale(${pop(f, ts(370), 9)}) rotate(4deg)`, filter: stickerFx(6), background: '#fff', border: `8px solid ${P2.ink}`, borderRadius: 26, padding: '6px 34px', fontSize: 80, color: P2.ink}}>PÁG. <span style={{color: '#E5484D'}}>{n}</span>/200</div>;
};
const Fim: React.FC<{f: number}> = ({f}) => {
  if (f < END) return null;
  const k = f - END;
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #2B2733 0%, #14121A 75%)`, alignItems: 'center', justifyContent: 'center', fontFamily: F2}}>
    <div style={{fontSize: 70, color: '#fff', opacity: interpolate(k, [4, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>QUAL FRASE DEVIA VIRAR REGRA NA</div>
    <div style={{fontSize: 230, color: P2.yellow, WebkitTextStroke: `20px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `14px 16px 0 ${P2.magenta}`, transform: `scale(${pop(f, END + 10, 12)}) rotate(-4deg)`, lineHeight: 1.05}}>PARTE 2?</div>
    <div style={{marginTop: 26, fontSize: 64, color: '#fff', WebkitTextStroke: `9px ${P2.ink}`, paintOrder: 'stroke fill', transform: `scale(${pop(f, END + 26, 10)}) translateY(${Math.sin(f / 5) * 6}px)`}}>COMENTA AÍ 👇</div>
  </AbsoluteFill>;
};

// legendas: blocos automáticos (pontuação, troca de fala, no máx. 5 palavras)
const HL = /^(SETE|SEIS|7|DIA|INFRAÇ|RAIO|NEVOU|MÃE|NEIDE|JORGE|DESEJO|VERDADE|EXPULS|CHEGANDO|FOME|CASACO|ACHAR|JURO|MANUAL|CONGELA|CINQUENTA|QUARENTA|ONLINE|LAJE|CASTIGO|BOLETIM|MIOJO|CONTROLE|FESTA|ZERAR|ARMOU|PIOR)/i;
type Ch = {a: number; b: number};
const CHUNKS: Ch[] = (() => {
  const out: Ch[] = []; let a = 0;
  for (let i = 0; i < W.length; i++) {
    const nx = W[i + 1];
    const brk = !nx || nx.clip !== W[i].clip || nx.start - W[i].end > 0.35 || i - a + 1 >= 5 || (/[.?!:…—"]$/.test(W[i].w) && i - a + 1 >= 2);
    if (brk) { out.push({a, b: i}); a = i + 1; }
  }
  return out;
})();
const SHADOW: Record<string, string> = {n: P2.magenta, m: P2.cyan, f: '#3DBF6B'};
const Legenda: React.FC<{f: number}> = ({f}) => {
  if (f >= END) return null;
  for (let k = CHUNKS.length - 1; k >= 0; k--) {
    const {a, b} = CHUNKS[k];
    const st = Math.max(0, ts(a) - 2);
    if (f < st) continue;
    const nx = k + 1 < CHUNKS.length ? ts(CHUNKS[k + 1].a) - 2 : Infinity;
    if (f >= Math.min(nx, te(b) + 10)) return null;
    const words = W.slice(a, b + 1).map((w) => ({t: w.w.toUpperCase().replace(/^\.\.\./, ''), color: HL.test(w.w.replace(/^["….]+/, '')) ? P2.yellow : undefined}));
    return <Caption2 words={words} startFrame={st} y={905} size={66} shadow={SHADOW[W[a].spk] ?? P2.magenta} tilt={k % 2 ? 1 : -1} />;
  }
  return null;
};

export const L7: React.FC<{clean?: boolean}> = ({clean}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const k = shotIdx(f);
  const shot = S[k];
  const Set = SETS[shot.set];
  const rewSrc = shot.set === 'rew' ? S[Math.max(0, 6 - Math.floor((f - REW) / 4) % 7)] : null;
  const sh = rewSrc ?? shot;
  const SetR = rewSrc ? SETS[rewSrc.set] : Set;
  const keys = rewSrc ? camKeys(S.indexOf(rewSrc)) : camKeys(k);
  const fr = rewSrc ? rewSrc.at + 10 : f;
  const shake = (shot.shake ?? 0) * Math.max(0, 1 - (f - shot.at) / 14);
  const escuro = Math.max(
    interpolate(f, [ts(246), VD[4] - 4], [0, 0.45], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (f < VD[4] ? 1 : 0),
    f >= ts(38) && f < REW ? 0.35 : 0,
    interpolate(f, [te(271) + 2, RAIO4 - 2, RAIO4, RAIO4 + 1], [0, 0.45, 0.45, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(f, [te(503) + 6, RAION - 2, RAION, RAION + 1], [0, 0.4, 0.4, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );
  const radarA = f >= RADAR && f < ts(221) ? 0.32 + Math.sin(f / 3) * 0.1 : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #5DB8F5 0%, #9FD6FA 45%, #D6EEFF 70%)', fontFamily: F2}}>
      {!clean && <Audio src={staticFile('longo7/mix.wav')} />}
      {base && SetR && f < END && <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}>
        <SetR f={fr} base={base} mode={sh.mode} />
        <Cam f={fr} keys={keys} shake={shake} warm={['sala', 'festa', 'janta', 'cozinha'].includes(sh.set)} />
      </ThreeCanvas>}
      {clean ? null : <>
      {escuro > 0 && <AbsoluteFill style={{background: `rgba(15,15,35,${escuro})`}} />}
      {radarA > 0 && <Vinheta c="#FF2A2A" a={radarA} />}
      <Rebobina f={f} />
      {/* abertura */}
      {f >= ts(20) && f < ts(22) && <Big2 at={ts(20)} top={140} size={230} color={P2.yellow} shadow={P2.magenta}>7 DIAS</Big2>}
      <Stamp at={te(29) - 4} until={ts(30)} x={960} y={140} text="EXPULSO!" color="#E5484D" size={170} r={-6} />
      <Stamp at={ts(33)} until={ts(38)} x={960} y={110} text="INFRAÇÕES: 6/7" color="#E5484D" size={130} r={-5} />
      {/* dia 1 */}
      {f < mk('d1b') && <NameTag2 at={mk('fis1') + 4} x={1180} y={120} title="ELE:" name="FISCAL DA PREFEITURA" size={58} bg={P2.cyan} />}
      <Cartao f={f} at={ts(121)} until={ts(125)} top={110}><div style={{fontSize: 46}}>REGRA Nº 1</div><div style={{fontSize: 92, color: '#E5484D'}}>"TÔ CHEGANDO" = CHEGA</div></Cartao>
      {/* dia 2 */}
      <Termo f={f} />
      <Cartao f={f} at={ts(172)} until={VD[3]} top={110}><div style={{fontSize: 46}}>REGRA Nº 2</div><div style={{fontSize: 92, color: '#E5484D'}}>MÃE TEM RAZÃO</div></Cartao>
      {/* dia 3 */}
      {f >= ts(210) && f < ts(213) && <Big2 at={ts(210)} top={140} size={120} color="#FF4A4A" shadow={P2.yellow}>RADAR DE MÃE ATIVADO</Big2>}
      <Castigo f={f} />
      {/* dia 4 */}
      <Cartao f={f} at={ts(272)} until={ts(278)} top={110}><div style={{fontSize: 46}}>REGRA Nº 4</div><div style={{fontSize: 92, color: '#E5484D'}}>JUROU MENTINDO = RAIO</div></Cartao>
      {f < VD[5] && <NameTag2 at={ts(287)} x={1220} y={130} title="ELA:" name="DONA NEIDE" size={70} bg={P2.yellow} />}
      {/* dia 5 */}
      {f >= ts(318) && f < ts(322) && <Big2 at={ts(318)} top={130} size={190} color={P2.cyan} shadow={P2.ink}>5 ANOS</Big2>}
      <Cartao f={f} at={ts(322) + 4} until={ts(330)} top={90}><div style={{fontSize: 44}}>MANUAL DO MORADOR · CAPA</div><div style={{fontSize: 74, color: '#E5484D'}}>"SÓ MAIS 5 MINUTINHOS"{'\n'}= CONGELA 5 ANOS</div></Cartao>
      <Cartao f={f} at={ts(341)} until={ts(346)} top={110} bg="#DFF4FF"><div style={{fontSize: 96}}>🌐 LEIA ONLINE</div><div style={{fontSize: 40}}>www.manualdacidade.gov</div></Cartao>
      {f < mk('d5c') && <NameTag2 at={mk('jorge') + 4} x={1220} y={120} title="SENHA:" name="SeuJorgeLindo" size={70} bg={P2.yellow} />}
      <Paginas f={f} />
      <Cartao f={f} at={ts(385)} until={ts(395)} top={90} r={2}><div style={{fontSize: 44}}>ÚLTIMA PÁGINA</div><div style={{fontSize: 80, color: '#2E6A8E'}}>JUROU FALANDO A VERDADE{'\n'}= GANHA UM DESEJO</div></Cartao>
      {/* dia 6 */}
      {[INF6].map((a) => <Stamp key={a} at={a - 6} until={a + 24} x={1400} y={420} text="O REFRI ERA DO FISCAL" color="#2E6A8E" size={64} r={6} />)}
      {/* dia 7 */}
      {f >= RAION + 18 && f < mk('desejo') + 30 && <Big2 at={RAION + 18} top={130} size={150} color={P2.yellow} shadow={P2.magenta}>DESEJO LIBERADO</Big2>}
      <Stamp at={MORADOR} until={mk('mae5') - sec(1.6)} x={960} y={130} text="MORADOR OFICIAL" color="#2E6A8E" size={140} r={-5} />
      {INFS.map(([a, n]) => <Stamp key={a} at={a} until={a + 34} x={960} y={300} text={`INFRAÇÃO ${n}/7`} color="#E5484D" size={150} r={-6} />)}
      {[POOF1, PF0, POOF6, POOFF, RAIO4, RA0, RAION, ICE, ICE0].map((a) => <Flash key={a} at={a} f={f} />)}
      <Hud f={f} />
      <VinhetaDia f={f} />
      <Legenda f={f} />
      <Fim f={f} />
      <Grain halftone={0.03} grain={0.05} />
      </>}
    </AbsoluteFill>
  );
};

/** prévia: 1 quadro a cada `step` (pra contact sheet) */
export const L7Preview: React.FC<{step: number; off: number}> = ({step, off}) => {
  const f = useCurrentFrame();
  return <Freeze frame={Math.min(L7_DURATION - 1, off + f * step)}><L7 /></Freeze>;
};

/** capa 16:9: DIA 1 (feliz no ônibus) × DIA 7 (torrado) */
export const CoverL7: React.FC<{l: number; r: number}> = ({l, r}) => {
  const half = (fr: number, side: 0 | 1) => (
    <div style={{position: 'absolute', top: 0, left: side * 960, width: 960, height: 1080, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -480, top: 0, width: 1920, height: 1080}}><Freeze frame={fr}><L7 clean /></Freeze></div>
    </div>
  );
  const tag = (t: string, c: string, x: number, rot: number) => (
    <div style={{position: 'absolute', top: 40, left: x, transform: `rotate(${rot}deg)`, background: c, color: '#fff', fontFamily: F2, fontSize: 92, padding: '4px 34px', borderRadius: 20, border: `8px solid ${P2.ink}`}}>{t}</div>
  );
  return (
    <AbsoluteFill style={{background: '#222'}}>
      {half(l, 0)}{half(r, 1)}
      <div style={{position: 'absolute', left: 950, top: 0, width: 20, height: 1080, background: P2.ink}} />
      {tag('DIA 1', '#2B9FE6', 60, -4)}
      {tag('DIA 7', '#E5484D', 1600, 4)}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40}}>
        <div style={{fontFamily: F2, fontSize: 250, lineHeight: 0.9, color: P2.yellow, WebkitTextStroke: `26px ${P2.ink}`, paintOrder: 'stroke fill', textShadow: `14px 18px 0 ${P2.magenta}`, transform: 'rotate(-3deg)'}}>7 DIAS</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 30, top: 640, transform: 'rotate(-6deg)', border: '12px solid #E5484D', borderRadius: 22, padding: '0 26px', fontSize: 78, fontFamily: F2, color: '#E5484D', background: 'rgba(255,255,255,0.94)', filter: stickerFx(5), whiteSpace: 'nowrap'}}>INFRAÇÕES: 6/7</div>
      <Grain />
    </AbsoluteFill>
  );
};
