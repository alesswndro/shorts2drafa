import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {R6, useR6} from './r6';
import {Luz, CamRig} from './cidade';
import {Hair, HairStyle} from './cabelos';

const L: [HairStyle, string, string, string][] = [
  ['curto', '#2A1E1A', '#C68B5E', '#3DBF6B'], ['topete', '#1A1414', '#8A5634', '#FF8A3D'], ['blackpower', '#1E1512', '#6B4226', '#FFD23F'],
  ['coque', '#3A2418', '#B97A50', '#B5446E'], ['longo', '#5A2E1E', '#E2B48A', '#E86F9E'], ['cachos', '#7A3E2A', '#C68B5E', '#7FB3FF'],
  ['careca', '#C9C9D1', '#E8A87C', '#FFFFFF'], ['moicano', '#1A1414', '#F2C9A0', '#2B2733'], ['bone', '#2A1E1A', '#C68B5E', '#FFD23F'],
];
export const PoseTest: React.FC<{i?: number}> = ({i: only = 0}) => {
  const {width, height} = useVideoConfig();
  const base = useR6();
  return (
    <AbsoluteFill style={{background: '#CFE6F2'}}>
      {base && (
        <ThreeCanvas width={width} height={height} shadows gl={{toneMapping: THREE.ACESFilmicToneMapping}}>
          <CamRig pos={[0.9, 2.75, 3.6]} look={[0, 2.35, 0]} fov={30} />
          <Luz sun={[6, 10, 12]} />
          {L.filter((_, i) => i === only).map(([st, hc, sk, sh], i) => (
            <R6 key={st} base={base} position={[0, 0, 0]} rotation={[0, 0, 0]} expr="feliz" look={{skin: sk, shirt: sh, pants: '#2C3E66'}}>
              <Hair style={st} c={hc} c2={st === 'moicano' ? '#FF3D8B' : st === 'bone' ? '#2B9FE6' : '#FFD23F'} />
            </R6>
          ))}
        </ThreeCanvas>
      )}
      <div style={{position: 'absolute', left: 40, top: 40, fontSize: 90, background: '#fff', padding: '0 20px'}}>{L[only][0]}</div>
    </AbsoluteFill>
  );
};
