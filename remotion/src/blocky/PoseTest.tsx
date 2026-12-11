import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {R6, useR6, useAcc} from './r6';
import {Luz, CamRig} from './cidade';

const FIT = {w: 0.8, top: 0.06, color: '#3A2418'};
export const PoseTest: React.FC<{i?: number}> = () => {
  const {width, height} = useVideoConfig();
  const base = useR6();
  const acc = useAcc(['blocky/hair/teste.obj']);
  const obj = acc['blocky/hair/teste.obj'];
  return (
    <AbsoluteFill style={{background: '#CFE6F2'}}>
      {base && obj && (
        <ThreeCanvas width={width} height={height} shadows gl={{toneMapping: THREE.ACESFilmicToneMapping}}>
          <CamRig pos={[0, 2.6, 5.2]} look={[0, 2.3, 0]} fov={30} />
          <Luz sun={[6, 10, 12]} />
          {[[-0.9, 0], [0.9, 0.7]].map(([x, hy]) => (
            <R6 key={x} base={base} hair={{obj, fit: FIT}} position={[x, 0, 0]} expr="feliz" pose={{head: [0, hy, 0.2 * hy]}} look={{skin: '#C68B5E', shirt: '#3DBF6B', pants: '#2C3E66'}} />
          ))}
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
};
