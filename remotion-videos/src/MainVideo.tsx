import { AbsoluteFill, Sequence, Audio, useCurrentFrame, interpolate, spring, staticFile } from 'remotion';
import { BEATS, FPS } from './timing';
import { colors, typography } from './theme';

// ── Shared background ──
const Bg: React.FC<{ scene: number }> = ({ scene }) => {
  const bgColors: Record<number, [string, string]> = {
    1: [colors.navy, colors.sky],
    2: ['#2D1810', colors.red],
    3: ['#1A2E24', colors.green],
    4: ['#1A2A34', '#3498DB'],
    5: ['#1A2A2E', colors.teal],
    6: ['#2A2018', colors.gold],
    7: [colors.navy, colors.sky],
  };
  const [bg, glow] = bgColors[scene] || bgColors[1];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />
      <div style={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        background: `${glow}20`, filter: 'blur(120px)',
        top: '40%', left: '50%', transform: 'translate(-50%, -50%)',
      }} />
    </AbsoluteFill>
  );
};

// ── Animated text helper ──
const AnimatedText: React.FC<{
  text: string; fontSize: number; color: string;
  delay?: number; center?: boolean;
}> = ({ text, fontSize, color, delay = 0, center = true }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: Math.max(0, frame - delay), fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{
      fontSize, color, fontWeight: 700, fontFamily: typography.fontFamily,
      textAlign: center ? 'center' : 'left', zIndex: 1,
      transform: `scale(${0.85 + s * 0.15}) translateY(${(1 - s) * 30}px)`,
      opacity: s, lineHeight: 1.4,
    }}>
      {text}
    </div>
  );
};

// ── Card component ──
const InfoCard: React.FC<{ icon: string; title: string; body: string; accent: string; delay: number }> =
  ({ icon, title, body, accent, delay }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: Math.max(0, frame - delay), fps: FPS, config: { damping: 12, stiffness: 150 } });
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 24,
      background: 'rgba(255,255,255,0.08)', borderRadius: 16,
      padding: '28px 36px', borderLeft: `4px solid ${accent}`,
      transform: `translateX(${(1 - s) * 30}px)`, opacity: s,
      width: '65%', marginBottom: 20,
    }}>
      <div style={{ fontSize: 42, minWidth: 60, textAlign: 'center' }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: colors.white }}>{title}</div>
        <div style={{ fontSize: 22, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>{body}</div>
      </div>
    </div>
  );
};

// ── Scene Components ──

const Scene1: React.FC = () => (
  <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <AnimatedText text="腰痛了，还能走路吗？" fontSize={80} color={colors.white} />
    <AnimatedText text="答案是：不仅能，而且应该走" fontSize={32} color={colors.sky} delay={20} />
  </AbsoluteFill>
);

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = spring({ frame: Math.max(0, frame), fps: FPS, config: { damping: 12, stiffness: 150 } });
  const s2 = spring({ frame: Math.max(0, frame - 15), fps: FPS, config: { damping: 12, stiffness: 150 } });
  const Card: React.FC<{ emoji: string; title: string; body: string; accent: string; progress: number }> =
    ({ emoji, title, body, accent, progress }) => (
      <div style={{
        width: 480, padding: '60px 40px', borderRadius: 24,
        background: `${accent}12`, border: `3px solid ${accent}35`,
        textAlign: 'center',
        transform: `translateY(${(1 - progress) * 40}px) scale(${0.9 + progress * 0.1})`,
        opacity: progress,
      }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>{emoji}</div>
        <div style={{ fontSize: 36, fontWeight: 700, color: accent, marginBottom: 12 }}>{title}</div>
        <div style={{ fontSize: 24, color: colors.white, opacity: 0.85, lineHeight: 1.6 }}>{body}</div>
      </div>
    );
  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 80 }}>
      <Card emoji="🛏" title="卧床休息" body="卧床超过1-2天&#10;反而让恢复变慢" accent={colors.red} progress={s1} />
      <Card emoji="🚶" title="保持活动" body="走动比躺着好&#10;活动是恢复的关键" accent={colors.green} progress={s2} />
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => (
  <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <InfoCard icon="🏃" title="最安全的有氧运动" body="适合几乎所有腰痛患者" accent={colors.teal} delay={0} />
    <InfoCard icon="📚" title="证据最充分" body="大量研究证实对腰痛有效" accent={colors.teal} delay={12} />
    <InfoCard icon="🧠" title='告诉大脑"动是安全的"' body="打破越不动越疼的恶性循环" accent={colors.teal} delay={24} />
  </AbsoluteFill>
);

const Scene4: React.FC = () => {
  const steps = [
    { num: '①', title: '自然摆臂，放松肩膀' },
    { num: '②', title: '步幅不要太大，舒服就好' },
    { num: '③', title: '疼痛增加1-3分是正常的', sub: '神经系统在适应，不是"又伤到了"' },
  ];
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {steps.map((s, i) => {
        const progress = spring({ frame: Math.max(0, frame - i * 18), fps: FPS, config: { damping: 12, stiffness: 150 } });
        return (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 20,
            transform: `translateY(${(1 - progress) * 20}px)`, opacity: progress,
            marginBottom: 24, width: '55%',
          }}>
            <div style={{
              width: 68, height: 68, borderRadius: '50%',
              background: colors.teal, color: colors.white,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontWeight: 800, flexShrink: 0,
            }}>{s.num}</div>
            <div>
              <div style={{ fontSize: 30, color: colors.text, fontFamily: typography.fontFamily }}>{s.title}</div>
              {s.sub && <div style={{ fontSize: 20, color: colors.steel, marginTop: 4 }}>{s.sub}</div>}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const barW = interpolate(frame, [0, 60], [0, 100], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ fontSize: 64, fontWeight: 800, color: colors.white, marginBottom: 40, fontFamily: typography.fontFamily }}>
        8 → 30 分钟
      </div>
      <div style={{ width: '60%', height: 14, background: 'rgba(255,255,255,0.15)', borderRadius: 7, overflow: 'hidden' }}>
        <div style={{
          width: `${barW}%`, height: '100%',
          background: `linear-gradient(90deg, ${colors.teal}, ${colors.sky})`,
          borderRadius: 7, transition: 'width 0.1s linear',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '60%', marginTop: 12,
        fontSize: 22, color: 'rgba(255,255,255,0.7)', fontFamily: typography.fontFamily }}>
        <span>8分钟</span><span>每周+10%</span><span>30分钟</span>
      </div>
      <div style={{ fontSize: 24, color: colors.sky, marginTop: 30, fontFamily: typography.fontFamily,
        opacity: interpolate(frame, [40, 60], [0, 1], { extrapolateRight: 'clamp' }) }}>
        进步不是直线 — 持平或退步都正常
      </div>
    </AbsoluteFill>
  );
};

const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        background: 'rgba(255,255,255,0.95)', borderRadius: 28,
        padding: '50px 60px', maxWidth: 720, textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        transform: `scale(${0.9 + s * 0.1})`, opacity: s,
        fontFamily: typography.fontFamily,
      }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🛡</div>
        <div style={{ fontSize: 30, color: colors.text, fontWeight: 700, lineHeight: 1.5 }}>
          运动中疼痛 ≤ 5/10<br/>24小时内回到运动前水平
        </div>
        <div style={{
          background: '#FFF5F5', border: `2px solid ${colors.red}`, borderRadius: 16,
          padding: 20, marginTop: 24,
        }}>
          <div style={{ fontSize: 26, color: colors.red, fontWeight: 700 }}>🚨 就医信号</div>
          <div style={{ fontSize: 22, color: '#C0392B', marginTop: 6 }}>
            腿麻加重 · 跛行 → 立即告诉医生
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const breathe = 1 + Math.sin(frame * 0.03) * 0.02;
  return (
    <AbsoluteFill style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        fontSize: 72, fontWeight: 800, color: colors.white,
        fontFamily: typography.fontFamily,
        transform: `scale(${s * breathe})`, opacity: s,
      }}>从今天开始</div>
      <div style={{
        fontSize: 26, color: colors.sky, marginTop: 20, fontFamily: typography.fontFamily,
        opacity: interpolate(frame, [20, 50], [0, 1], { extrapolateRight: 'clamp' }),
      }}>每天走一走，腰痛不再有</div>
      <div style={{
        position: 'absolute', bottom: 50, fontSize: 20,
        color: 'rgba(255,255,255,0.4)', fontFamily: typography.fontFamily,
        opacity: interpolate(frame, [40, 70], [0, 1], { extrapolateRight: 'clamp' }),
      }}>家庭康复智能体</div>
    </AbsoluteFill>
  );
};

// ── Scene map ──
const SCENES: Record<number, React.FC> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7,
};

// ── Main Composition ──
export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: colors.navy }}>
      {BEATS.map((beat) => {
        const SceneComp = SCENES[beat.scene];
        return (
          <Sequence key={beat.scene} from={beat.startFrame} durationInFrames={beat.durationFrames}>
            <Bg scene={beat.scene} />
            <SceneComp />
            <Audio src={staticFile(beat.audioFile)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
