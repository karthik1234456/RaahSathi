import React from 'react';
import { Composition } from 'remotion';
import timelineJson from './generated/timeline.json';
import { ConceptVideo } from './ConceptVideo';

export const FPS = timelineJson.fps;
export const DURATION_IN_FRAMES = timelineJson.totalFrames;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RaahSathiLandscape"
        component={ConceptVideo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ orientation: 'landscape' as const }}
      />
      <Composition
        id="RaahSathiVertical"
        component={ConceptVideo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ orientation: 'vertical' as const }}
      />
    </>
  );
};
