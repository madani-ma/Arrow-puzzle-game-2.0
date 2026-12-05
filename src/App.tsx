import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { CustomizeScreen } from './components/CustomizeScreen';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { StatsAchievementsScreen } from './components/StatsAchievementsScreen';
import { ACHIEVEMENTS, BOARD_THEMES } from './data/customization';
import { getTranslations } from './data/localization';
import {
  TOTAL_CAMPAIGN_LEVELS,
  generateDailyLevel,
  generateEndlessLevel,
  generateLevel,
  getTodayDateKey,
} from './engine/levelGenerator';
import {
  clearSaveState,
  evaluateUnlocks,
  loadSaveState,
  saveSaveState,
} from './storage/saveSystem';
import {
  ArrowSkinId,
  BoardThemeId,
  GameMode,
  GameSettings,
  LevelData,
  SaveState,
  ScreenName,
} from './types/game';

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [screen, setScreen] = useState<ScreenName>('home');
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [activeLevel, setActiveLevel] = useState<LevelData>(() =>
    generateLevel(loadSaveState().currentLevel)
  );
  const [replayNonce, setReplayNonce] = useState(0);

  // Time Challenge state
  const [timeRemainingSec, setTimeRemainingSec] = useState(90);
  const [timeChallengeScore, setTimeChallengeScore] = useState(0);
  const [timeChallengeSolved, setTimeChallengeSolved] = useState(0);
  const [timeRunSeed, setTimeRunSeed] = useState(() => Date.now() >>> 0);

  // Endless Mode state
  const [endlessRound, setEndlessRound] = useState(1);
  const [endlessRunSeed, setEndlessRunSeed] = useState(() => Date.now() >>> 0);

  // Toast notification for newly unlocked achievements
  const [achievementToast, setAchievementToast] = useState<string | null>(null);

  const t = useMemo(() => getTranslations(save.settings.language), [save.settings.language]);

  // Persist save automatically whenever it updates
  useEffect(() => {
    saveSaveState(save);
  }, [save]);

  // Sync Dark Mode class & mobile status bar theme color
  useEffect(() => {
    const root = document.documentElement;
    if (save.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        save.settings.darkMode ? '#081121' : '#F6F8FB'
      );
    }
  }, [save.settings.darkMode]);

  // Sync Web Audio configuration & handle Android/browser background pause
  useEffect(() => {
    soundEngine.configure({
      soundEnabled: save.settings.soundEnabled,
      musicEnabled: save.settings.musicEnabled,
      vibrationEnabled: save.settings.vibrationEnabled,
    });
  }, [
    save.settings.soundEnabled,
    save.settings.musicEnabled,
    save.settings.vibrationEnabled,
  ]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        soundEngine.stopMusicLoop();
      } else if (save.settings.musicEnabled) {
        soundEngine.startMusicLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [save.settings.musicEnabled]);

  const applySaveUpdate = useCallback((updater: (prev: SaveState) => SaveState) => {
    setSave((prev) => {
      const updated = updater(prev);
      const { nextState, newlyUnlockedAchievements } = evaluateUnlocks(updated);
      if (newlyUnlockedAchievements.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === newlyUnlockedAchievements[0]);
        if (ach) {
          setAchievementToast(`${ach.title} (+${ach.hintReward} ${t.hint})`);
          window.setTimeout(() => setAchievementToast(null), 2800);
        }
      }
      return nextState;
    });
  }, [t.hint]);

  const startClassicLevel = useCallback((levelNumber: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_CAMPAIGN_LEVELS, levelNumber));
    setGameMode('classic');
    setActiveLevel(generateLevel(clamped));
    setReplayNonce((n) => n + 1);
    setScreen('game');
    applySaveUpdate((prev) => ({
      ...prev,
      currentLevel: clamped,
    }));
  }, [applySaveUpdate]);

  const startDailyChallenge = useCallback(() => {
    setGameMode('daily');
    setActiveLevel(generateDailyLevel(getTodayDateKey()));
    setReplayNonce((n) => n + 1);
    setScreen('game');
  }, []);

  const startTimeChallenge = useCallback(() => {
    const seed = (Date.now() ^ 0x517cc1b7) >>> 0;
    setGameMode('time');
    setTimeRunSeed(seed);
    setTimeRemainingSec(90);
    setTimeChallengeScore(0);
    setTimeChallengeSolved(0);
    setActiveLevel(generateEndlessLevel(1, seed));
    setReplayNonce((n) => n + 1);
    setScreen('game');
  }, []);

  const startEndlessMode = useCallback(() => {
    const seed = (Date.now() ^ 0x9e3779b9) >>> 0;
    const startRound = Math.max(1, save.stats.currentEndlessStreak + 1);
    setGameMode('endless');
    setEndlessRunSeed(seed);
    setEndlessRound(startRound);
    setActiveLevel(generateEndlessLevel(startRound, seed));
    setReplayNonce((n) => n + 1);
    setScreen('game');
  }, [save.stats.currentEndlessStreak]);

  const handleRecordArrowEscaped = useCallback(() => {
    applySaveUpdate((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalArrowsEscaped: prev.stats.totalArrowsEscaped + 1,
        totalMoves: prev.stats.totalMoves + 1,
      },
    }));
  }, [applySaveUpdate]);

  const handleUseHint = useCallback((): boolean => {
    if (save.hints <= 0) return false;
    applySaveUpdate((prev) => ({
      ...prev,
      hints: Math.max(0, prev.hints - 1),
    }));
    return true;
  }, [save.hints, applySaveUpdate]);

  const handleCompleteLevel = useCallback(
    (result: {
      moves: number;
      mistakes: number;
      durationSec: number;
      stars: number;
    }): { hintEarned: boolean } => {
      let hintEarned = false;

      if (gameMode === 'classic') {
        const lvl = activeLevel.levelNumber;
        const isFirstCompletion = !save.completedLevels[lvl];
        if (isFirstCompletion && lvl % 5 === 0) {
          hintEarned = true;
        }

        applySaveUpdate((prev) => {
          const existing = prev.completedLevels[lvl];
          const bestStars = Math.max(existing?.stars ?? 0, result.stars);
          const nextCompleted = {
            ...prev.completedLevels,
            [lvl]: {
              stars: bestStars,
              bestMoves: existing
                ? Math.min(existing.bestMoves, result.moves)
                : result.moves,
              bestMistakes: existing
                ? Math.min(existing.bestMistakes, result.mistakes)
                : result.mistakes,
              bestTimeSec: existing
                ? Math.min(existing.bestTimeSec, result.durationSec)
                : result.durationSec,
            },
          };

          const totalStars = Object.values(nextCompleted).reduce(
            (sum, p) => sum + p.stars,
            0
          );
          const levelsCompleted = Object.keys(nextCompleted).length;
          const nextUnlocked = Math.min(
            TOTAL_CAMPAIGN_LEVELS,
            Math.max(prev.highestUnlockedLevel, lvl + 1)
          );

          return {
            ...prev,
            highestUnlockedLevel: nextUnlocked,
            currentLevel: Math.min(TOTAL_CAMPAIGN_LEVELS, lvl + 1),
            completedLevels: nextCompleted,
            hints: prev.hints + (hintEarned ? 1 : 0),
            stats: {
              ...prev.stats,
              levelsCompleted,
              totalStars,
              totalMistakes: prev.stats.totalMistakes + result.mistakes,
              perfectClears:
                prev.stats.perfectClears + (result.mistakes === 0 ? 1 : 0),
              totalPlayTimeSec: prev.stats.totalPlayTimeSec + result.durationSec,
            },
          };
        });
      } else if (gameMode === 'daily') {
        const today = getTodayDateKey();
        const alreadyDone = save.stats.dailyCompletedDates.includes(today);
        if (!alreadyDone) hintEarned = true;

        applySaveUpdate((prev) => {
          const doneToday = prev.stats.dailyCompletedDates.includes(today);
          const nextDates = doneToday
            ? prev.stats.dailyCompletedDates
            : [...prev.stats.dailyCompletedDates, today];
          const nextStreak = doneToday ? prev.stats.dailyStreak : prev.stats.dailyStreak + 1;

          return {
            ...prev,
            hints: prev.hints + (!doneToday ? 1 : 0),
            stats: {
              ...prev.stats,
              dailyCompletedDates: nextDates,
              dailyStreak: nextStreak,
              lastDailyDate: today,
              totalMistakes: prev.stats.totalMistakes + result.mistakes,
              perfectClears:
                prev.stats.perfectClears + (result.mistakes === 0 ? 1 : 0),
            },
          };
        });
      } else if (gameMode === 'time') {
        const nextSolved = timeChallengeSolved + 1;
        const pointsGained = 100 + Math.max(0, result.stars * 25 - result.mistakes * 15);
        const nextScore = timeChallengeScore + pointsGained;

        setTimeChallengeSolved(nextSolved);
        setTimeChallengeScore(nextScore);
        setTimeRemainingSec((sec) => Math.min(120, sec + 5));

        applySaveUpdate((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            bestTimeChallengeSolved: Math.max(
              prev.stats.bestTimeChallengeSolved,
              nextSolved
            ),
            bestTimeChallengeScore: Math.max(
              prev.stats.bestTimeChallengeScore,
              nextScore
            ),
            totalMistakes: prev.stats.totalMistakes + result.mistakes,
          },
        }));

        // Immediately advance to next puzzle in Time Challenge
        setActiveLevel(generateEndlessLevel(nextSolved + 1, timeRunSeed));
        setReplayNonce((n) => n + 1);
      } else if (gameMode === 'endless') {
        if (endlessRound % 5 === 0) hintEarned = true;

        applySaveUpdate((prev) => {
          const nextStreak = prev.stats.currentEndlessStreak + 1;
          return {
            ...prev,
            hints: prev.hints + (hintEarned ? 1 : 0),
            stats: {
              ...prev.stats,
              currentEndlessStreak: nextStreak,
              bestEndlessStreak: Math.max(prev.stats.bestEndlessStreak, nextStreak),
              totalMistakes: prev.stats.totalMistakes + result.mistakes,
              perfectClears:
                prev.stats.perfectClears + (result.mistakes === 0 ? 1 : 0),
            },
          };
        });
      }

      return { hintEarned };
    },
    [
      gameMode,
      activeLevel.levelNumber,
      save.completedLevels,
      save.stats.dailyCompletedDates,
      timeChallengeSolved,
      timeChallengeScore,
      timeRunSeed,
      endlessRound,
      applySaveUpdate,
    ]
  );

  const handleNextLevel = useCallback(() => {
    if (gameMode === 'classic') {
      const nextNum = Math.min(TOTAL_CAMPAIGN_LEVELS, activeLevel.levelNumber + 1);
      startClassicLevel(nextNum);
    } else if (gameMode === 'endless') {
      const nextRound = endlessRound + 1;
      setEndlessRound(nextRound);
      setActiveLevel(generateEndlessLevel(nextRound, endlessRunSeed));
      setReplayNonce((n) => n + 1);
    }
  }, [gameMode, activeLevel.levelNumber, endlessRound, endlessRunSeed, startClassicLevel]);

  const handleReplayLevel = useCallback(() => {
    if (gameMode === 'time') {
      startTimeChallenge();
      return;
    }
    setActiveLevel((prev) => ({ ...prev }));
    setReplayNonce((n) => n + 1);
  }, [gameMode, startTimeChallenge]);

  const handleUpdateSettings = useCallback(
    (patch: Partial<GameSettings>) => {
      applySaveUpdate((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
        },
      }));
    },
    [applySaveUpdate]
  );

  const handleSelectSkin = useCallback(
    (skinId: ArrowSkinId) => {
      applySaveUpdate((prev) => ({
        ...prev,
        selectedSkin: skinId,
      }));
    },
    [applySaveUpdate]
  );

  const handleSelectTheme = useCallback(
    (themeId: BoardThemeId) => {
      applySaveUpdate((prev) => ({
        ...prev,
        selectedTheme: themeId,
      }));
    },
    [applySaveUpdate]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = clearSaveState();
    setSave(fresh);
    setActiveLevel(generateLevel(1));
  }, []);

  const currentTheme =
    BOARD_THEMES.find((th) => th.id === save.selectedTheme) ?? BOARD_THEMES[0];
  const appBgColor = save.settings.darkMode
    ? currentTheme.darkBg
    : currentTheme.lightBg;

  return (
    <div
      className="min-h-[100dvh] w-full flex items-center justify-center transition-colors duration-200 relative overflow-hidden"
      style={{ backgroundColor: appBgColor }}
    >
      {/* Subtle geometric background accent visible on larger tablet/desktop screens */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40 dark:opacity-25 hidden sm:block"
        style={{
          backgroundImage: save.settings.darkMode
            ? 'radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.14), transparent 45%), radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.12), transparent 45%)'
            : 'radial-gradient(circle at 20% 20%, rgba(14, 165, 233, 0.12), transparent 45%), radial-gradient(circle at 80% 80%, rgba(15, 37, 71, 0.08), transparent 45%)',
        }}
        aria-hidden="true"
      />

      {/* Portrait Mobile-First Viewport Frame (full-screen on mobile, crisp framed studio viewport on desktop) */}
      <div className="w-full sm:max-w-[440px] h-[100dvh] sm:h-[min(860px,94dvh)] sm:rounded-[32px] sm:border sm:border-slate-200/80 dark:sm:border-slate-700/60 sm:shadow-[0_24px_64px_-16px_rgba(15,37,71,0.2)] dark:sm:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)] relative overflow-hidden flex flex-col transition-colors duration-200"
        style={{ backgroundColor: appBgColor }}
      >
        {/* Achievement Toast */}
        {achievementToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-bold shadow-xl flex items-center gap-2 whitespace-nowrap animate-pop-in">
            <Trophy className="w-4 h-4 text-amber-400 dark:text-slate-950 shrink-0" />
            <span>{achievementToast}</span>
          </div>
        )}

        {screen === 'home' && (
          <HomeScreen
            save={save}
            t={t}
            onStartClassic={startClassicLevel}
            onNavigate={setScreen}
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !save.settings.soundEnabled })
            }
            onToggleDarkMode={() =>
              handleUpdateSettings({ darkMode: !save.settings.darkMode })
            }
          />
        )}

        {screen === 'levels' && (
          <LevelSelectScreen
            save={save}
            t={t}
            onSelectLevel={startClassicLevel}
            onBack={() => setScreen('settings')}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            key={`${gameMode}-${activeLevel.levelNumber}-${activeLevel.seed}-${replayNonce}`}
            mode={gameMode}
            level={activeLevel}
            save={save}
            t={t}
            timeChallengeScore={timeChallengeScore}
            timeChallengeSolved={timeChallengeSolved}
            timeRemainingSec={timeRemainingSec}
            onTickTimeChallenge={() =>
              setTimeRemainingSec((sec) => Math.max(0, sec - 1))
            }
            onRecordArrowEscaped={handleRecordArrowEscaped}
            onUseHint={handleUseHint}
            onCompleteLevel={handleCompleteLevel}
            onNextLevel={handleNextLevel}
            onReplayLevel={handleReplayLevel}
            onExitHome={() => setScreen('home')}
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !save.settings.soundEnabled })
            }
          />
        )}

        {screen === 'customize' && (
          <CustomizeScreen
            save={save}
            t={t}
            onSelectSkin={handleSelectSkin}
            onSelectTheme={handleSelectTheme}
            onBack={() => setScreen('settings')}
          />
        )}

        {screen === 'stats' && (
          <StatsAchievementsScreen
            save={save}
            t={t}
            onBack={() => setScreen('settings')}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            settings={save.settings}
            t={t}
            onUpdateSettings={handleUpdateSettings}
            onNavigate={setScreen}
            onStartDaily={startDailyChallenge}
            onStartTimeChallenge={startTimeChallenge}
            onStartEndless={startEndlessMode}
            onResetProgress={handleResetProgress}
            onBack={() => setScreen('home')}
          />
        )}
      </div>
    </div>
  );
}
