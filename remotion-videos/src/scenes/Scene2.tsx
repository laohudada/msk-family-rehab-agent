// Scene 2: 误区 — 卧床 vs 活动
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import { colors, typography } from '../theme';

const Card: React.FC<{ emoji: string; title: string; desc: string; accent: string; delay: number }> =
  ({ emoji, title, desc, accent, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 12, stiffness: 150 } });

  return (
    <div style={{
      width: 500, padding: '60px 40px', borderRadius: 24,
      background: `${accent}15`, border: `3px solid ${accent}40`,
      textAlign: 'center',
      transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + s * 0.1})`,
      opacity: s,
    }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>{emoji}</div>
      <div style={{ fontSize: 36, fontWeight: 700, color: accent, marginBottom: 12 }}>{title}</div>
      <div style={{ fontSize: 24, color: colors.white, opacity: 0.85, lineHeight: 1.6 }}>{desc}</div>
    </div>
  );
};

export const Scene2: React.FC = () => {
  return (
    <AbsoluteFill style={{
      background: '#2D1810',
      fontFamily: typography.fontFamily,
      display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 80,
    }}>
      <Card emoji="🛏" title="卧床休息" desc="卧床超过1-2天&#10;反而让恢复变慢" accent={colors.red} delay={0} />
      <Card emoji="🚶" title="保持活动" desc="走动比躺着好&#10;活动是恢复的关键" accent={colors.green} delay={15} />
    </AbsoluteFill>
  );
};
