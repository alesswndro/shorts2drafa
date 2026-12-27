// Porsche 911 (992) do vídeo: carrega o GLB, separa rodas e capô, e monta as versões sólida (sem marca), em vidro e revelada.
import {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const EIXO = V(0, 0.354, -1.203); // centro das rodas de trás
export const EIXO_D = V(0, 0.342, 1.233); // centro das rodas da frente
export const PM = V(0, 0.36, -1.63); // centro do motor: inteiro atrás do eixo

type U = Record<'uW' | 'uF' | 'uB' | 'uE' | 'uS', {value: number}>;
// vidro do RX-7, com a varredura ao contrário: vira vidro o que está atrás (z < uW) e some no escuro perto da cabine
const matVidro = (u: U, forca: number) => new THREE.ShaderMaterial({
  uniforms: {...u, uK: {value: forca}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP=w.xyz; vec3 n=mat3(modelMatrix)*normal; vN=n/max(length(n),1e-6); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uW,uF,uB,uK,uS; varying vec3 vN; varying vec3 vP;
    void main(){ if(vP.z>uW) discard;
      vec3 V=normalize(cameraPosition-vP), N=vN/max(length(vN),1e-4);
      float f=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.6);
      vec3 r=reflect(-V,N*sign(dot(V,N)));
      float brilho=smoothstep(.93,.995,r.y)*.10;
      float borda=exp(-max(uW-vP.z,0.)*26.)*uB;
      float some=1.-uS*smoothstep(-1.05,-.5,vP.z);
      vec3 c=vec3(.50,.68,.88)*(f*.5+.010+brilho)*uK*uF*some + vec3(.75,.88,1.)*borda*.55*uK;
      gl_FragColor=vec4(c,1.); }`,
});

// tira as ilhas de triângulos do letreiro traseiro (marca e versão), que entregariam o carro antes da revelação
const semLetreiro = (m: THREE.Mesh) => {
  const g = m.geometry.clone(), p = g.attributes.position, ix = g.index!.array, v = V(0, 0, 0), pai: number[] = [], chave = new Map<string, number>(), pts: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) {
    const q = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).clone(), k = q.toArray().map((x) => Math.round(x * 1e5)).join(); pts.push(q);
    if (!chave.has(k)) chave.set(k, i); pai.push(chave.get(k)!);
  }
  const raiz = (i: number) => {while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i;};
  for (let i = 0; i < ix.length; i += 3) {pai[raiz(ix[i + 1])] = raiz(ix[i]); pai[raiz(ix[i + 2])] = raiz(ix[i]);}
  const cx = new Map<number, THREE.Box3>();
  pts.forEach((q, i) => {const k = raiz(i); if (!cx.has(k)) cx.set(k, new THREE.Box3()); cx.get(k)!.expandByPoint(q);});
  const letra = (i: number) => {const b = cx.get(raiz(i))!; return b.min.x > -0.27 && b.max.x < 0.27 && b.min.y > 0.68 && b.max.y < 0.77 && b.max.z < -1.94;};
  const fica: number[] = []; for (let i = 0; i < ix.length; i += 3) if (!letra(ix[i])) fica.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setIndex(fica); m.geometry = g;
};
// alisa o rebaixo em forma de escudo do capô (lugar do emblema)
const semEscudo = (m: THREE.Mesh) => {
  const y = (z: number) => new THREE.Raycaster(V(0, 3, z), V(0, -1, 0)).intersectObject(m)[0], a = y(1.985), b = y(2.115); if (!a || !b) return;
  const g = m.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, inv = m.matrixWorld.clone().invert(), q = V(0, 0, 0);
  const nm = V(0, b.point.z - a.point.z, a.point.y - b.point.y).normalize().transformDirection(inv);
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
    if (Math.abs(q.x) > 0.045 || q.z < 1.99 || q.z > 2.11) continue;
    q.y = a.point.y + ((b.point.y - a.point.y) * (q.z - a.point.z)) / (b.point.z - a.point.z); q.applyMatrix4(inv);
    p.setXYZ(i, q.x, q.y, q.z); n.setXYZ(i, nm.x, nm.y, nm.z);
  }
  m.geometry = g;
};
/** separa em grupos o que se mexe: Roda_T1, Roda_T-1, Roda_D1, Roda_D-1 (giram em X) e Capo (dobradiça junto do para-brisa) */
const articula = (raiz: THREE.Group) => {
  raiz.updateMatrixWorld(true);
  const pivo = (n: string, p: THREE.Vector3) => {const g = new THREE.Group(); g.name = n; g.position.copy(p); raiz.add(g); g.updateMatrixWorld(true); return g;};
  const rodas = [1, -1].flatMap((s) => [pivo('Roda_T' + s, V(s * 0.76, EIXO.y, EIXO.z)), pivo('Roda_D' + s, V(s * 0.76, EIXO_D.y, EIXO_D.z))]);
  const malhas: THREE.Mesh[] = []; raiz.traverse((o) => {if ((o as THREE.Mesh).isMesh) malhas.push(o as THREE.Mesh);});
  const caixa = (m: THREE.Object3D) => new THREE.Box3().setFromObject(m);
  const chapa = malhas.find((m) => /FrontHood00_vpnt/.test(m.name))!, bc = caixa(chapa), capo = pivo('Capo', V(0, bc.max.y - 0.02, bc.min.z + 0.02));
  malhas.forEach((m) => {
    if (/Wheel1B|BL_RIM|vwhl/.test((m.material as THREE.Material).name)) {
      const k = caixa(m).getCenter(V(0, 0, 0)); rodas.find((r) => r.position.x * k.x > 0 && r.position.z * k.z > 0)!.attach(m);
    } else if (/FrontHood00/.test(m.name)) capo.attach(m);
  });
  return raiz;
};
const RODA = /Wheel1B|BL_RIM|CALIP|vwhl/;
export const useCarro911 = () => {
  const [cena, setCena] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender('911-992.glb', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    new GLTFLoader().load(staticFile('p911/911-992.glb'), (g) => {
      const r = g.scene as THREE.Group; r.updateMatrixWorld(true);
      let b = new THREE.Box3().setFromObject(r); r.scale.multiplyScalar(4.52 / (b.max.z - b.min.z)); r.updateMatrixWorld(true);
      b = new THREE.Box3().setFromObject(r); r.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
      const raiz = new THREE.Group(); raiz.add(r); raiz.updateMatrixWorld(true);
      setCena(articula(raiz)); continueRender(h);
    }, undefined, (e) => {throw e;});
  }, [h]);
  return useMemo(() => {
    if (!cena) return null;
    const corte = new THREE.Plane(V(0, 0, 1), 10); // mantém z > −constant
    const u: U = {uW: {value: -10}, uF: {value: 1}, uB: {value: 0}, uE: {value: 0}, uS: {value: 1}};
    // a parte da frente do carro mergulha no escuro (uE = 1): a silhueta não entrega o modelo
    const escurece = (m: THREE.Material, roda: boolean, neutro = false) => {
      m.onBeforeCompile = (s) => {
        s.uniforms.uE = u.uE; s.uniforms.uW = u.uW;
        if (neutro) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float cMin=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)),cMax=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)); diffuseColor.rgb=mix(vec3(cMin),diffuseColor.rgb,smoothstep(.06,.2,cMax));'); // plástico preto sem o azulado da textura
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZm;').replace('#include <project_vertex>', '#include <project_vertex>\nvZm=(modelMatrix*vec4(transformed,1.)).z;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZm; uniform float uE,uW;').replace('#include <opaque_fragment>', `outgoingLight*=mix(1.,${roda ? '1.-smoothstep(-.9,-.5,vZm)' : '(1.-smoothstep(uW+.05,uW+.75,vZm))*(1.-smoothstep(-.9,-.5,vZm))'},uE);\n#include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => (roda ? 'roda' : 'lata') + neutro;
      return m;
    };
    const feito = new Map<string, THREE.Material>(), P = THREE.MeshPhysicalMaterial;
    const solidoDe = (o: THREE.MeshStandardMaterial) => {
      if (feito.has(o.name)) return feito.get(o.name)!;
      let m: THREE.Material;
      if (o.name.startsWith('car_vpnt')) m = new P({color: '#f2b200', metalness: 0.0, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide});
      else if (o.name.startsWith('car_vgla')) m = new P({color: '#07090b', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1, side: THREE.DoubleSide});
      else m = o.clone();
      if (!RODA.test(o.name)) m.clippingPlanes = [corte];
      feito.set(o.name, escurece(m, RODA.test(o.name), o.name.startsWith('car_vstd'))); return m;
    };
    const k = (n: string) => n.startsWith('car_vpnt') ? 1 : n.startsWith('car_vgla') ? 0.45 : n.startsWith('car_vlgt') ? 0.4 : n.includes('Interior') ? 0.1 : n.includes('Engine') ? 0.12 : n.startsWith('standardSurface') ? 0.15 : 0.22;
    const vid = new Map<number, THREE.Material>();
    const solido = cena.clone(true), revelado = cena.clone(true), vidro = cena.clone(true), fora: THREE.Object3D[] = [];
    solido.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) m.material = solidoDe(m.material as THREE.MeshStandardMaterial);});
    revelado.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) m.material = solidoDe(m.material as THREE.MeshStandardMaterial);});
    vidro.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const n = (m.material as THREE.Material).name;
      if (RODA.test(n)) {fora.push(m); return;}
      const f = k(n); if (!vid.has(f)) vid.set(f, matVidro(u, f)); m.material = vid.get(f)!; m.renderOrder = 5;
    });
    fora.forEach((o) => o.removeFromParent());
    // versão "adivinha": sem letreiro, sem emblema no capô e com tampa lisa nos cubos
    [solido, vidro].forEach((r) => {
      r.updateMatrixWorld(true); const some: THREE.Object3D[] = [];
      r.traverse((o) => {const m = o as THREE.Mesh; if (!m.isMesh) return; if (/RearBumper00_vstd2_RES0RES0/.test(m.name)) semLetreiro(m); if (/FrontHood00_vpnt/.test(m.name)) semEscudo(m); if (/FrontHood00_vstd/.test(m.name)) some.push(m);});
      some.forEach((o) => o.removeFromParent());
    });
    const preto = escurece(new P({color: '#0b0c0d', roughness: 0.35, metalness: 0.5, clearcoat: 0.6}), true), disco = new THREE.CylinderGeometry(0.036, 0.038, 0.008, 48).rotateZ(Math.PI / 2);
    [1, -1].forEach((s) => ['T', 'D'].forEach((e) => {
      const r = solido.getObjectByName('Roda_' + e + s)!, hit = new THREE.Raycaster(V(s * 2, r.position.y, r.position.z), V(-s, 0, 0)).intersectObject(r, true)[0];
      const d = new THREE.Mesh(disco, preto); d.position.x = hit.point.x + s * 0.003 - r.position.x; r.add(d);
    }));
    return {solido, vidro, revelado, solidoR: solido.clone(true), vidroR: vidro.clone(true), reveladoR: revelado.clone(true), corte, u, luzes: feito.get('car_vlgt_911992Carrera4S') as THREE.MeshStandardMaterial, pinca: feito.get('CALIP_COLOR') as THREE.MeshStandardMaterial, pincaCor: (feito.get('CALIP_COLOR') as THREE.MeshStandardMaterial).color.clone()};
  }, [cena]);
};
export type Carro = NonNullable<ReturnType<typeof useCarro911>>;
