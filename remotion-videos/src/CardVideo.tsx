// Generic card-to-video Remotion component
// Handles BOTH education cards (text slides) AND training cards (exercise animations)
import { AbsoluteFill, Sequence, Audio, useCurrentFrame, spring, interpolate, staticFile } from 'remotion';
import { ExerciseFigure } from './scenes/ExerciseFigure';
import { colors, typography } from './theme';

const FPS = 30;

// Exercise mapping: card_id → [exercise_id, ...]
const CARD_EXERCISES: Record<string, string[]> = {
  'LBP-01': ['cat_cow', 'bridge'],
  'LBP-02': [],
  'LBP-04': [],
  'NECK-01': [],
  'NECK-03': [],
  'SHO-01': [],
  'SHO-02': [],
  'KOA-02': ['seated_knee_extension', 'clamshell'],
  'KOA-04': [],
};

interface CardData {
  id: string;
  name: string;
  content: string;
  painRule: string;
  redFlags: string[];
  category: string;
}

export const CardVideo: React.FC<{ card: CardData }> = ({ card }) => {
  const exercises = CARD_EXERCISES[card.id] || [];
  const isTraining = exercises.length > 0 && card.category !== 'other';

  if (isTraining) {
    return <TrainingCardVideo card={card} exercises={exercises} />;
  }
  return <EducationCardVideo card={card} />;
};

// ═══════════════════════════════════════
// Education Card Template
// ═══════════════════════════════════════

const EducationCardVideo: React.FC<{ card: CardData }> = ({ card }) => {
  const frame = useCurrentFrame();
  const points = card.content.split(/[①②③④⑤⑥⑦⑧]/).filter(s => s.trim().length > 3);
  const titleFrames = 90;
  const pointFrames = 240; // ~8s per point
  const safetyFrames = card.painRule || card.redFlags.length > 0 ? 150 : 0;
  const outroFrames = 120;

  let cursor = titleFrames;

  return (
    <AbsoluteFill style={{ background: colors.navy, fontFamily: typography.fontFamily }}>
      <Sequence from={0} durationInFrames={titleFrames}>
        <TitleSlide title={card.name} />
        <Audio src={staticFile(`${card.id}-title.mp3`)} />
      </Sequence>

      {points.map((point, i) => {
        const start = cursor;
        cursor += pointFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={pointFrames}>
            <PointSlide text={point.trim()} index={i + 1} total={points.length} />
            <Audio src={staticFile(`${card.id}-p${i}.mp3`)} />
          </Sequence>
        );
      })}

      {safetyFrames > 0 && (
        <Sequence from={cursor} durationInFrames={safetyFrames}>
          <SafetySlide painRule={card.painRule} redFlags={card.redFlags} />
          <Audio src={staticFile(`${card.id}-safety.mp3`)} />
        </Sequence>
      )}
      {/* cursor advanced in the if block above */}
      <Sequence from={cursor + safetyFrames} durationInFrames={outroFrames}>
        <OutroSlide />
      </Sequence>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════
// Training Card Template
// ═══════════════════════════════════════

const TrainingCardVideo: React.FC<{ card: CardData; exercises: string[] }> = ({ card, exercises }) => {
  const titleFrames = 90;
  const exFrames = 540; // 3 cycles per exercise
  const outroFrames = 120;

  let cursor = titleFrames;

  return (
    <AbsoluteFill style={{ background: colors.cream }}>
      <Sequence from={0} durationInFrames={titleFrames}>
        <TitleSlide title={card.name} />
        <Audio src={staticFile(`${card.id}-title.mp3`)} />
      </Sequence>

      {exercises.map((exId, i) => {
        const start = cursor;
        cursor += exFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={exFrames}>
            <ExerciseBg label={`运动${i + 1}`} />
            <ExerciseFigure exerciseId={exId} cycles={3} width={700} height={800} />
            <SafetyOverlay painRule={card.painRule} />
            <Audio src={staticFile(`${card.id}-ex${i}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={cursor} durationInFrames={outroFrames}>
        <OutroSlide />
      </Sequence>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════
// Shared Sub-components
// ═══════════════════════════════════════

const TitleSlide: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      background: `radial-gradient(ellipse at 50% 40%, ${colors.sky}22, ${colors.navy})`,
    }}>
      <div style={{ fontSize: 64, fontWeight: 800, color: colors.white,
        transform: `scale(${0.85 + s * 0.15})`, opacity: s, textAlign: 'center',
        padding: '0 100px' }}>{title}</div>
      <div style={{ fontSize: 24, color: colors.sky, marginTop: 20,
        opacity: interpolate(frame, [15, 45], [0, 1], { extrapolateRight: 'clamp' }) }}>
        家庭康复指导
      </div>
    </AbsoluteFill>
  );
};

const PointSlide: React.FC<{ text: string; index: number; total: number }> = ({ text, index, total }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const bgColors = ['#1A2A34', '#1A2E24', '#2A2018', '#1A2A2E', '#2D1810'];
  const bg = bgColors[index % bgColors.length];

  return (
    <AbsoluteFill style={{
      background: bg,
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      padding: '80px 120px',
    }}>
      <div style={{ position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '40px 40px' }} />
      <div style={{
        fontSize: 36, color: colors.white, lineHeight: 1.7,
        transform: `translateY(${(1 - s) * 30}px)`, opacity: s,
        maxWidth: 1400, zIndex: 1,
      }}>{text}</div>
      <div style={{ position: 'absolute', bottom: 40, right: 80,
        fontSize: 16, color: 'rgba(255,255,255,0.4)' }}>
        {index}/{total}
      </div>
    </AbsoluteFill>
  );
};

const SafetySlide: React.FC<{ painRule: string; redFlags: string[] }> = ({ painRule, redFlags }) => (
  <AbsoluteFill style={{
    background: colors.warm,
    display: 'flex', justifyContent: 'center', alignItems: 'center',
  }}>
    <SafetyCard painRule={painRule} redFlags={redFlags} />
  </AbsoluteFill>
);

const SafetyCard: React.FC<{ painRule: string; redFlags: string[] }> = ({ painRule, redFlags }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  return (
    <div style={{
      background: 'white', borderRadius: 28, padding: '50px 60px',
      maxWidth: 720, textAlign: 'center',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      transform: `scale(${0.9 + s * 0.1})`, opacity: s,
      fontFamily: typography.fontFamily,
    }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🛡</div>
      {painRule && (
        <div style={{ fontSize: 30, fontWeight: 700, color: colors.text, lineHeight: 1.5, marginBottom: 20 }}>
          {painRule}
        </div>
      )}
      {redFlags.length > 0 && (
        <div style={{ background: '#FFF5F5', border: `2px solid ${colors.red}`, borderRadius: 16, padding: 20 }}>
          <div style={{ fontSize: 24, color: colors.red, fontWeight: 700 }}>🚨 就医信号</div>
          <div style={{ fontSize: 20, color: '#C0392B', marginTop: 6 }}>
            {redFlags.slice(0, 4).join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
};

const SafetyOverlay: React.FC<{ painRule: string }> = ({ painRule }) => (
  <div style={{
    position: 'absolute', bottom: 30, left: 0, right: 0, textAlign: 'center',
    fontSize: 18, color: '#7F8C8D', fontFamily: typography.fontFamily,
  }}>
    {painRule ? `安全规则: ${painRule}` : ''}
  </div>
);

const ExerciseBg: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #F8F6F0, #F0EDE4)' }}>
    <div style={{ position: 'absolute', top: 30, right: 80, fontSize: 16, color: '#BDC3C7' }}>
      {label}
    </div>
  </AbsoluteFill>
);

const OutroSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const breathe = 1 + Math.sin(frame * 0.03) * 0.02;
  return (
    <AbsoluteFill style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      background: colors.navy,
    }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: colors.white,
        transform: `scale(${s * breathe})`, opacity: s, fontFamily: typography.fontFamily }}>
        科学康复，从现在开始
      </div>
      <div style={{ fontSize: 20, color: colors.sky, marginTop: 20, fontFamily: typography.fontFamily,
        opacity: interpolate(frame, [15, 45], [0, 1], { extrapolateRight: 'clamp' }) }}>
        以上内容仅供健康教育参考
      </div>
      <div style={{ position: 'absolute', bottom: 50, fontSize: 16, color: 'rgba(255,255,255,0.4)',
        opacity: interpolate(frame, [30, 60], [0, 1], { extrapolateRight: 'clamp' }) }}>
        家庭康复智能体
      </div>
    </AbsoluteFill>
  );
};
