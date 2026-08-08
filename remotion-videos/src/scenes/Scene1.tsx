// Scene 1: Hook — 腰痛还能走路吗？
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import { colors, typography } from '../theme';

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const subtitleFade = interpolate(frame, [15, 40], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% 40%, ${colors.sky}22, ${colors.navy})`,
      fontFamily: typography.fontFamily,
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
    }}>
      {/* Decorative dots grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Glow */}
      <div style={{
        position: 'absolute',
        width: 600, height: 600, borderRadius: '50%',
        background: `rgba(126,200,227,0.12)`,
        filter: 'blur(120px)',
        top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
      }} />

      {/* Title */}
      <div style={{
        transform: `scale(${0.8 + titleSpring * 0.2})`,
        opacity: titleSpring,
        fontSize: typography.titleSize,
        fontWeight: 700,
        color: colors.white,
        letterSpacing: 6,
        textAlign: 'center',
        zIndex: 1,
      }}>
        腰痛了，还能走路吗？
      </div>

      {/* Subtitle */}
      <div style={{
        opacity: subtitleFade,
        fontSize: typography.subtitleSize,
        color: colors.sky,
        marginTop: 24,
        zIndex: 1,
        transform: `translateY(${(1 - subtitleFade) * 20}px)`,
      }}>
        答案是：不仅能，而且应该走
      </div>
    </AbsoluteFill>
  );
};
