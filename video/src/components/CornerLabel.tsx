import React from 'react';
import { COLORS, FONT_FAMILY } from '../theme';

interface CornerLabelProps {
  vertical?: boolean;
}

export const CornerLabel: React.FC<CornerLabelProps> = ({ vertical = false }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: vertical ? 44 : 28,
        right: vertical ? 40 : 36,
        zIndex: 50,
        padding: vertical ? '10px 20px' : '8px 16px',
        borderRadius: 999,
        backgroundColor: 'rgba(18, 27, 51, 0.88)',
        border: `1.5px solid ${COLORS.borderSubtle}`,
        color: COLORS.textMuted,
        fontFamily: FONT_FAMILY,
        fontSize: vertical ? 24 : 20,
        fontWeight: 600,
        letterSpacing: '0.02em',
      }}
    >
      Concept animation
    </div>
  );
};
