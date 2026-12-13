import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import type { Caption } from '@remotion/captions';
import timelineJson from './generated/timeline.json';
import captionsJson from './generated/captions.json';
import { COLORS, type TimelineData } from './theme';
import { CornerLabel } from './components/CornerLabel';
import { WordCaptions } from './components/WordCaptions';
import { Scene1SameStreets } from './scenes/Scene1SameStreets';
import { Scene2ChangeAppears } from './scenes/Scene2ChangeAppears';
import { Scene3StreetMemory } from './scenes/Scene3StreetMemory';
import { Scene4AlertMoment } from './scenes/Scene4AlertMoment';
import { Scene5EndCard } from './scenes/Scene5EndCard';

export type ConceptVideoProps = {
  orientation?: 'landscape' | 'vertical';
};

const timeline = timelineJson as TimelineData;
const captions = captionsJson as Caption[];

export const ConceptVideo: React.FC<ConceptVideoProps> = ({ orientation = 'landscape' }) => {
  const vertical = orientation === 'vertical';
  const { scene1, scene2, scene3, scene4, scene5 } = timeline.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <Audio src={staticFile('audio/final-mix.wav')} />

      <Sequence from={scene1.startFrame} durationInFrames={scene1.endFrame - scene1.startFrame}>
        <Scene1SameStreets vertical={vertical} durationFrames={scene1.endFrame - scene1.startFrame} />
      </Sequence>

      <Sequence from={scene2.startFrame} durationInFrames={scene2.endFrame - scene2.startFrame}>
        <Scene2ChangeAppears vertical={vertical} durationFrames={scene2.endFrame - scene2.startFrame} />
      </Sequence>

      <Sequence from={scene3.startFrame} durationInFrames={scene3.endFrame - scene3.startFrame}>
        <Scene3StreetMemory vertical={vertical} durationFrames={scene3.endFrame - scene3.startFrame} />
      </Sequence>

      <Sequence from={scene4.startFrame} durationInFrames={scene4.endFrame - scene4.startFrame}>
        <Scene4AlertMoment
          vertical={vertical}
          durationFrames={scene4.endFrame - scene4.startFrame}
          pingLocalFrame={scene4.pingFrame - scene4.startFrame}
          alertVoiceLocalFrame={scene4.alertVoiceStartFrame - scene4.startFrame}
          stopLocalFrame={scene4.stopPulseFrame - scene4.startFrame}
        />
      </Sequence>

      <Sequence from={scene5.startFrame} durationInFrames={scene5.endFrame - scene5.startFrame}>
        <Scene5EndCard vertical={vertical} durationFrames={scene5.endFrame - scene5.startFrame} />
      </Sequence>

      <WordCaptions captions={captions} vertical={vertical} />
      <CornerLabel vertical={vertical} />
    </AbsoluteFill>
  );
};
