export type Direction = 'U' | 'D' | 'L' | 'R';

export type ArrowTone = 'navy' | 'sky' | 'cyan';

export interface ArrowPiece {
  id: number;
  r: number;
  c: number;
  length: 1 | 2 | 3;
  dir: Direction;
  tone: ArrowTone;
}

export type DifficultyTier = 'easy' | 'hard' | 'extreme';

export interface LevelData {
  levelNumber: number;
  seed: number;
  tier: DifficultyTier;
  rows: number;
  cols: number;
  arrows: ArrowPiece[];
  solutionOrder: number[];
  difficultyScore: number;
  maxChainDepth: number;
  initialMovableCount: number;
  isHandcrafted?: boolean;
  tutorialKey?: 'introTap' | 'introBlocker' | 'introChain' | 'introLong';
}

export type GameMode = 'classic' | 'daily' | 'time' | 'endless';

export type ScreenName =
  | 'home'
  | 'levels'
  | 'game'
  | 'customize'
  | 'stats'
  | 'settings';

export type ArrowSkinId = 'classic' | 'chevron' | 'pebble' | 'compass';
export type BoardThemeId = 'mist' | 'oceanic' | 'sage' | 'obsidian';
export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'hi';

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  darkMode: boolean;
  mistakeLimitEnabled: boolean;
  language: LanguageCode;
}

export interface LevelProgress {
  stars: number; // 1..3
  bestMoves: number;
  bestMistakes: number;
  bestTimeSec: number;
}

export interface GameStats {
  levelsCompleted: number;
  totalStars: number;
  totalArrowsEscaped: number;
  totalMoves: number;
  totalMistakes: number;
  perfectClears: number;
  dailyCompletedDates: string[];
  dailyStreak: number;
  lastDailyDate: string | null;
  bestTimeChallengeScore: number;
  bestTimeChallengeSolved: number;
  bestEndlessStreak: number;
  currentEndlessStreak: number;
  totalPlayTimeSec: number;
}

export interface SaveState {
  version: number;
  currentLevel: number;
  highestUnlockedLevel: number;
  completedLevels: Record<number, LevelProgress>;
  hints: number;
  unlockedSkins: ArrowSkinId[];
  selectedSkin: ArrowSkinId;
  unlockedThemes: BoardThemeId[];
  selectedTheme: BoardThemeId;
  unlockedAchievements: string[];
  settings: GameSettings;
  stats: GameStats;
}
