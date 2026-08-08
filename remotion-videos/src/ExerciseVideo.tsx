// Exercise training video with human figure animation + voiceover
import { AbsoluteFill, Sequence, Audio, useCurrentFrame, interpolate, spring, staticFile } from 'remotion';
import { ExerciseFigure } from './scenes/ExerciseFigure';
import { colors, typography } from './theme';

const FPS = 30;

// ── LBP-01: 猫牛式 + 桥式 ──
const catCowFrames = (75+15+75+15) * 3; // 3 cycles
const bridgeFrames = (30+90+60+60) * 3;

// ── KOA-02: 坐位伸膝 + 蚌式 ──
const kneeExtFrames = (30+90+60+60) * 3;
const clamshellFrames = (30+90+45+60) * 3;

export const LBP01Video: React.FC = () => {
  const frame = useCurrentFrame();
  const titleFrames = 90; // 3s title
  const ex1Start = titleFrames;
  const ex1End = ex1Start + catCowFrames;
  const ex2Start = ex1End;
  const ex2End = ex2Start + bridgeFrames;
  const outroStart = ex2End;
  const totalFrames = outroStart + 120; // +4s outro

  return (
    <AbsoluteFill style={{ background: colors.cream, fontFamily: typography.fontFamily }}>
      {/* Title */}
      <Sequence from={0} durationInFrames={titleFrames}>
        <TitleSlide title="猫牛式 + 桥式运动" subtitle="急性腰痛 · 家庭康复训练" />
        <Audio src={staticFile('exercise-lbp01-intro.mp3')} />
      </Sequence>

      {/* Cat-Cow */}
      <Sequence from={ex1Start} durationInFrames={catCowFrames}>
        <ExerciseBg label="运动一" />
        <ExerciseFigure exerciseId="cat_cow" cycles={3} width={700} height={800} />
        <Audio src={staticFile('exercise-catcow.mp3')} />
      </Sequence>

      {/* Bridge */}
      <Sequence from={ex2Start} durationInFrames={bridgeFrames}>
        <ExerciseBg label="运动二" />
        <ExerciseFigure exerciseId="bridge" cycles={3} width={700} height={800} />
        <Audio src={staticFile('exercise-bridge.mp3')} />
      </Sequence>

      {/* Outro */}
      <Sequence from={outroStart} durationInFrames={120}>
        <OutroSlide />
        <Audio src={staticFile('exercise-outro.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const KOA02Video: React.FC = () => {
  const frame = useCurrentFrame();
  const titleFrames = 90;
  const ex1Start = titleFrames;
  const ex1End = ex1Start + kneeExtFrames;
  const ex2Start = ex1End;
  const ex2End = ex2Start + clamshellFrames;
  const outroStart = ex2End;

  return (
    <AbsoluteFill style={{ background: colors.cream }}>
      <Sequence from={0} durationInFrames={titleFrames}>
        <TitleSlide title="坐位伸膝 + 蚌式开合" subtitle="膝骨关节炎 · 家庭康复训练" />
        <Audio src={staticFile('exercise-koa02-intro.mp3')} />
      </Sequence>
      <Sequence from={ex1Start} durationInFrames={kneeExtFrames}>
        <ExerciseBg label="运动一" />
        <ExerciseFigure exerciseId="seated_knee_extension" cycles={3} width={700} height={800} />
        <Audio src={staticFile('exercise-kneeext.mp3')} />
      </Sequence>
      <Sequence from={ex2Start} durationInFrames={clamshellFrames}>
        <ExerciseBg label="运动二" />
        <ExerciseFigure exerciseId="clamshell" cycles={3} width={700} height={800} />
        <Audio src={staticFile('exercise-clamshell.mp3')} />
      </Sequence>
      <Sequence from={outroStart} durationInFrames={120}>
        <OutroSlide />
        <Audio src={staticFile('exercise-outro.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ── Sub-components ──

const TitleSlide: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      background: `radial-gradient(ellipse at 50% 40%, ${colors.sky}22, ${colors.navy})`,
    }}>
      <div style={{
        fontSize: 64, fontWeight: 800, color: colors.white,
        transform: `scale(${0.85 + s * 0.15})`, opacity: s,
      }}>{title}</div>
      <div style={{
        fontSize: 28, color: colors.sky, marginTop: 20,
        opacity: interpolate(frame, [20, 60], [0, 1], { extrapolateRight: 'clamp' }),
      }}>{subtitle}</div>
    </AbsoluteFill>
  );
};

const ExerciseBg: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill style={{
    background: 'linear-gradient(180deg, #F8F6F0 0%, #F0EDE4 100%)',
  }}>
    <div style={{
      position: 'absolute', top: 30, right: 80,
      fontSize: 18, color: '#BDC3C7', fontFamily: typography.fontFamily,
    }}>{label}</div>
  </AbsoluteFill>
);

const OutroSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 150 } });
  return (
    <AbsoluteFill style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      background: colors.navy,
    }}>
      <div style={{
        fontSize: 48, fontWeight: 800, color: colors.white,
        transform: `scale(${0.9 + s * 0.1})`, opacity: s,
        fontFamily: typography.fontFamily,
      }}>科学康复，坚持训练</div>
      <div style={{
        fontSize: 22, color: colors.sky, marginTop: 20,
        fontFamily: typography.fontFamily,
        opacity: interpolate(frame, [15, 45], [0, 1], { extrapolateRight: 'clamp' }),
      }}>以上内容仅供健康教育参考</div>
      <div style={{
        position: 'absolute', bottom: 50, fontSize: 18, color: 'rgba(255,255,255,0.4)',
        opacity: interpolate(frame, [30, 60], [0, 1], { extrapolateRight: 'clamp' }),
      }}>家庭康复智能体</div>
    </AbsoluteFill>
  );
};
