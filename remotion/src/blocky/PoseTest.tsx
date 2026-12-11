import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {useR6} from './r6';
export const PoseTest: React.FC = () => {
  const base = useR6();
  const lines: string[] = [];
  if (base) {
    base.updateMatrixWorld(true);
    const all = new THREE.Box3().setFromObject(base, true); const s = 2.8 / (all.max.y - all.min.y);
    const f = (b: THREE.Box3) => [b.min, b.max].map((v) => v.clone().sub(new THREE.Vector3(0, all.min.y, 0)).multiplyScalar(s).toArray().map((n) => n.toFixed(2)).join(',')).join(' .. ');
    lines.push('all ' + f(all));
    base.traverse((o: any) => { if (o.isSkinnedMesh) lines.push(o.material.name + ' ' + f(new THREE.Box3().setFromObject(o, true))); });
  }
  return <AbsoluteFill style={{background: '#fff', fontSize: 30, padding: 20, fontFamily: 'monospace', whiteSpace: 'pre-wrap'}}>{lines.join('\n')}</AbsoluteFill>;
};
