import React, { useMemo } from 'react';
import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';

interface WordCaptionsProps {
  captions: Caption[];
  vertical?: boolean;
}

export const WordCaptions: React.FC<WordCaptionsProps> = ({ captions, vertical = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => {
    if (!captions.length) return [];
    const prepared = captions.map((c) => ({
      ...c,
      pageBreakAfter: /[.!?]$/.test(c.text.trim()),
    }));
    const { pages: rawPages } = createTikTokStyleCaptions({
      captions: prepared,
      combineTokensWithinMilliseconds: 2100,
      breakOnSilenceAfterMilliseconds: 240,
    });
    return rawPages.map((p, idx) => {
      const lastTokenEnd = p.tokens[p.tokens.length - 1]?.toMs ?? p.startMs + p.durationMs;
      const nextStart = rawPages[idx + 1]?.startMs;
      const desiredEnd = lastTokenEnd + 180;
      const displayEndMs = nextStart ? Math.min(desiredEnd, nextStart) : lastTokenEnd + 320;
      return {
        ...p,
        displayEndMs,
      };
    });
  }, [captions]);

  const activePage = pages.find((p) => currentMs >= p.startMs && currentMs <= p.displayEndMs);

  if (!activePage) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: vertical ? 110 : 54,
        zIndex: 40,
        display: 'flex',
        justifyContent: 'center',
        paddingLeft: vertical ? 48 : 120,
        paddingRight: vertical ? 48 : 120,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: COLORS.captionBg,
          border: `1.5px solid ${COLORS.borderSubtle}`,
          borderRadius: 20,
          padding: vertical ? '18px 30px' : '16px 34px',
          maxWidth: vertical ? 960 : 1440,
          textAlign: 'center',
          fontFamily: FONT_FAMILY,
          fontSize: vertical ? 44 : 40,
          fontWeight: 700,
          lineHeight: 1.32,
          letterSpacing: '-0.01em',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        {activePage.tokens.map((token, idx) => {
          const isCurrent = currentMs >= token.fromMs && currentMs <= token.toMs;
          const isSpoken = currentMs > token.toMs;
          const color = isCurrent ? COLORS.amber : isSpoken ? COLORS.text : 'rgba(245, 247, 250, 0.56)';
          return (
            <span
              key={`${token.fromMs}-${idx}`}
              style={{
                color,
                whiteSpace: 'pre-wrap',
                textShadow: isCurrent ? '0 0 18px rgba(245, 166, 35, 0.35)' : 'none',
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
