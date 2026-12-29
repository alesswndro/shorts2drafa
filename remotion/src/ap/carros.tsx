// Os 3 carros do vídeo do AP, sempre em raio-x (mesmo vidro dos carros do EA888). Escort: motor transversal; Voyage e Gol: ao comprido, correia na frente.
import React from 'react';
import {Def, useCarros} from '../ea888/carros';
export const CARROS_AP: Def[] = [
  {nome: 'Ford Escort XR3', arq: 'escort', comp: 4.06, gira: 41.25, lata: /Car_Paint|BMW_Mineral_White/, cor: '#a9afb6', vidro: /windshield|Window_Glass/, some: /Raindrops/, dentro: /Interior|Carbon/, eixo: 1.2, motor: [0.02, 0.4, 1.3]},
  {nome: 'Volkswagen Voyage', arq: 'voyage', comp: 4.06, vira: true, lata: /^body$/, cor: '#a9afb6', vidro: /acetato/, some: /^Materiais\.001$/, dentro: /carpete|volante|radio|Materiais|material$/, eixo: 1.23, motor: [0, 0.4, 1.38], longit: true},
  {nome: 'Volkswagen Gol', arq: 'gol', comp: 3.81, vira: true, lata: /^Body$/, cor: '#a9afb6', vidro: /GlassMat/, dentro: /Seats|Leather|Gray_Cloth|Engine|White_Plastic|Gray_Plastic_Soft/, eixo: 1.18, motor: [0, 0.4, 1.34], longit: true},
];
const TRES = [0, 1, 2];
export const useCarrosAP = () => useCarros(TRES, CARROS_AP, 'ap/carros');
export const MotorNoCarroAP: React.FC<{d: Def; children: React.ReactNode}> = ({d, children}) => <group position={d.motor} rotation={[0, d.longit ? Math.PI / 2 : 0, 0]}>{children}</group>;
