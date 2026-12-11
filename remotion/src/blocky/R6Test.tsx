import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {R6, Expr, useR6} from './r6';

const EXPRS: Expr[] = ['normal', 'feliz', 'bravo', 'susto', 'triste', 'desconfiado', 'dor', 'grito'];

export const R6Test: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const base = useR6();
  const e = EXPRS[Math.floor(f / 15) % EXPRS.length];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#7FB6DE,#CFE6F2)'}}>
      {base && (
        <ThreeCanvas width={width} height={height} shadows camera={{fov: 35, position: [0, 3, 13]}} onCreated={({camera}) => camera.lookAt(0, 2.4, 0)}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 8, 6]} intensity={1.6} castShadow />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#7FB069" /></mesh>
          <R6 base={base} position={[-1.6, 0, 0]} rotation={[0, 0.4, 0]} expr={e} look={{skin: '#F2C14E', shirt: '#2B9FE6', pants: '#2C3E66'}} pose={{walk: 1}} />
          <R6 base={base} position={[1.6, 0, 0]} rotation={[0, -0.4, 0]} expr="bravo" look={{skin: '#8A5634', shirt: '#E86F9E', pants: '#6A4C93', sleeves: true}} pose={{armR: [0, 0, -2.4]}} />
        </ThreeCanvas>
      )}
      <div style={{position: 'absolute', top: 40, left: 40, fontSize: 30, background: '#fff'}}>{String((window as any).R6ERR ?? '')}</div>
    </AbsoluteFill>
  );
};
