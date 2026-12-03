import React from 'react';
import {Composition, Still, staticFile, Img, AbsoluteFill} from 'remotion';
import {Logo} from './Logo';
import {ensureFonts} from './fonts';
import {ExplosionLayer} from './ExplosionLayer';
import {DURATION, FPS} from './timeline';
import {Intro} from './Intro';

const LogoCompare: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill style={{background: '#000', flexDirection: 'row'}}>
      <div style={{width: 960, height: 1080, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Img src={staticFile('ref/logo_t9.png')} style={{width: 848 * 1.1}} />
      </div>
      <div style={{width: 960, height: 1080, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Logo style={{width: 640, height: 'auto'}} />
      </div>
    </AbsoluteFill>
  );
};

const ExpTest: React.FC = () => (
  <AbsoluteFill style={{background: '#0a0b0e'}}>
    <ExplosionLayer />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Still id="LogoCompare" component={LogoCompare} width={1920} height={1080} />
    <Composition id="Intro" component={Intro} width={1920} height={1080} fps={FPS} durationInFrames={DURATION} />
    <Composition id="ExpTest" component={ExpTest} width={1920} height={1080} fps={FPS} durationInFrames={DURATION} />
  </>
);
