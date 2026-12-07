import React from 'react';
import {AbsoluteFill} from 'remotion';
import {NightStreet, Sedan} from './components/carros';
export const JetaoTest: React.FC = () => (
  <AbsoluteFill>
    <NightStreet sky="day" lights={false} hill={false} />
    <div style={{position: 'absolute', left: 40, top: 300}}><Sedan w={1000} lowered={0} /></div>
    <div style={{position: 'absolute', left: 40, top: 800}}><Sedan w={1000} lowered={1} sticker="JETÃO BENGADOR" /></div>
    <div style={{position: 'absolute', left: 40, top: 1300}}><Sedan w={1000} lowered={1.4} pops /></div>
  </AbsoluteFill>
);
