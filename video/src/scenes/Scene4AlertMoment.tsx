import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { ChestPocketPhoneIcon, VibrationPhoneIcon } from '../components/VectorIcons';

interface Scene4Props {
  vertical?: boolean;
  durationFrames: number;
  pingLocalFrame: number;
  alertVoiceLocalFrame: number;
  stopLocalFrame: number;
}

export const Scene4AlertMoment: React.FC<Scene4Props> = ({
  vertical = false,
  pingLocalFrame,
  alertVoiceLocalFrame,
  stopLocalFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isStopPhase = frame >= stopLocalFrame;
  const infoProgress = spring({
    frame: Math.max(0, frame - Math.max(0, pingLocalFrame)),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const bubbleOpacity = interpolate(
    frame,
    [Math.max(0, alertVoiceLocalFrame - 2), Math.max(4, alertVoiceLocalFrame + 8)],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const stopProgress = spring({
    frame: Math.max(0, frame - stopLocalFrame),
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  const infoFadeOut = isStopPhase
    ? interpolate(frame, [stopLocalFrame, stopLocalFrame + 7], [1, 0], { extrapolateRight: 'clamp' })
    : 1;

  const pulseWave = ((frame - Math.max(0, pingLocalFrame)) / fps) * 1.6;
  const redRingPhase = isStopPhase ? ((frame - stopLocalFrame) / fps) * 2.2 : 0;
  const shakeOffset = isStopPhase && frame < stopLocalFrame + 16 ? Math.sin(frame * 2.8) * 6 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Subtle amber glow for info ping, red pulse wash for STOP */}
      {!isStopPhase && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 45%, rgba(245, 166, 35, 0.14) 0%, rgba(10, 16, 32, 0) 60%)',
          }}
        />
      )}

      {isStopPhase && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 45%, rgba(255, 59, 48, ${
              0.28 * Math.min(1, stopProgress)
            }) 0%, rgba(10, 16, 32, 0) 68%)`,
          }}
        />
      )}

      {/* Part A: Soft Ping + Calm Speech Bubble */}
      {infoFadeOut > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: infoFadeOut,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: vertical ? '0 56px 140px' : '0 140px 100px',
            gap: vertical ? 44 : 36,
          }}
        >
          <div
            style={{
              color: COLORS.amber,
              fontSize: vertical ? 32 : 28,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            Calm Info Alert
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: vertical ? 'column' : 'row',
              alignItems: 'center',
              gap: vertical ? 36 : 48,
              transform: `scale(${0.92 + 0.08 * infoProgress})`,
            }}
          >
            <ChestPocketPhoneIcon
              size={vertical ? 190 : 180}
              pulsePhase={Math.max(0, pulseWave)}
              showPulse={frame >= pingLocalFrame}
            />

            {/* Speech Bubble */}
            <div
              style={{
                opacity: bubbleOpacity,
                backgroundColor: COLORS.bgPanel,
                border: `2.5px solid ${COLORS.amber}`,
                borderRadius: 30,
                padding: vertical ? '34px 38px' : '34px 46px',
                maxWidth: vertical ? 880 : 860,
                boxShadow: '0 16px 40px rgba(0,0,0,0.38)',
              }}
            >
              <div
                style={{
                  color: COLORS.amber,
                  fontSize: vertical ? 24 : 22,
                  fontWeight: 700,
                  marginBottom: 10,
                }}
              >
                Earbuds voice cue
              </div>
              <div
                style={{
                  color: COLORS.text,
                  fontSize: vertical ? 50 : 48,
                  fontWeight: 700,
                  lineHeight: 1.24,
                }}
              >
                “New object ahead, left, about 3 steps”
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Part B: Red Pulse + Double Beep + STOP + Vibration Icon */}
      {isStopPhase && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: vertical ? 150 : 100,
          }}
        >
          {/* Expanding red concentric pulse rings */}
          <svg
            viewBox="0 0 600 600"
            style={{
              position: 'absolute',
              width: vertical ? 780 : 720,
              height: vertical ? 780 : 720,
              pointerEvents: 'none',
            }}
            fill="none"
          >
            {[0, 0.45].map((offset, idx) => {
              const p = (redRingPhase + offset) % 1;
              return (
                <circle
                  key={idx}
                  cx="300"
                  cy="300"
                  r={110 + p * 175}
                  stroke={COLORS.redBright}
                  strokeWidth={6 - p * 3}
                  opacity={(1 - p) * 0.7}
                />
              );
            })}
          </svg>

          <div
            style={{
              transform: `scale(${interpolate(stopProgress, [0, 1], [0.78, 1], {
                easing: Easing.out(Easing.back(1.4)),
              })})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <VibrationPhoneIcon size={vertical ? 175 : 155} shakeOffset={shakeOffset} />

            <div
              style={{
                backgroundColor: COLORS.redBright,
                color: '#FFFFFF',
                fontSize: vertical ? 124 : 132,
                fontWeight: 800,
                letterSpacing: '0.06em',
                padding: vertical ? '14px 68px' : '12px 76px',
                borderRadius: 28,
                boxShadow: '0 0 60px rgba(255, 59, 48, 0.55)',
              }}
            >
              STOP
            </div>

            <div
              style={{
                marginTop: 8,
                padding: '10px 26px',
                borderRadius: 999,
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                border: `2px solid ${COLORS.redBright}`,
                color: COLORS.text,
                fontSize: vertical ? 38 : 34,
                fontWeight: 700,
              }}
            >
              only when a fall is near
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
