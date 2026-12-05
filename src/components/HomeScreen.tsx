import React, { useEffect } from 'react';
import { Moon, Play, Settings, Sun, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { Translations } from '../data/localization';
import { getTierForLevel } from '../engine/levelLogic';
import { SaveState, ScreenName } from '../types/game';

interface HomeScreenProps {
  save: SaveState;
  t: Translations;
  onStartClassic: (levelNumber: number) => void;
  onNavigate: (screen: ScreenName) => void;
  onToggleSound: () => void;
  onToggleDarkMode: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  save,
  t,
  onStartClassic,
  onNavigate,
  onToggleSound,
  onToggleDarkMode,
}) => {
  const currentTier = getTierForLevel(save.currentLevel);

  const handleAction = (fn: () => void) => {
    soundEngine.unlockFromGesture();
    soundEngine.playButton();
    fn();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.unlockFromGesture();
        soundEngine.playButton();
        onStartClassic(save.currentLevel);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStartClassic, save.currentLevel]);

  return (
    <div className="h-full flex flex-col justify-between px-5 py-5 sm:px-6 sm:py-6 relative">
      {/* Small utility icons tucked discreetly in top-right corner */}
      <header className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => handleAction(onToggleSound)}
          aria-label={t.sound}
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0F2547] dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          {save.settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleAction(onToggleDarkMode)}
          aria-label={t.darkMode}
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0F2547] dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          {save.settings.darkMode ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleAction(() => onNavigate('settings'))}
          aria-label={t.settings}
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0F2547] dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </header>

      {/* Single Focal Centerpiece: Logo + Current Level + Centered Round PLAY Button */}
      <main className="flex-1 flex flex-col items-center justify-center pb-8 gap-8">
        <div className="flex flex-col items-center text-center select-none">
          <img
            src="/assets/aistudio/file_00000000cc288246b794bd8d114131e8_6a4e66f9.png"
            alt={t.gameTitle}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-[26px] shadow-[0_14px_34px_-10px_rgba(15,37,71,0.3)] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.7)] mb-5 object-cover"
          />
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F2547] dark:text-white font-mono-nums">
            {t.level} {save.currentLevel}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
            {t.tiers[currentTier]}
          </p>
        </div>

        {/* Large Centered Round PLAY Button */}
        <div className="relative flex items-center justify-center">
          {/* Subtle outer concentric halo */}
          <div
            className="absolute w-48 h-48 sm:w-52 sm:h-52 rounded-full border border-[#0F2547]/10 dark:border-sky-400/15 pointer-events-none"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => handleAction(() => onStartClassic(save.currentLevel))}
            aria-label={`${t.play} ${t.level} ${save.currentLevel}`}
            className="w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-[#0F2547] hover:bg-[#163461] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 shadow-[0_20px_48px_-12px_rgba(15,37,71,0.45)] dark:shadow-[0_20px_48px_-12px_rgba(56,189,248,0.42)] active:scale-95 transition-all duration-150 flex flex-col items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/50"
          >
            <Play className="w-11 h-11 fill-current ml-1.5" />
            <span className="text-sm font-bold tracking-[0.18em] uppercase">
              {t.play}
            </span>
          </button>
        </div>
      </main>

      {/* Quiet bottom balance spacer */}
      <div className="h-6" aria-hidden="true" />
    </div>
  );
};
