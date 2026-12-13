import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { MoonToSunIcon, PitHazardIcon } from '../components/VectorIcons';

interface SceneProps {
  vertical?: boolean;
  durationFrames: number;
}

const ROUTE_DOTS = [
  { x: 180, y: 490 },
  { x: 310, y: 448 },
  { x: 450, y: 416 },
  { x: 590, y: 400 },
  { x: 730, y: 408 },
  { x: 870, y: 432 },
  { x: 1010, y: 452 },
  { x: 1150, y: 446 },
  { x: 1290, y: 415 },
  { x: 1430, y: 378 },
];

export const Scene2ChangeAppears: React.FC<SceneProps> = ({ vertical = false, durationFrames }) => {
  const frame = useCurrentFrame();

  const shiftProgress = interpolate(frame, [6, Math.max(24, durationFrames * 0.68)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const pitOpacity = interpolate(frame, [Math.max(12, durationFrames * 0.35), Math.max(28, durationFrames * 0.65)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const pitScale = interpolate(frame, [Math.max(12, durationFrames * 0.35), Math.max(30, durationFrames * 0.72)], [0.65, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.3)),
  });

  const titleOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const ringPulse = 1 + 0.16 * Math.sin(frame * 0.22);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Subtle overnight dawn gradient wash */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${vertical ? '50% 24%' : '76% 24%'}, rgba(245, 166, 35, ${
            0.14 * shiftProgress
          }) 0%, rgba(10, 16, 32, 0) 58%)`,
        }}
      />

      {/* Top-down path + pit fading onto the path */}
      <svg
        viewBox="0 0 1600 820"
        style={{
          position: 'absolute',
          left: vertical ? -120 : 160,
          top: vertical ? 510 : 140,
          width: vertical ? 1320 : 1600,
          height: vertical ? 720 : 820,
        }}
        fill="none"
      >
        <path
          d="M 140 510 Q 520 350 870 432 T 1460 370"
          stroke="rgba(245, 247, 250, 0.08)"
          strokeWidth="120"
          strokeLinecap="round"
        />
        <path
          d="M 140 510 Q 520 350 870 432 T 1460 370"
          stroke="rgba(245, 247, 250, 0.45)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {ROUTE_DOTS.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r="8" fill={COLORS.dotMuted} />
        ))}

        {/* Pit appearing on the path at dot 6 position (x=1010, y=452) */}
        <g
          opacity={pitOpacity}
          transform={`translate(1010, 452) scale(${pitScale}) translate(-32, -32)`}
        >
          <circle cx="32" cy="32" r={36 * ringPulse} fill={COLORS.amberSoft} opacity={0.8} />
          <PitHazardIcon size={64} glow={false} />
        </g>
      </svg>

      {/* Overnight Moon-to-Sun Transition */}
      <div
        style={{
          position: 'absolute',
          top: vertical ? 350 : 120,
          right: vertical ? undefined : 150,
          left: vertical ? 64 : undefined,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          backgroundColor: COLORS.bgElevated,
          border: `1.5px solid ${COLORS.borderSubtle}`,
          borderRadius: 24,
          padding: '14px 26px',
        }}
      >
        <MoonToSunIcon progress={shiftProgress} size={vertical ? 92 : 96} />
        <div style={{ color: COLORS.textMuted, fontSize: vertical ? 30 : 26, fontWeight: 600 }}>
          {shiftProgress < 0.5 ? 'Overnight' : 'Next morning'}
        </div>
      </div>

      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: vertical ? 185 : 120,
          left: vertical ? 64 : 120,
          right: vertical ? 64 : 460,
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            color: COLORS.amber,
            fontSize: vertical ? 28 : 24,
            fontWeight: 700,
            marginBottom: 14,
            letterSpacing: '0.03em',
            textTransform: 'uppercase',
          }}
        >
          Overnight shift
        </div>
        <div
          style={{
            color: COLORS.text,
            fontSize: vertical ? 72 : 76,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
          }}
        >
          Then something changes.
        </div>
      </div>
    </AbsoluteFill>
  );
};
