import { ArrowSkinId, BoardThemeId, SaveState } from '../types/game';

export interface ArrowSkinDef {
  id: ArrowSkinId;
  name: string;
  description: string;
  unlockStars: number;
}

export interface BoardThemeDef {
  id: BoardThemeId;
  name: string;
  description: string;
  unlockStars: number;
  lightBg: string;
  lightBoard: string;
  lightCell: string;
  darkBg: string;
  darkBoard: string;
  darkCell: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  hintReward: number;
  check: (save: SaveState) => boolean;
  progressText: (save: SaveState) => string;
}

export const ARROW_SKINS: ArrowSkinDef[] = [
  {
    id: 'classic',
    name: 'Classic Capsule',
    description: 'Clean rounded directional arrows with crisp contrast.',
    unlockStars: 0,
  },
  {
    id: 'chevron',
    name: 'Architectural Chevron',
    description: 'Sharp geometric blocks with precision beveled arrowheads.',
    unlockStars: 15,
  },
  {
    id: 'pebble',
    name: 'Tactile Pebble',
    description: 'Soft sculpted river-stone tiles with recessed glyph icons.',
    unlockStars: 45,
  },
  {
    id: 'compass',
    name: 'Precision Compass',
    description: 'Instrument-grade vector needles with tail fins.',
    unlockStars: 100,
  },
];

export const BOARD_THEMES: BoardThemeDef[] = [
  {
    id: 'mist',
    name: 'Nordic Mist',
    description: 'Soft off-white paper canvas and deep navy slate.',
    unlockStars: 0,
    lightBg: '#F6F8FB',
    lightBoard: '#FFFFFF',
    lightCell: '#EDF2F7',
    darkBg: '#081121',
    darkBoard: '#0F1D33',
    darkCell: '#172945',
  },
  {
    id: 'oceanic',
    name: 'Oceanic Sky',
    description: 'Airy coastal azure board with calm horizon tones.',
    unlockStars: 20,
    lightBg: '#F0F7FF',
    lightBoard: '#FFFFFF',
    lightCell: '#E2EFFD',
    darkBg: '#061529',
    darkBoard: '#0C213D',
    darkCell: '#132E52',
  },
  {
    id: 'sage',
    name: 'Studio Mineral',
    description: 'Cool mineral stone board designed for long sessions.',
    unlockStars: 60,
    lightBg: '#F2F6F5',
    lightBoard: '#FFFFFF',
    lightCell: '#E4ECEA',
    darkBg: '#0A1717',
    darkBoard: '#112424',
    darkCell: '#1A3434',
  },
  {
    id: 'obsidian',
    name: 'Midnight Cobalt',
    description: 'High-contrast deep cobalt board with luminous highlights.',
    unlockStars: 120,
    lightBg: '#EEF2F8',
    lightBoard: '#FAFCFF',
    lightCell: '#E1E7F2',
    darkBg: '#050A14',
    darkBoard: '#0B1426',
    darkCell: '#14223D',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_escape',
    title: 'First Escape',
    description: 'Complete your very first puzzle level.',
    hintReward: 1,
    check: (s) => s.stats.levelsCompleted >= 1,
    progressText: (s) => `${Math.min(1, s.stats.levelsCompleted)}/1`,
  },
  {
    id: 'ten_levels',
    title: 'Warming Up',
    description: 'Clear 10 Classic Campaign levels.',
    hintReward: 2,
    check: (s) => s.stats.levelsCompleted >= 10,
    progressText: (s) => `${Math.min(10, s.stats.levelsCompleted)}/10`,
  },
  {
    id: 'perfect_five',
    title: 'Zero Friction',
    description: 'Achieve 5 flawless clears with zero mistakes.',
    hintReward: 2,
    check: (s) => s.stats.perfectClears >= 5,
    progressText: (s) => `${Math.min(5, s.stats.perfectClears)}/5`,
  },
  {
    id: 'star_collector_50',
    title: 'Constellation',
    description: 'Earn 50 total stars across Classic levels.',
    hintReward: 3,
    check: (s) => s.stats.totalStars >= 50,
    progressText: (s) => `${Math.min(50, s.stats.totalStars)}/50`,
  },
  {
    id: 'easy_unlocked',
    title: 'Pathfinder',
    description: 'Reach Level 11 (Hard Tier).',
    hintReward: 3,
    check: (s) => s.highestUnlockedLevel >= 11,
    progressText: (s) => `${Math.min(11, s.highestUnlockedLevel)}/11`,
  },
  {
    id: 'daily_player',
    title: 'Daily Ritual',
    description: 'Complete at least 1 Daily Challenge.',
    hintReward: 2,
    check: (s) => s.stats.dailyCompletedDates.length >= 1,
    progressText: (s) => `${Math.min(1, s.stats.dailyCompletedDates.length)}/1`,
  },
  {
    id: 'endless_5',
    title: 'Unstoppable Flow',
    description: 'Reach a streak of 5 in Endless Mode.',
    hintReward: 2,
    check: (s) => s.stats.bestEndlessStreak >= 5,
    progressText: (s) => `${Math.min(5, s.stats.bestEndlessStreak)}/5`,
  },
  {
    id: 'time_3',
    title: 'Quick Reflex',
    description: 'Solve 3 puzzles in a single Time Challenge run.',
    hintReward: 2,
    check: (s) => s.stats.bestTimeChallengeSolved >= 3,
    progressText: (s) => `${Math.min(3, s.stats.bestTimeChallengeSolved)}/3`,
  },
  {
    id: 'arrows_500',
    title: 'Traffic Controller',
    description: 'Guide 500 arrows safely off the board.',
    hintReward: 3,
    check: (s) => s.stats.totalArrowsEscaped >= 500,
    progressText: (s) => `${Math.min(500, s.stats.totalArrowsEscaped)}/500`,
  },
  {
    id: 'century_club',
    title: 'Century Solver',
    description: 'Complete 100 Classic Campaign levels.',
    hintReward: 5,
    check: (s) => s.stats.levelsCompleted >= 100,
    progressText: (s) => `${Math.min(100, s.stats.levelsCompleted)}/100`,
  },
];
