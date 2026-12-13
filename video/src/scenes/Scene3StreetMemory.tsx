import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { ChestPocketPhoneIcon, PitHazardIcon } from '../components/VectorIcons';

interface SceneProps {
  vertical?: boolean;
  durationFrames: number;
}

const MINI_DOTS = [
  { x: 90, y: 240 },
  { x: 175, y: 205 },
  { x: 265, y: 185 },
  { x: 355, y: 195 },
  { x: 445, y: 220 },
  { x: 535, y: 210 },
  { x: 625, y: 178 },
];

export const Scene3StreetMemory: React.FC<SceneProps> = ({ vertical = false, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const changeGlow = interpolate(frame, [16, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const pulsePhase = (frame / fps) * 1.15;
  const glowScale = 1 + 0.14 * Math.sin((frame / fps) * Math.PI * 2.5);

  const cardWidth = vertical ? 460 : 790;
  const cardHeight = vertical ? 440 : 420;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONT_FAMILY,
        opacity: enter,
      }}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: vertical ? 150 : 88,
          left: vertical ? 56 : 110,
          right: vertical ? 56 : 110,
          textAlign: vertical ? 'center' : 'left',
        }}
      >
        <div
          style={{
            color: COLORS.amber,
            fontSize: vertical ? 28 : 24,
            fontWeight: 700,
            letterSpacing: '0.03em',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          Street Memory
        </div>
        <div
          style={{
            color: COLORS.text,
            fontSize: vertical ? 58 : 66,
            fontWeight: 800,
            lineHeight: 1.14,
            letterSpacing: '-0.02em',
          }}
        >
          Street Memory: silent on the familiar.
        </div>
      </div>

      {/* Split View: Yesterday | Today */}
      <div
        style={{
          position: 'absolute',
          top: vertical ? 430 : 255,
          left: vertical ? 48 : 110,
          right: vertical ? 48 : 110,
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'stretch',
          gap: vertical ? 24 : 44,
        }}
      >
        {/* Left: Yesterday */}
        <div
          style={{
            width: cardWidth,
            height: cardHeight,
            backgroundColor: COLORS.bgElevated,
            borderRadius: 28,
            border: `1.5px solid ${COLORS.borderSubtle}`,
            padding: vertical ? 22 : 30,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: COLORS.textMuted, fontSize: vertical ? 32 : 34, fontWeight: 700 }}>
              Yesterday
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(74, 90, 117, 0.25)',
                color: COLORS.textMuted,
                fontSize: vertical ? 20 : 22,
                fontWeight: 600,
              }}
            >
              Learned
            </span>
          </div>

          <svg viewBox="0 0 720 300" style={{ width: '100%', height: vertical ? 260 : 270 }} fill="none">
            <path
              d="M 55 250 Q 250 155 445 220 T 660 165"
              stroke={COLORS.dotMuted}
              strokeWidth="6"
              strokeLinecap="round"
              opacity={0.7}
            />
            {MINI_DOTS.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r="9" fill={COLORS.dotMuted} />
            ))}
          </svg>

          <div style={{ color: COLORS.textMuted, fontSize: vertical ? 22 : 24, fontWeight: 600 }}>
            Familiar dots saved locally
          </div>
        </div>

        {/* Right: Today */}
        <div
          style={{
            width: cardWidth,
            height: cardHeight,
            backgroundColor: COLORS.bgPanel,
            borderRadius: 28,
            border: `2px solid ${changeGlow > 0.3 ? 'rgba(245, 166, 35, 0.55)' : COLORS.borderSubtle}`,
            padding: vertical ? 22 : 30,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: COLORS.text, fontSize: vertical ? 32 : 34, fontWeight: 700 }}>Today</span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: COLORS.amberSoft,
                color: COLORS.amber,
                fontSize: vertical ? 20 : 22,
                fontWeight: 700,
              }}
            >
              Change only
            </span>
          </div>

          <svg viewBox="0 0 720 300" style={{ width: '100%', height: vertical ? 260 : 270 }} fill="none">
            <path
              d="M 55 250 Q 250 155 445 220 T 660 165"
              stroke="rgba(245, 247, 250, 0.35)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Familiar memory dots stay muted */}
            {MINI_DOTS.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r="9" fill={COLORS.dotMuted} opacity={0.65} />
            ))}

            {/* Only the new object glows (no fake bounding box!) */}
            <g opacity={changeGlow} transform={`translate(445, 220)`}>
              <circle cx="0" cy="0" r={42 * glowScale} fill={COLORS.amberSoft} />
              <circle cx="0" cy="0" r="24" stroke={COLORS.amber} strokeWidth="4" fill="rgba(245, 166, 35, 0.14)" />
              <g transform="translate(-22, -22)">
                <PitHazardIcon size={44} glow={false} />
              </g>
            </g>
          </svg>

          <div style={{ color: COLORS.amber, fontSize: vertical ? 22 : 24, fontWeight: 700 }}>
            Familiar stays silent • New glows
          </div>
        </div>
      </div>

      {/* Chest-pocket phone icon with sound-wave pulse */}
      <div
        style={{
          position: 'absolute',
          bottom: vertical ? 290 : 165,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 28,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            backgroundColor: COLORS.bgElevated,
            border: `1.5px solid ${COLORS.borderSubtle}`,
            borderRadius: 28,
            padding: vertical ? '14px 28px' : '10px 28px',
          }}
        >
          <ChestPocketPhoneIcon
            size={vertical ? 128 : 114}
            pulsePhase={pulsePhase}
            showPulse={changeGlow > 0.25}
          />
          <div>
            <div style={{ color: COLORS.text, fontSize: vertical ? 30 : 28, fontWeight: 700 }}>
              Chest pocket, earbuds on
            </div>
            <div style={{ color: COLORS.textMuted, fontSize: vertical ? 24 : 22, fontWeight: 500, marginTop: 4 }}>
              Speaks only when something changes
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
