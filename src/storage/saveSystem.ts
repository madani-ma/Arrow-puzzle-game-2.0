import { ACHIEVEMENTS, ARROW_SKINS, BOARD_THEMES } from '../data/customization';
import { TOTAL_CAMPAIGN_LEVELS } from '../engine/levelGenerator';
import { SaveState } from '../types/game';

const STORAGE_KEY = 'arrow_route_save_v1';
const LEGACY_STORAGE_KEY = 'arrow_escape_save_v1';

export function createDefaultSaveState(): SaveState {
  return {
    version: 1,
    currentLevel: 1,
    highestUnlockedLevel: 1,
    completedLevels: {},
    hints: 5,
    unlockedSkins: ['classic'],
    selectedSkin: 'classic',
    unlockedThemes: ['mist'],
    selectedTheme: 'mist',
    unlockedAchievements: [],
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      darkMode: false,
      mistakeLimitEnabled: true,
      language: 'en',
    },
    stats: {
      levelsCompleted: 0,
      totalStars: 0,
      totalArrowsEscaped: 0,
      totalMoves: 0,
      totalMistakes: 0,
      perfectClears: 0,
      dailyCompletedDates: [],
      dailyStreak: 0,
      lastDailyDate: null,
      bestTimeChallengeScore: 0,
      bestTimeChallengeSolved: 0,
      bestEndlessStreak: 0,
      currentEndlessStreak: 0,
      totalPlayTimeSec: 0,
    },
  };
}

export function loadSaveState(): SaveState {
  if (typeof window === 'undefined') return createDefaultSaveState();
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultSaveState();
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const def = createDefaultSaveState();

    return {
      ...def,
      ...parsed,
      settings: {
        ...def.settings,
        ...(parsed.settings ?? {}),
      },
      stats: {
        ...def.stats,
        ...(parsed.stats ?? {}),
      },
      completedLevels: parsed.completedLevels ?? {},
      unlockedSkins: parsed.unlockedSkins?.length ? parsed.unlockedSkins : ['classic'],
      unlockedThemes: parsed.unlockedThemes?.length ? parsed.unlockedThemes : ['mist'],
      unlockedAchievements: parsed.unlockedAchievements ?? [],
      currentLevel: Math.max(1, Math.min(TOTAL_CAMPAIGN_LEVELS, parsed.currentLevel ?? 1)),
      highestUnlockedLevel: Math.max(
        1,
        Math.min(TOTAL_CAMPAIGN_LEVELS, parsed.highestUnlockedLevel ?? 1)
      ),
    };
  } catch {
    return createDefaultSaveState();
  }
}

export function saveSaveState(state: SaveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export function clearSaveState(): SaveState {
  const fresh = createDefaultSaveState();
  saveSaveState(fresh);
  return fresh;
}

/**
 * Evaluates newly unlocked skins, themes, and achievements after state updates.
 * Grants hint rewards for newly unlocked achievements.
 */
export function evaluateUnlocks(state: SaveState): {
  nextState: SaveState;
  newlyUnlockedAchievements: string[];
} {
  const unlockedSkins = new Set(state.unlockedSkins);
  for (const skin of ARROW_SKINS) {
    if (state.stats.totalStars >= skin.unlockStars) {
      unlockedSkins.add(skin.id);
    }
  }

  const unlockedThemes = new Set(state.unlockedThemes);
  for (const theme of BOARD_THEMES) {
    if (state.stats.totalStars >= theme.unlockStars) {
      unlockedThemes.add(theme.id);
    }
  }

  const unlockedAchievements = new Set(state.unlockedAchievements);
  const newlyUnlockedAchievements: string[] = [];
  let bonusHints = 0;

  for (const ach of ACHIEVEMENTS) {
    if (!unlockedAchievements.has(ach.id) && ach.check(state)) {
      unlockedAchievements.add(ach.id);
      newlyUnlockedAchievements.push(ach.id);
      bonusHints += ach.hintReward;
    }
  }

  return {
    newlyUnlockedAchievements,
    nextState: {
      ...state,
      hints: state.hints + bonusHints,
      unlockedSkins: Array.from(unlockedSkins),
      unlockedThemes: Array.from(unlockedThemes),
      unlockedAchievements: Array.from(unlockedAchievements),
    },
  };
}
