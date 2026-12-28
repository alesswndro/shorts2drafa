// Peças em comum entre a prévia e o vídeo: o motor pronto e o lugar dele dentro do carro.
import React from 'react';
import {CARROS} from './carros';
import {Estado} from './motor';

export const PRONTO = (ang: number, extra: Partial<Estado> = {}): Estado => ({ang, bloco: 1, vira: 1, pistoes: 1, cab: 1, coman: 1, corrente: 1, inj: 1, turbo: 1, blocoVidro: 0, cabVidro: 0, quente: 0, ...extra});
/** Transversal (Golf, Jetta, Tiguan, A3): escape e turbo virados pro corta-fogo, corrente no lado direito do carro. Ao comprido no Macan: corrente na frente. */
export const MotorNoCarro: React.FC<{d: (typeof CARROS)[number]; children: React.ReactNode}> = ({d, children}) => (
  <group position={d.motor} rotation={[0, d.longit ? Math.PI / 2 : 0, 0]}><group scale={[1, 1, -1]}>{children}</group></group>
);
