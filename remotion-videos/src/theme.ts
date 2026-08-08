// Design tokens — from STORYBOARD.md Color Script
export const colors = {
  navy: '#1A3A4E',
  sky: '#7EC8E3',
  cream: '#FFF8F0',
  mint: '#F0F7F4',
  teal: '#2C5F7C',
  steel: '#5B9AA0',
  gold: '#D4A84B',
  red: '#E74C3C',
  green: '#27AE60',
  warm: '#FFF5E6',
  white: '#FFFFFF',
  text: '#2D2D2D',
};

export const typography = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
  titleSize: 80,
  subtitleSize: 32,
  bodySize: 30,
  smallSize: 22,
  captionSize: 18,
};

export const spacing = {
  xl: 80,
  lg: 50,
  md: 30,
  sm: 20,
  xs: 12,
};

export const springs = {
  smooth: { damping: 15, stiffness: 80 },
  snappy: { damping: 12, stiffness: 200 },
  bouncy: { damping: 8, stiffness: 150 },
};

export const sceneBg: Record<number, { bg: string; glow: string }> = {
  1: { bg: colors.navy, glow: colors.sky },
  2: { bg: '#2D1810', glow: colors.red },
  3: { bg: '#1A2E24', glow: colors.green },
  4: { bg: '#1A2A34', glow: '#3498DB' },
  5: { bg: '#1A2A2E', glow: colors.teal },
  6: { bg: '#2A2018', glow: colors.gold },
  7: { bg: colors.navy, glow: colors.sky },
};
