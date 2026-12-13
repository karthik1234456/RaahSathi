import React from 'react';
import { COLORS } from '../theme';

export const PitHazardIcon: React.FC<{ size?: number; glow?: boolean; danger?: boolean }> = ({
  size = 64,
  glow = true,
  danger = false,
}) => {
  const accent = danger ? COLORS.redBright : COLORS.amber;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {glow && <circle cx="32" cy="32" r="28" fill={danger ? COLORS.redSoft : COLORS.amberSoft} />}
      <circle cx="32" cy="32" r="19" fill="#070B16" stroke={accent} strokeWidth="4" />
      <ellipse cx="32" cy="35" rx="12" ry="7" fill="#03050B" />
      <path d="M22 25C25 22 39 22 42 25" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};

export const MoonToSunIcon: React.FC<{ progress: number; size?: number }> = ({ progress, size = 110 }) => {
  const moonOpacity = Math.max(0, 1 - progress * 1.8);
  const sunOpacity = Math.max(0, Math.min(1, (progress - 0.35) * 1.7));
  const rayScale = 0.7 + 0.3 * sunOpacity;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {/* Night Moon */}
      <g opacity={moonOpacity} transform={`translate(${-progress * 14}, 0)`}>
        <path
          d="M58 24C44 26 34 38 34 52C34 67 46 79 61 79C66 79 71 77 75 74C61 74 50 63 50 49C50 38 55 29 63 24C61 24 60 24 58 24Z"
          fill={COLORS.text}
        />
        <circle cx="72" cy="30" r="2.5" fill={COLORS.textMuted} />
        <circle cx="28" cy="34" r="2" fill={COLORS.textMuted} />
      </g>

      {/* Morning Sun */}
      <g opacity={sunOpacity} transform={`translate(50 50) scale(${rayScale}) translate(-50 -50)`}>
        <circle cx="50" cy="50" r="18" fill={COLORS.amber} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="16"
            x2="50"
            y2="24"
            stroke={COLORS.amber}
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
      </g>
    </svg>
  );
};

export const ChestPocketPhoneIcon: React.FC<{
  size?: number;
  pulsePhase?: number;
  showPulse?: boolean;
  pulseColor?: string;
}> = ({ size = 160, pulsePhase = 0, showPulse = true, pulseColor = COLORS.amber }) => {
  const wave1 = (pulsePhase % 1);
  const wave2 = ((pulsePhase + 0.5) % 1);

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none">
      {/* Sound-wave pulse */}
      {showPulse && (
        <>
          <circle
            cx="80"
            cy="52"
            r={24 + wave1 * 38}
            stroke={pulseColor}
            strokeWidth="3.5"
            opacity={(1 - wave1) * 0.85}
          />
          <circle
            cx="80"
            cy="52"
            r={24 + wave2 * 38}
            stroke={pulseColor}
            strokeWidth="3"
            opacity={(1 - wave2) * 0.65}
          />
        </>
      )}

      {/* Smartphone protruding from chest pocket */}
      <rect x="52" y="24" width="56" height="84" rx="11" fill="#1C294A" stroke={COLORS.text} strokeWidth="3.5" />
      {/* Forward-facing camera lens */}
      <circle cx="80" cy="46" r="8" fill={COLORS.bg} stroke={pulseColor} strokeWidth="3" />
      <circle cx="80" cy="46" r="3" fill={pulseColor} />

      {/* Chest pocket flat vector shape */}
      <path
        d="M40 68H120V116C120 124 114 130 106 134L80 144L54 134C46 130 40 124 40 116V68Z"
        fill={COLORS.bgPanel}
        stroke={COLORS.textMuted}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M46 78H114" stroke={COLORS.textMuted} strokeWidth="2.5" strokeDasharray="6 6" opacity="0.6" />
    </svg>
  );
};

export const VibrationPhoneIcon: React.FC<{ size?: number; shakeOffset?: number }> = ({
  size = 130,
  shakeOffset = 0,
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 130 130" fill="none">
      {/* Left vibration waves */}
      <path
        d="M28 42C21 52 21 78 28 88"
        stroke={COLORS.redBright}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M16 32C6 48 6 82 16 98"
        stroke={COLORS.redBright}
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Right vibration waves */}
      <path
        d="M102 42C109 52 109 78 102 88"
        stroke={COLORS.redBright}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M114 32C124 48 124 82 114 98"
        stroke={COLORS.redBright}
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Phone body */}
      <g transform={`translate(${shakeOffset}, 0)`}>
        <rect
          x="42"
          y="22"
          width="46"
          height="86"
          rx="10"
          fill="#220D14"
          stroke={COLORS.text}
          strokeWidth="4"
        />
        <circle cx="65" cy="94" r="3.5" fill={COLORS.text} />
        <line x1="57" y1="32" x2="73" y2="32" stroke={COLORS.redBright} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export const WhiteCaneIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <line x1="9" y1="7" x2="25" y2="29" stroke={COLORS.text} strokeWidth="3.5" strokeLinecap="round" />
    <line x1="21" y1="23.5" x2="25" y2="29" stroke={COLORS.redBright} strokeWidth="3.8" strokeLinecap="round" />
    <circle cx="26.5" cy="30.5" r="2.8" fill={COLORS.amber} />
  </svg>
);
