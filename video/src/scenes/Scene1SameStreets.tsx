import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';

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

export const Scene1SameStreets: React.FC<SceneProps> = ({ vertical = false, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const titleY = interpolate(frame, [0, 22], [24, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const pathReveal = interpolate(frame, [4, Math.min(durationFrames - 10, 52)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const walkerProgress = interpolate(frame, [8, durationFrames - 4], [0.06, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  const walkerIdx = Math.min(ROUTE_DOTS.length - 1, walkerProgress * (ROUTE_DOTS.length - 1));
  const lo = Math.floor(walkerIdx);
  const hi = Math.min(ROUTE_DOTS.length - 1, lo + 1);
  const frac = walkerIdx - lo;
  const walkerX = ROUTE_DOTS[lo].x + (ROUTE_DOTS[hi].x - ROUTE_DOTS[lo].x) * frac;
  const walkerY = ROUTE_DOTS[lo].y + (ROUTE_DOTS[hi].y - ROUTE_DOTS[lo].y) * frac;

  const pulse = 0.75 + 0.25 * Math.sin((frame / fps) * Math.PI * 2);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        opacity: enterOpacity,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Top-down glowing street path SVG */}
      <svg
        viewBox="0 0 1600 820"
        style={{
          position: 'absolute',
          left: vertical ? -120 : 160,
          top: vertical ? 470 : 140,
          width: vertical ? 1320 : 1600,
          height: vertical ? 720 : 820,
        }}
        fill="none"
      >
        <defs>
          <filter id="pathGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle road corridor edges (flat vector) */}
        <path
          d="M 140 510 Q 520 350 870 432 T 1460 370"
          stroke="rgba(245, 247, 250, 0.08)"
          strokeWidth="120"
          strokeLinecap="round"
        />

        {/* Glowing path line */}
        <path
          d="M 140 510 Q 520 350 870 432 T 1460 370"
          stroke={COLORS.amber}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="1600"
          strokeDashoffset={1600 * (1 - pathReveal)}
          filter="url(#pathGlow)"
          opacity={0.9}
        />

        {/* Repeating dots along the same daily route */}
        {ROUTE_DOTS.map((pt, i) => {
          const threshold = i / (ROUTE_DOTS.length - 1);
          const dotOpacity = interpolate(pathReveal, [threshold - 0.12, threshold + 0.05], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isPassed = walkerProgress >= threshold;
          return (
            <g key={i} opacity={dotOpacity}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isPassed ? 11 : 8}
                fill={isPassed ? COLORS.amber : COLORS.text}
                opacity={isPassed ? 0.95 : 0.55}
              />
            </g>
          );
        })}

        {/* Calm walking position indicator (simple flat dot, no person/face) */}
        <circle cx={walkerX} cy={walkerY} r={26 * pulse} fill={COLORS.amberSoft} />
        <circle cx={walkerX} cy={walkerY} r="14" fill={COLORS.text} stroke={COLORS.amber} strokeWidth="5" />
      </svg>

      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: vertical ? 210 : 120,
          left: vertical ? 64 : 120,
          right: vertical ? 64 : 120,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: COLORS.amberSoft,
            color: COLORS.amber,
            fontSize: vertical ? 28 : 24,
            fontWeight: 600,
            marginBottom: 20,
          }}
        >
          The same route every day
        </div>
        <div
          style={{
            color: COLORS.text,
            fontSize: vertical ? 74 : 78,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.025em',
          }}
        >
          Same streets. Every day.
        </div>
      </div>
    </AbsoluteFill>
  );
};
