// Per-beat timing — measured from actual audio durations
export const FPS = 30;

export interface BeatTiming {
  scene: number;
  title: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  audioFile: string;
}

export const BEATS: BeatTiming[] = [
  { scene:1, title:'Hook',    startFrame:0,    endFrame:321,   durationFrames:321,  audioFile:'vo-beat1.mp3' },
  { scene:2, title:'误区',    startFrame:321,  endFrame:682,   durationFrames:361,  audioFile:'vo-beat2.mp3' },
  { scene:3, title:'证据',    startFrame:682,  endFrame:1135,  durationFrames:453,  audioFile:'vo-beat3.mp3' },
  { scene:4, title:'方法',    startFrame:1135, endFrame:1654,  durationFrames:519,  audioFile:'vo-beat4.mp3' },
  { scene:5, title:'进阶',    startFrame:1654, endFrame:2164,  durationFrames:510,  audioFile:'vo-beat5.mp3' },
  { scene:6, title:'安全',    startFrame:2164, endFrame:2657,  durationFrames:493,  audioFile:'vo-beat6.mp3' },
  { scene:7, title:'收尾',    startFrame:2657, endFrame:3092,  durationFrames:435,  audioFile:'vo-beat7.mp3' },
];

export const TOTAL_FRAMES = 3100;
export const TOTAL_DURATION = TOTAL_FRAMES / FPS;

export function getBeat(frame: number): BeatTiming | null {
  return BEATS.find(b => frame >= b.startFrame && frame < b.endFrame) || null;
}
