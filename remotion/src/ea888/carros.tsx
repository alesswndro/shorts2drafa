// Os 5 carros do EA888: carrega os GLBs, põe em metros (frente em +Z, rodas no chão) e mostra em raio-x (o Macan termina em pintura sólida).
// O carro fica parado na origem e quem dá a volta é a câmera, junto com os reflexos do estúdio: na tela, é o carro girando.
import {useEffect, useMemo, useState} from 'react'; // raio-x padronizado: mesmo vidro e mesmo contorno azul nos cinco
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

type Caixa = [number, number, number, number, number, number]; // x0, x1, y0, y1, z0, z1
export type Def = {
  nome: string; arq: string; comp: number; // comprimento real (m)
  vira?: boolean; // modelo veio de costas
  gira?: number; // modelo veio torto: ângulo (graus) que endireita
  lata: RegExp; cor: string; vidro: RegExp; some?: RegExp; // materiais: pintura, vidros e o que não aparece
  eixo: number; motor: [number, number, number]; longit?: boolean; // eixo da frente (z); centro do virabrequim; Macan = motor ao comprido
  apaga?: Caixa; // placa com nome do autor: vira preto liso
  dentro?: RegExp; // interior e chassi: fora do raio-x, pra não embolar
  tira?: Caixa; tiraMat?: RegExp; // emblema que não pode aparecer
};
export const CARROS: Def[] = [
  {nome: 'Volkswagen Golf GTI', arq: 'golf', comp: 4.27, lata: /Paint_Color/, cor: '#a9afb6', vidro: /^$/, eixo: 1.29, motor: [0, 0.38, 1.36], apaga: [-0.31, 0.35, 0.395, 0.512, 1.9, 2.3]},
  {nome: 'Volkswagen Jetta GLI', arq: 'jetta', comp: 4.74, vira: true, lata: /Gris_Franela/, cor: '#8fa3b4', vidro: /Windows_|Glass_Clear/, eixo: 1.5, motor: [0, 0.38, 1.58]},
  {nome: 'Volkswagen Tiguan R', arq: 'tiguan', comp: 4.51, lata: /^body$/, cor: '#123a8c', vidro: /glass/, eixo: 1.45, motor: [0, 0.46, 1.52]},
  {nome: 'Audi A3', arq: 'a3', comp: 4.5, vira: true, lata: /car_paint/, cor: '#a80f14', vidro: /wind_screen|light_cover/, some: /^plate$/, eixo: 1.36, motor: [0, 0.38, 1.44]},
  {nome: 'Porsche Macan', arq: 'macan', comp: 4.7, lata: /COLOR13/, cor: '#a9afb6', vidro: /GLASS5|GLAS_LIGHTS/, eixo: 1.5, motor: [0, 0.46, 1.5], longit: true, dentro: /CUERO|TELA|SEAT|CHASSIS|CARBON|LEAHT|AZUL|COSTURAS|OTRO|RADIATOR|Hood_ASG|ROJO|PLAS_WHI|ALGO/,
    tira: [-0.16, -0.021, 0.92, 1.0, -2.5, -1.8], tiraMat: /BADGES|CHROME|ALUM/}, // só o "turbo" de "Macan turbo": o Turbo é V6, o EA888 é o de entrada,
];

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const COMUM = `varying vec3 vMu; uniform float uW, uEx;
  bool naRoda(){ return abs(vMu.x)>.5 && length(vec2(vMu.y-.335, vMu.z-uEx))<.36; }
  bool noCofre(){ return vMu.z>uW; }`;
const cx = (c: Caixa) => `(vMu.x>${c[0].toFixed(3)}&&vMu.x<${c[1].toFixed(3)}&&vMu.y>${c[2].toFixed(3)}&&vMu.y<${c[3].toFixed(3)}&&vMu.z>${c[4].toFixed(3)}&&vMu.z<${c[5].toFixed(3)})`;
type U = Record<'uW' | 'uEx' | 'uF' | 'uB', {value: number}>;

const monta = (cena: THREE.Group, d: Def) => {
  const u: U = {uW: {value: 99}, uEx: {value: d.eixo}, uF: {value: 1}, uB: {value: 0}};
  const feito = new Map<THREE.Material, THREE.Material>();
  const solidoDe = (o: THREE.MeshStandardMaterial) => {
    if (feito.has(o)) return feito.get(o)!;
    const P = THREE.MeshPhysicalMaterial;
    let m: THREE.Material;
    if (d.lata.test(o.name)) m = new P({color: d.cor, metalness: 0.55, roughness: 0.33, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide});
    else if (d.vidro.test(o.name)) m = new P({color: '#07090b', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, side: THREE.DoubleSide});
    else {m = o.clone(); if ((m as THREE.MeshPhysicalMaterial).transmission) (m as THREE.MeshPhysicalMaterial).transmission = 0;}
    const pint = d.lata.test(o.name), tira = d.tira && d.tiraMat?.test(o.name) ? `if(${cx(d.tira)}) discard;` : '';
    m.onBeforeCompile = (s) => {
      s.uniforms.uW = u.uW; s.uniforms.uEx = u.uEx;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <project_vertex>', '#include <project_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMUM}`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif(noCofre()) discard; ${tira}`)
        .replace('#include <opaque_fragment>', `${d.apaga ? `if(${cx(d.apaga)}) outgoingLight=vec3(.004);` : ''}\n\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => d.arq + (tira ? 'T' : '') + pint;
    feito.set(o, m); return m;
  };
  // vidro do raio-x: contorno azul frio nas bordas e um traço claro na linha da varredura
  const vid = new Map<number, THREE.Material>();
  const vidroDe = (k: number) => {
    if (!vid.has(k)) vid.set(k, new THREE.ShaderMaterial({
      uniforms: {...u, uK: {value: k}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vMu; varying vec3 vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vMu=w.xyz; vec3 n=mat3(modelMatrix)*normal; vN=n/max(length(n),1e-6); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `${COMUM} uniform float uF,uB,uK; varying vec3 vN;
        void main(){ if(!noCofre()) discard;
          vec3 V=normalize(cameraPosition-vMu), N=vN/max(length(vN),1e-4);
          float f=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.6)*(naRoda()?max(1.,.42/uK):1.), borda=exp(-(vMu.z-uW)*26.)*uB;
          vec3 c=vec3(.30,.55,1.)*(f*.6+.012)*uK*uF + vec3(.75,.88,1.)*borda*.5*uK;
          gl_FragColor=vec4(c,1.); }`,
    }));
    return vid.get(k)!;
  };
  const solido = cena.clone(true), vidro = cena.clone(true), fora: THREE.Object3D[] = [];
  solido.traverse((o) => {const m = o as THREE.Mesh; if (!m.isMesh) return; const n = (m.material as THREE.Material).name; if (d.some?.test(n)) fora.push(m); m.material = solidoDe(m.material as THREE.MeshStandardMaterial);});
  vidro.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; const n = (m.material as THREE.Material).name;
    if (d.some?.test(n) || d.dentro?.test(n)) {fora.push(m); return;}
    m.material = vidroDe(d.lata.test(n) ? 1 : 0.16); m.renderOrder = 5;
  });
  fora.forEach((o) => o.removeFromParent());
  return {solido, vidro, u, d};
};
export type Carro = ReturnType<typeof monta>;

/** carrega os carros pedidos; devolve null enquanto não chegaram */
export const useCarros = (quais: number[], lista: Def[] = CARROS, pasta = 'ea888/carros') => {
  const [cs, setC] = useState<(THREE.Group)[] | null>(null);
  const [h] = useState(() => (quais.length ? delayRender('carros do EA888', {timeoutInMilliseconds: 240000}) : null));
  useEffect(() => {
    if (h === null) return;
    Promise.all(quais.map(async (i) => {
      const d = lista[i], r = (await new GLTFLoader().loadAsync(staticFile(`${pasta}/${d.arq}.glb`))).scene as THREE.Group;
      r.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh && !m.geometry.attributes.normal) m.geometry.computeVertexNormals();});
      const g = new THREE.Group(); g.rotation.y = (d.vira ? Math.PI : 0) + ((d.gira ?? 0) * Math.PI) / 180; g.add(r); g.updateMatrixWorld(true);
      let b = new THREE.Box3().setFromObject(g); g.scale.setScalar(d.comp / (b.max.z - b.min.z)); g.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(g); const k = b.getCenter(V3(0, 0, 0)); g.position.set(-k.x, -b.min.y, -k.z);
      const raiz = new THREE.Group(); raiz.add(g); raiz.updateMatrixWorld(true); return raiz;
    })).then((v) => {setC(v); continueRender(h);});
  }, [h]);
  return useMemo(() => cs && cs.map((c, k) => monta(c, lista[quais[k]])), [cs]);
};
/** 0 = pintura sólida, 1 = carro inteiro em vidro (no meio, a linha da varredura passa da traseira pra frente) */
export const abre = (c: Carro, k: number, brilho = 1) => {
  const nariz = c.d.comp / 2 + 0.05, fim = -nariz;
  c.u.uW.value = k <= 0 ? 99 : k >= 1 ? -99 : nariz + (fim - nariz) * k; c.u.uB.value = k > 0 && k < 1 ? 1 : 0; c.u.uF.value = brilho;
};
