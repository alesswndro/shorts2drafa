import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, BrightnessContrast, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {CamRig} from '../blocky/cidade';

/** fonte SF Pro Display (Bold/Medium) carregada antes do render */
export const SF = 'SFPro';
let fontP: Promise<unknown> | null = null;
export const useSF = () => {
  const [h] = useState(() => delayRender('fonte SF Pro'));
  useEffect(() => {
    fontP ??= Promise.all([
      new FontFace(SF, `url(${staticFile('rx7/SFProDisplay-Bold.otf')})`, {weight: '700'}).load(),
      new FontFace(SF, `url(${staticFile('rx7/SFProDisplay-Medium.otf')})`, {weight: '500'}).load(),
    ]).then((fs) => fs.forEach((f) => document.fonts.add(f as FontFace)));
    fontP.then(() => continueRender(h), () => continueRender(h));
  }, [h]);
};

/** modelo do RX-7: normalizado pra 4.3 de comprimento, centrado, roda no chão, frente para +Z */
let carP: Promise<THREE.Group> | null = null;
export const useRX7 = () => {
  const [g, setG] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender('carregando RX-7'));
  useEffect(() => {
    carP ??= new GLTFLoader().loadAsync(staticFile('rx7/rx7-fd.glb')).then((gl) => {
      const s = gl.scene; s.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(s); const sz = box.getSize(new THREE.Vector3());
      const long = Math.max(sz.x, sz.z); const k = 4.3 / long;
      const wrap = new THREE.Group(); const inner = new THREE.Group(); inner.add(s); wrap.add(inner);
      const c = box.getCenter(new THREE.Vector3());
      s.position.set(-c.x, -box.min.y, -c.z);
      if (sz.x > sz.z) inner.rotation.y = Math.PI / 2;
      wrap.scale.setScalar(k);
      s.traverse((o: any) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m: any) => {
          // vidro com transmission estoura no render por software: troca por vidro transparente simples
          // prata, igual ao vídeo (Teste.tsx)
          if (m.name === 'Car_body') { m.color = new THREE.Color('#a9afb6'); m.metalness = 0.88; m.roughness = 0.3; m.clearcoat = 1; m.clearcoatRoughness = 0.04; }
          // pneu sem o letreiro laranja (mesmo truque do vídeo: cor saturada da textura vira preto)
          if (m.name === 'wheel') m.onBeforeCompile = (sh: any) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
            float sat=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018),smoothstep(.04,.16,sat));`); };
          if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = 0.35; m.roughness = 0.05; m.metalness = 0.1; m.depthWrite = false; }
        });
      });
      return wrap;
    });
    carP.then((w) => { setG(w); continueRender(h); }, (e) => { console.error(e); continueRender(h); });
  }, [h]);
  return g;
};

const Env: React.FC<{i?: number}> = ({i = 0.55}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = i;
  }, [gl, scene, i]);
  return null;
};

/** estúdio escuro: chão fosco (chão brilhante refletia a luz de trás como um clarão), luz de cima, contorno frio atrás, quente do lado */
export const Estudio: React.FC = () => <>
  <color attach="background" args={['#07080B']} />
  <fog attach="fog" args={['#07080B', 9, 22]} />
  <Env />
  <ambientLight intensity={0.08} />
  <spotLight position={[0, 8, 0.5]} angle={0.5} penumbra={1} intensity={2.2} decay={0} color="#FFFFFF" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
  <directionalLight position={[-5, 7, -7]} intensity={2.4} color="#7FB2FF" />
  <directionalLight position={[6, 5, -4]} intensity={1.2} color="#FFB07A" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <circleGeometry args={[30, 64]} />
    <meshStandardMaterial color="#0E0F13" roughness={0.9} metalness={0} envMapIntensity={0.05} />
  </mesh>
</>;

/** capa alternativa: RX-7 prata inteiro no estúdio (a principal, com raio-x, está em RX7.tsx) */
export const CoverRX7Estudio: React.FC<{h: number}> = ({h}) => {
  const tall = h >= 1920;
  useSF();
  const car = useRX7();
  return (
    <AbsoluteFill style={{background: '#07080B', overflow: 'hidden', fontFamily: SF}}>
      {car && <ThreeCanvas width={1080} height={h} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0}}>
        <Estudio />
        <primitive object={car} rotation={[0, 0.12, 0]} />
        <CamRig pos={tall ? [5.0, 1.2, 6.9] : [4.6, 1.2, 6.4]} look={[-0.35, tall ? 1.2 : 0.85, 0]} fov={tall ? 44 : 36} />
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.35} luminanceThreshold={0.8} />
          <BrightnessContrast contrast={0.1} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      </ThreeCanvas>}
      {/* degradê pra leitura do título */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,8,11,0.92) 0%, rgba(7,8,11,0.55) 26%, rgba(7,8,11,0) 44%)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: tall ? 190 : 80}}>
        <div style={{fontWeight: 500, fontSize: 40, letterSpacing: 10, color: '#9AA3B2'}}>MAZDA RX-7 · MOTOR 13B</div>
        <div style={{marginTop: 22, fontWeight: 700, fontSize: tall ? 128 : 116, lineHeight: 0.98, letterSpacing: -3, color: '#FFFFFF', textAlign: 'center'}}>
          Esse motor<br />não tem <span style={{color: '#FF5A36'}}>pistão.</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(7,8,11,0.95) 0%, rgba(7,8,11,0.6) 16%, rgba(7,8,11,0) 32%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: tall ? 230 : 90, textAlign: 'center', fontWeight: 500, fontSize: tall ? 54 : 48, color: '#C9D0DB'}}>
        …e passa dos <span style={{fontWeight: 700, color: '#FFFFFF'}}>8 mil giros</span>
      </div>
    </AbsoluteFill>
  );
};
