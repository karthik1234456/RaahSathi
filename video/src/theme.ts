import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

export const COLORS = {
  bg: '#0A1020',
  bgElevated: '#121B33',
  bgPanel: '#16213E',
  text: '#F5F7FA',
  textMuted: '#A3B1C6',
  dotMuted: '#4A5A75',
  amber: '#F5A623',
  amberSoft: 'rgba(245, 166, 35, 0.22)',
  red: '#EF4444',
  redBright: '#FF3B30',
  redSoft: 'rgba(239, 68, 68, 0.24)',
  borderSubtle: 'rgba(245, 247, 250, 0.14)',
  captionBg: 'rgba(10, 16, 32, 0.88)',
} as const;

export const FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

export interface SceneTiming {
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface Scene4Timing extends SceneTiming {
  pingSec: number;
  pingFrame: number;
  alertVoiceStartSec: number;
  alertVoiceStartFrame: number;
  alertVoiceEndSec: number;
  stopPulseSec: number;
  stopPulseFrame: number;
}

export interface TimelineData {
  fps: number;
  totalDurationSec: number;
  totalFrames: number;
  speechDurationSec: number;
  scenes: {
    scene1: SceneTiming;
    scene2: SceneTiming;
    scene3: SceneTiming;
    scene4: Scene4Timing;
    scene5: SceneTiming;
  };
}
