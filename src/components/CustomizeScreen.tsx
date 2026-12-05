import React from 'react';
import { ArrowLeft, Check, Lock, Star } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ARROW_SKINS, BOARD_THEMES } from '../data/customization';
import { Translations } from '../data/localization';
import { ArrowSkinId, BoardThemeId, SaveState } from '../types/game';
import { ArrowSvg } from './ArrowSvg';

interface CustomizeScreenProps {
  save: SaveState;
  t: Translations;
  onSelectSkin: (skinId: ArrowSkinId) => void;
  onSelectTheme: (themeId: BoardThemeId) => void;
  onBack: () => void;
}

export const CustomizeScreen: React.FC<CustomizeScreenProps> = ({
  save,
  t,
  onSelectSkin,
  onSelectTheme,
  onBack,
}) => {
  return (
    <div className="h-full flex flex-col px-5 py-5 sm:px-6">
      {/* Header */}
      <header className="flex items-center justify-between pb-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onBack();
          }}
          aria-label={t.home}
          className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-[#0F2547] dark:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
          {t.customize}
        </h2>

        <div className="flex items-center gap-1.5 text-sm font-mono-nums font-bold text-[#0F2547] dark:text-slate-200">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>{save.stats.totalStars}</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-6 pb-6 pr-1 -mr-1">
        {/* Arrow Skins Section */}
        <section>
          <h3 className="text-sm font-bold text-[#0F2547] dark:text-slate-200 mb-3">
            {t.arrowSkins}
          </h3>
          <div className="space-y-2.5">
            {ARROW_SKINS.map((skin) => {
              const isUnlocked =
                save.unlockedSkins.includes(skin.id) ||
                save.stats.totalStars >= skin.unlockStars;
              const isSelected = save.selectedSkin === skin.id;

              return (
                <button
                  key={skin.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    soundEngine.playButton();
                    onSelectSkin(skin.id);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    isSelected
                      ? 'bg-sky-50/70 dark:bg-sky-950/40 border-[#0EA5E9] dark:border-sky-400 cursor-pointer'
                      : isUnlocked
                        ? 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 hover:border-sky-300 cursor-pointer'
                        : 'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200/50 dark:border-slate-800 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-11 shrink-0 flex items-center justify-center">
                      <ArrowSvg
                        dir="R"
                        length={2}
                        tone="navy"
                        skin={skin.id}
                        darkMode={save.settings.darkMode}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0F2547] dark:text-white truncate">
                        {skin.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {skin.description}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-xs font-semibold">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[#0EA5E9] dark:text-sky-400">
                        <Check className="w-4 h-4" />
                        {t.selected}
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-slate-500 dark:text-slate-300">
                        {t.select}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-mono-nums">
                        <Lock className="w-3.5 h-3.5" />
                        {skin.unlockStars}★
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Board Themes Section */}
        <section>
          <h3 className="text-sm font-bold text-[#0F2547] dark:text-slate-200 mb-3">
            {t.boardThemes}
          </h3>
          <div className="space-y-2.5">
            {BOARD_THEMES.map((theme) => {
              const isUnlocked =
                save.unlockedThemes.includes(theme.id) ||
                save.stats.totalStars >= theme.unlockStars;
              const isSelected = save.selectedTheme === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    soundEngine.playButton();
                    onSelectTheme(theme.id);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    isSelected
                      ? 'bg-sky-50/70 dark:bg-sky-950/40 border-[#0EA5E9] dark:border-sky-400 cursor-pointer'
                      : isUnlocked
                        ? 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 hover:border-sky-300 cursor-pointer'
                        : 'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200/50 dark:border-slate-800 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Swatch Preview: Mini Line-Path Board */}
                    <div
                      className="w-12 h-12 rounded-xl border border-slate-300/60 dark:border-slate-600/60 p-1.5 flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: save.settings.darkMode
                          ? theme.darkBoard
                          : theme.lightBoard,
                      }}
                    >
                      <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
                        <circle cx="10" cy="10" r="1.5" fill={save.settings.darkMode ? '#475569' : '#CBD5E1'} />
                        <circle cx="30" cy="10" r="1.5" fill={save.settings.darkMode ? '#475569' : '#CBD5E1'} />
                        <circle cx="10" cy="30" r="1.5" fill={save.settings.darkMode ? '#475569' : '#CBD5E1'} />
                        <circle cx="30" cy="30" r="1.5" fill={save.settings.darkMode ? '#475569' : '#CBD5E1'} />
                        <line x1="8" y1="12" x2="28" y2="12" stroke={save.settings.darkMode ? '#E2E8F0' : '#0F2547'} strokeWidth="3.5" strokeLinecap="round" />
                        <path d="M 23 7 L 29 12 L 23 17" fill="none" stroke={save.settings.darkMode ? '#E2E8F0' : '#0F2547'} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        <line x1="30" y1="28" x2="12" y2="28" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
                        <path d="M 17 23 L 11 28 L 17 33" fill="none" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0F2547] dark:text-white truncate">
                        {theme.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {theme.description}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-xs font-semibold">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[#0EA5E9] dark:text-sky-400">
                        <Check className="w-4 h-4" />
                        {t.selected}
                      </span>
                    ) : isUnlocked ? (
                      <span className="text-slate-500 dark:text-slate-300">
                        {t.select}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-mono-nums">
                        <Lock className="w-3.5 h-3.5" />
                        {theme.unlockStars}★
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
