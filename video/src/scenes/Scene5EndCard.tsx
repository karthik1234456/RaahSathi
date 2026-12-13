import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { WhiteCaneIcon } from '../components/VectorIcons';

interface SceneProps {
  vertical?: boolean;
  durationFrames: number;
}

const BADGES = [
  { label: 'Offline', icon: 'offline' },
  { label: 'On-phone AI', icon: 'ai' },
  { label: 'Hindi + English', icon: 'lang' },
  { label: 'Works with the white cane', icon: 'cane' },
] as const;

const BadgeGlyph: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === 'cane') {
    return <WhiteCaneIcon size={34} />;
  }
  if (kind === 'offline') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M5 12C11 7 21 7 27 12" stroke={COLORS.amber} strokeWidth="3" strokeLinecap="round" />
        <path d="M9 17C13 14 19 14 23 17" stroke={COLORS.amber} strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="23" r="2.8" fill={COLORS.text} />
        <line x1="6" y1="26" x2="26" y2="6" stroke={COLORS.text} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'ai') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect x="8" y="8" width="16" height="16" rx="4" stroke={COLORS.amber} strokeWidth="3" />
        <rect x="13" y="13" width="6" height="6" rx="1.5" fill={COLORS.text} />
        <line x1="16" y1="3" x2="16" y2="7" stroke={COLORS.amber} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="16" y1="25" x2="16" y2="29" stroke={COLORS.amber} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="3" y1="16" x2="7" y2="16" stroke={COLORS.amber} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="25" y1="16" x2="29" y2="16" stroke={COLORS.amber} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="11" stroke={COLORS.amber} strokeWidth="2.8" />
      <path d="M5 16H27" stroke={COLORS.amber} strokeWidth="2.2" />
      <ellipse cx="16" cy="16" rx="5.5" ry="11" stroke={COLORS.amber} strokeWidth="2.2" />
    </svg>
  );
};

export const Scene5EndCard: React.FC<SceneProps> = ({ vertical = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const brandOpacity = interpolate(frame, [4, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const brandY = interpolate(frame, [4, 22], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONT_FAMILY,
        justifyContent: 'center',
        alignItems: 'center',
        padding: vertical ? '0 56px 140px' : '0 120px 100px',
      }}
    >
      {/* Ambient soft amber halo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 58%, rgba(245, 166, 35, 0.12) 0%, rgba(10, 16, 32, 0) 60%)',
        }}
      />

      {/* Feature Badges */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: vertical ? 18 : 20,
          maxWidth: vertical ? 920 : 1380,
          marginBottom: vertical ? 72 : 58,
          zIndex: 2,
        }}
      >
        {BADGES.map((badge, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 15, stiffness: 150 },
          });
          return (
            <div
              key={badge.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: vertical ? '18px 26px' : '16px 28px',
                borderRadius: 999,
                backgroundColor: COLORS.bgPanel,
                border: `2px solid ${COLORS.borderSubtle}`,
                color: COLORS.text,
                fontSize: vertical ? 32 : 30,
                fontWeight: 700,
                opacity: pop,
                transform: `translateY(${(1 - pop) * 16}px) scale(${0.92 + 0.08 * pop})`,
              }}
            >
              <BadgeGlyph kind={badge.icon} />
              <span>{badge.label}</span>
            </div>
          );
        })}
      </div>

      {/* End Card */}
      <div
        style={{
          textAlign: 'center',
          opacity: brandOpacity,
          transform: `translateY(${brandY}px)`,
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              backgroundColor: COLORS.amber,
              boxShadow: '0 0 22px rgba(245, 166, 35, 0.8)',
            }}
          />
          <span
            style={{
              color: COLORS.text,
              fontSize: vertical ? 104 : 112,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
            }}
          >
            RaahSathi
          </span>
        </div>

        <div
          style={{
            color: COLORS.amber,
            fontSize: vertical ? 44 : 44,
            fontWeight: 700,
            letterSpacing: '-0.01em',
          }}
        >
          Tell me only what changed.
        </div>
      </div>
    </AbsoluteFill>
  );
};
