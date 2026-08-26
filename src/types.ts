export type GameScreen = 'home' | 'gameplay' | 'infinite' | 'quiz';

export type LevelType = 'catch' | 'sorting' | 'quicktap' | 'riverclean' | 'conveyor' | 'citydefense';
export type SystemType = 'timer' | 'lives';
export type WasteCategory = 'organik' | 'anorganik' | 'b3';

export interface InfiniteRunRecord {
  id: string;
  date: string;
  score: number;
  trashCollected: number;
  maxCombo: number;
  durationSeconds: number;
  goldenTrashCount: number;
  tier: string;
}

export interface QuizRunRecord {
  id: string;
  date: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  rankTitle: string;
  timeSpentSeconds: number;
  highestStreak: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  sub: string;
  type: LevelType;
  system: SystemType;
  timeLimit?: number;
  targetCount: number;
  icon: string;
  bgUrl: string;
  bgDescription: string;
  themeColor: string;
  isSecret?: boolean;
}

export interface StoryConfig {
  icon: string;
  title: string;
  text: string;
  goal: string;
  howto: string;
}

export interface WasteItem {
  id: string;
  emoji: string;
  name: string;
  category: WasteCategory;
  description?: string;
  decomposeTime?: string;
  tips?: string;
  isGolden?: boolean;
}

export interface NatureItem {
  id: string;
  emoji: string;
  name: string;
  role: string;
}

export interface FallingItem {
  id: number;
  emoji: string;
  x: number; // percentage 5-90%
  speed: number; // seconds
  isBonus?: boolean;
  isGolden?: boolean;
  name: string;
}

export interface TapTargetItem {
  id: number;
  emoji: string;
  x: number; // %
  y: number; // %
  isTrash: boolean;
  isGolden?: boolean;
  name: string;
  createdAt: number;
}

export interface AdventureRunRecord {
  id: string;
  date: string;
  outcome: 'VICTORY' | 'BAD_ENDING' | 'SURRENDER';
  survivedLevels: number; // e.g. 5 means passed 5 levels
  reachedLevel: number;
  finalLives: number;
  trashCleaned: number;
  goldenTrashCaught: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  badgeColor: string;
  unlockedAt?: string;
}

export interface UserStats {
  bestSurvivedLevel: number;
  totalRuns: number;
  victories: number;
  losses: number;
  goldenTrashCaughtCount: number;
  achievements: string[]; // achievement IDs
}

export interface EcoQuizQuestion {
  id: string;
  question: string;
  category: 'organik' | 'anorganik' | 'b3' | 'ocean' | '3r' | 'global';
  options: string[];
  correctIndex: number;
  explanation: string;
  factTag: string;
}
