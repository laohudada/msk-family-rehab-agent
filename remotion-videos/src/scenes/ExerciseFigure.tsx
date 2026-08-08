// SVG human figure animation — Remotion component
// Renders color-coded body parts with joint markers, ROM arcs, breathing hints

import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

// ── Body proportions ──
const B = {
  headR: 42, neckLen: 28,
  torsoLen: 170, shoulderW: 90, hipW: 68,
  upperArmLen: 105, forearmLen: 95, handLen: 22,
  thighLen: 145, shinLen: 130, footLen: 45,
};

// Central anchor point for the figure
const CX = 400, CY = 250;

const COLORS = {
  head: '#fbbf24', torso: '#34d399', upperArm: '#60a5fa',
  forearm: '#60a5fa', hand: '#fbbf24',
  thigh: '#f472b6', shin: '#f472b6', foot: '#fbbf24',
  joint: '#ef4444', romArc: '#3b82f6',
};

// ── Exercise phase definitions ──
interface Phase {
  name: string;
  holdFrames: number;
  desc: string;
  breath: string;
  pose: string; // 'cow' | 'cat' | 'neutral' | 'bridge_up' | 'bridge_down' | 'knee_0' | 'knee_90' | 'clamshell_open' | 'clamshell_closed'
}

const EXERCISES: Record<string, { name: string; phases: Phase[] }> = {
  cat_cow: {
    name: '猫牛式',
    phases: [
      { name:'牛式', holdFrames:75, desc:'吸气·脊柱下沉·抬头', breath:'吸气 ↑', pose:'cow' },
      { name:'过渡', holdFrames:15, desc:'缓慢过渡', breath:'屏息', pose:'neutral' },
      { name:'猫式', holdFrames:75, desc:'呼气·脊柱拱起·低头', breath:'呼气 ↓', pose:'cat' },
      { name:'过渡', holdFrames:15, desc:'缓慢回到起始', breath:'吸气 ↑', pose:'neutral' },
    ],
  },
  bridge: {
    name: '桥式运动',
    phases: [
      { name:'起始', holdFrames:30, desc:'仰卧·屈膝·双脚与肩宽', breath:'自然', pose:'bridge_down' },
      { name:'抬起', holdFrames:90, desc:'收紧臀部·骨盆抬离床面', breath:'吸气 ↑', pose:'bridge_up' },
      { name:'保持', holdFrames:60, desc:'顶点保持·收紧臀肌', breath:'屏息', pose:'bridge_up' },
      { name:'放下', holdFrames:60, desc:'缓慢放下·椎骨逐节着地', breath:'呼气 ↓', pose:'bridge_down' },
    ],
  },
  seated_knee_extension: {
    name: '坐位伸膝',
    phases: [
      { name:'起始', holdFrames:30, desc:'坐位·膝屈90°', breath:'自然', pose:'knee_90' },
      { name:'伸直', holdFrames:90, desc:'缓慢伸直·绷紧大腿前侧', breath:'呼气 ↓', pose:'knee_0' },
      { name:'保持', holdFrames:60, desc:'伸直位保持', breath:'自然', pose:'knee_0' },
      { name:'放下', holdFrames:60, desc:'缓慢放下', breath:'吸气 ↑', pose:'knee_90' },
    ],
  },
  clamshell: {
    name: '蚌式开合',
    phases: [
      { name:'起始', holdFrames:30, desc:'侧卧·膝盖并拢', breath:'自然', pose:'clamshell_closed' },
      { name:'打开', holdFrames:90, desc:'上方膝盖像蚌壳打开', breath:'呼气 ↓', pose:'clamshell_open' },
      { name:'保持', holdFrames:45, desc:'打开到最大·臀肌收缩', breath:'自然', pose:'clamshell_open' },
      { name:'合上', holdFrames:60, desc:'缓慢回到起始位', breath:'吸气 ↑', pose:'clamshell_closed' },
    ],
  },
};

// ── Main Component ──
export const ExerciseFigure: React.FC<{
  exerciseId: string;
  cycles?: number;
  width?: number;
  height?: number;
}> = ({ exerciseId, cycles = 3, width = 800, height = 900 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ex = EXERCISES[exerciseId];
  if (!ex) return <div>Exercise not found: {exerciseId}</div>;

  const cycleFrames = ex.phases.reduce((s, p) => s + p.holdFrames, 0);
  const totalFrames = cycleFrames * cycles;
  const frameInCycle = frame % cycleFrames;

  // Find current phase
  let phaseIdx = 0;
  let accumulated = 0;
  for (let i = 0; i < ex.phases.length; i++) {
    if (frameInCycle < accumulated + ex.phases[i].holdFrames) {
      phaseIdx = i;
      break;
    }
    accumulated += ex.phases[i].holdFrames;
  }

  const phase = ex.phases[phaseIdx];
  const cycleNum = Math.floor(frame / cycleFrames) + 1;
  const isActive = frame < totalFrames;

  // Normalize frameInCycle to 0-1 for transitions
  const phaseStart = accumulated;
  const phaseProgress = (frameInCycle - phaseStart) / phase.holdFrames;

  // Apply pose based on current phase
  const torsoTransform = getTorsoTransform(phase.pose);
  const headTransform = getHeadTransform(phase.pose);
  const spineTransform = getSpineTransform(phase.pose);
  const pelvisTransform = getPelvisTransform(phase.pose);
  const legTransforms = getLegTransforms(phase.pose);
  const romArc = getROMArc(phase.pose, CX);

  const scale = width / 800;
  const tx = (1920 - width) / 2;
  const ty = (1080 - height) / 2;

  return (
    <div style={{
      position: 'relative',
      width, height,
      transform: `translate(${tx}px, ${ty}px)`,
    }}>
      <svg viewBox={`0 0 800 900`} xmlns="http://www.w3.org/2000/svg"
           style={{ width: '100%', height: '100%' }}>
        {/* Grid */}
        <g opacity="0.12">
          {Array.from({length:18}, (_,i) =>
            <line key={`h${i}`} x1="40" y1={50+i*48} x2="760" y2={50+i*48}
                  stroke="#ccc" strokeWidth="0.5"/>)}
        </g>

        {/* Floor shadow */}
        <ellipse cx={CX} cy={870} rx="90" ry="12" fill="rgba(0,0,0,0.05)"/>

        {/* Human figure */}
        <g transform={`translate(${CX},${CY})`}>
          {/* Spine */}
          <line x1="0" y1="0" x2="0" y2={B.torsoLen}
                stroke="#d1d5db" strokeWidth="4" strokeLinecap="round" opacity="0.4"
                transform={spineTransform}/>

          {/* Pelvis */}
          <ellipse cx="0" cy={B.torsoLen} rx={B.hipW/2} ry="22"
                   fill="none" stroke="#9ca3af" strokeWidth="3"
                   transform={pelvisTransform}/>

          {/* Torso */}
          <g transform={torsoTransform}>
            <rect x={-B.shoulderW/2} y="0" width={B.shoulderW} height={B.torsoLen}
                  rx="18" fill={COLORS.torso} opacity="0.9"
                  stroke="rgba(0,0,0,0.08)" strokeWidth="2"/>
          </g>

          {/* Head */}
          <g transform={headTransform}>
            <circle cx="0" cy={-B.neckLen - B.headR} r={B.headR}
                    fill={COLORS.head} opacity="0.9"
                    stroke="rgba(0,0,0,0.08)" strokeWidth="2"/>
            <circle cx="-12" cy={-B.neckLen - B.headR - 4} r="4" fill="#1f2937"/>
            <circle cx="12" cy={-B.neckLen - B.headR - 4} r="4" fill="#1f2937"/>
            <path d={`M-8,${-B.neckLen - B.headR + 12} Q0,${-B.neckLen - B.headR + 22} 8,${-B.neckLen - B.headR + 12}`}
                  fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round"/>
            <path d={`M${-B.headR+4},${-B.neckLen - B.headR} Q0,${-B.neckLen - B.headR*1.5} ${B.headR-4},${-B.neckLen - B.headR}`}
                  fill="none" stroke="#1f2937" strokeWidth="6" strokeLinecap="round"/>
          </g>

          {/* Arms */}
          <g>
            {renderArm('left', -B.shoulderW/2, legTransforms.armTransform)}
            {renderArm('right', B.shoulderW/2, legTransforms.armTransform)}
          </g>

          {/* Legs */}
          <g>
            {renderLeg('left', -B.hipW/4, legTransforms)}
            {renderLeg('right', B.hipW/4, legTransforms)}
          </g>

          {/* Joint markers */}
          <g fill={COLORS.joint} opacity="0.9">
            <circle cx={-B.shoulderW/2} cy="0" r="7"/>
            <circle cx={B.shoulderW/2} cy="0" r="7"/>
            <circle cx={-B.shoulderW/2} cy={B.upperArmLen} r="5"/>
            <circle cx={B.shoulderW/2} cy={B.upperArmLen} r="5"/>
            <circle cx={-B.hipW/4} cy={B.torsoLen} r="7"/>
            <circle cx={B.hipW/4} cy={B.torsoLen} r="7"/>
            <circle cx={-B.hipW/4 - 5} cy={B.torsoLen + B.thighLen} r="6"/>
            <circle cx={B.hipW/4 + 5} cy={B.torsoLen + B.thighLen} r="6"/>
          </g>
        </g>

        {/* ROM Arc */}
        {romArc && (
          <g>
            <path d={romArc.path} fill="none" stroke={COLORS.romArc}
                  strokeWidth="3" strokeDasharray="8,4" opacity="0.5"/>
            <text x={romArc.labelX} y={romArc.labelY}
                  fontSize="20" fill={COLORS.romArc} fontWeight="600">
              {romArc.label}
            </text>
          </g>
        )}

        {/* Muscle label */}
        <text x={CX} y={870} textAnchor="middle"
              fontSize="22" fill="#7F8C8D" fontWeight="500">
          {getMuscleLabel(phase.pose)}
        </text>
      </svg>

      {/* Overlay info */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0,
        textAlign: 'center', fontFamily: '"Microsoft YaHei",sans-serif',
        opacity: isActive ? 1 : 0,
      }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: '#2C3E50' }}>{ex.name}</div>
        <div style={{ fontSize: 22, color: '#5B9AA0', marginTop: 8 }}>
          {phaseIdx + 1}/{ex.phases.length} · {phase.desc}
        </div>
        <div style={{ fontSize: 18, color: '#7F8C8D', marginTop: 4 }}>
          第 {Math.min(cycleNum, cycles)}/{cycles} 组
        </div>
      </div>

      {/* Breath hint */}
      <div style={{
        position: 'absolute', top: 60, left: 100,
        fontSize: 28, fontWeight: 600, fontFamily: '"Microsoft YaHei",sans-serif',
        color: phase.breath.includes('吸') ? '#06b6d4' :
               phase.breath.includes('呼') ? '#8b5cf6' : '#7F8C8D',
      }}>
        {phase.breath}
      </div>
    </div>
  );
};

// ── Pose transforms ──

function getTorsoTransform(pose: string): string {
  switch(pose) {
    case 'cat': return 'rotate(12,0,0)';
    case 'cow': return 'rotate(-10,0,0)';
    case 'bridge_up': return 'translate(0,-55) rotate(8,0,170)';
    default: return '';
  }
}

function getHeadTransform(pose: string): string {
  switch(pose) {
    case 'cat': return `rotate(-20,0,${-B.neckLen - B.headR})`;
    case 'cow': return `rotate(25,0,${-B.neckLen - B.headR})`;
    default: return '';
  }
}

function getSpineTransform(pose: string): string {
  switch(pose) {
    case 'cat': return 'rotate(8,0,0)';
    case 'cow': return 'rotate(-6,0,0)';
    case 'bridge_up': return 'rotate(5,0,170)';
    default: return '';
  }
}

function getPelvisTransform(pose: string): string {
  return pose === 'bridge_up' ? 'translate(0,-50)' : '';
}

function getLegTransforms(pose: string): any {
  const transforms: any = { armTransform: '' };
  if (pose === 'clamshell_open') {
    transforms.leftLeg = 'rotate(35,-34,170)';
    transforms.rightLeg = '';
  } else {
    transforms.leftLeg = '';
    transforms.rightLeg = '';
  }
  return transforms;
}

function getROMArc(pose: string, cx: number): {path: string; labelX: number; labelY: number; label: string} | null {
  switch(pose) {
    case 'cat':
      return {path: arcPath(cx, 420, 100, 70, 110), labelX: cx + 110, labelY: 420, label: '40°'};
    case 'cow':
      return {path: arcPath(cx, 420, 100, -20, 40), labelX: cx + 110, labelY: 420, label: '60°'};
    case 'bridge_up':
      return {path: arcPath(cx + 50, 370, 70, -30, 30), labelX: cx + 130, labelY: 370, label: '60°'};
    case 'knee_0':
      return {path: arcPath(cx - 50, 565, 80, -90, 0), labelX: cx + 40, labelY: 530, label: '90°'};
    case 'clamshell_open':
      return {path: arcPath(cx - 90, 545, 60, 0, 35), labelX: cx - 20, labelY: 520, label: '35°'};
    default: return null;
  }
}

function getMuscleLabel(pose: string): string {
  switch(pose) {
    case 'cat': return '脊柱屈曲 · 腹肌收缩';
    case 'cow': return '脊柱伸展 · 背部肌肉激活';
    case 'bridge_up': return '臀肌+核心肌群收缩';
    case 'bridge_down': return '仰卧屈膝 · 准备姿势';
    case 'knee_0': return '股四头肌收缩 · 髌骨上移';
    case 'knee_90': return '坐位屈膝90° · 准备姿势';
    case 'clamshell_open': return '臀中肌收缩 · 髋外展';
    case 'clamshell_closed': return '侧卧 · 膝盖并拢';
    default: return '';
  }
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const sr = startDeg * Math.PI / 180;
  const er = endDeg * Math.PI / 180;
  const x1 = cx + r * Math.cos(sr);
  const y1 = cy + r * Math.sin(sr);
  const x2 = cx + r * Math.cos(er);
  const y2 = cy + r * Math.sin(er);
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M${x1},${y1} A${r},${r} 0 0,${sweep} ${x2},${y2}`;
}

// ── Limb renderers ──

function renderArm(side: string, shoulderX: number, transform: string) {
  const prefix = side === 'left' ? 'l-' : 'r-';
  const handOffset = side === 'left' ? -5 : 5;
  return (
    <g key={side + '-arm'} transform={transform}>
      <line x1={shoulderX} y1="0" x2={shoulderX} y2={B.upperArmLen}
            stroke={COLORS.upperArm} strokeWidth="20" strokeLinecap="round" opacity="0.85"/>
      <line x1={shoulderX} y1={B.upperArmLen}
            x2={shoulderX + handOffset} y2={B.upperArmLen + B.forearmLen}
            stroke={COLORS.forearm} strokeWidth="16" strokeLinecap="round" opacity="0.85"/>
      <circle cx={shoulderX + handOffset} cy={B.upperArmLen + B.forearmLen + 10}
              r={B.handLen/2} fill={COLORS.hand} opacity="0.85"/>
    </g>
  );
}

function renderLeg(side: string, hipX: number, transforms: any) {
  const prefix = side === 'left' ? 'l-' : 'r-';
  const footOff = side === 'left' ? -5 : 5;
  const tKey = side === 'left' ? 'leftLeg' : 'rightLeg';
  const transform = transforms[tKey] || '';
  const footX = side === 'left' ? hipX - 20 : hipX - 8;

  return (
    <g key={side + '-leg'} transform={transform}>
      <line x1={hipX} y1={B.torsoLen}
            x2={hipX + footOff} y2={B.torsoLen + B.thighLen}
            stroke={COLORS.thigh} strokeWidth="26" strokeLinecap="round" opacity="0.85"/>
      <line x1={hipX + footOff} y1={B.torsoLen + B.thighLen}
            x2={hipX + footOff + 3} y2={B.torsoLen + B.thighLen + B.shinLen}
            stroke={COLORS.shin} strokeWidth="22" strokeLinecap="round" opacity="0.85"/>
      <rect x={footX} y={B.torsoLen + B.thighLen + B.shinLen}
            width="28" height={B.footLen} rx="10"
            fill={COLORS.foot} opacity="0.85"/>
    </g>
  );
}
