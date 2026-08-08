import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { LBP01Video, KOA02Video } from './ExerciseVideo';
import { CardVideo } from './CardVideo';
import { TOTAL_FRAMES, FPS } from './timing';

// Load card data (written by batch script)
let cardData: any = null;
try {
  cardData = require('../card-data.json');
} catch {}

const DEFAULT_CARD = {
  id: 'LBP-02', name: '每天走路', content: '',
  painRule: '', redFlags: [], category: 'aerobic',
};

const card = cardData || DEFAULT_CARD;
const exercises = (CardVideo as any).getExercises ? [] : [];
const isTraining = exercises.length > 0;

// Calculate frames: title(90) + N points(240 each) + safety(150) + outro(120)
const points = card.content?.split(/[①②③④⑤⑥⑦⑧]/).filter((s: string) => s.trim().length > 3) || [];
const cardFrames = isTraining
  ? 90 + (exercises.length * 540) + 120
  : 90 + (points.length * 240) + (card.painRule ? 150 : 0) + 120;

export const Root: React.FC = () => {
  return (
    <>
      <Composition id="Main" component={MainVideo}
        durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
      <Composition id="LBP01" component={LBP01Video}
        durationInFrames={1800} fps={30} width={1920} height={1080} />
      <Composition id="KOA02" component={KOA02Video}
        durationInFrames={1800} fps={30} width={1920} height={1080} />
      <Composition id="Card" component={CardVideo}
        durationInFrames={Math.max(cardFrames, 300)} fps={30}
        width={1920} height={1080}
        defaultProps={{ card }} />
    </>
  );
};
