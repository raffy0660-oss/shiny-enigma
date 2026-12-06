import React from 'react';
import {Composition} from 'remotion';
import {Title} from './Title';
import {Byur} from './Byur';
import {Bersambung} from './Bersambung';

const FPS = 24;
export const Root: React.FC = () => (
  <>
    <Composition id="T1" component={Title} width={1080} height={1920} fps={FPS} durationInFrames={58} defaultProps={{tag: 'VIDEO 1', lines: ['PUISI DI DEPAN', 'POHON PISANG']}} />
    <Composition id="T2" component={Title} width={1080} height={1920} fps={FPS} durationInFrames={58} defaultProps={{tag: 'VIDEO 2', lines: ['TUTORIAL', 'MASAK MI']}} />
    <Composition id="T3" component={Title} width={1080} height={1920} fps={FPS} durationInFrames={58} defaultProps={{tag: 'VIDEO 3', lines: ['TEORI KONSPIRASI', 'KERUPUK']}} />
    <Composition id="BYUR" component={Byur} width={1080} height={1920} fps={FPS} durationInFrames={12} />
    <Composition id="BERSAMBUNG" component={Bersambung} width={1080} height={1920} fps={FPS} durationInFrames={120} />
  </>
);
