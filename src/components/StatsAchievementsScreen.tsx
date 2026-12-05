import React from 'react';
import { ArrowLeft, CheckCircle2, Lock, Trophy } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ACHIEVEMENTS } from '../data/customization';
import { Translations } from '../data/localization';
import { TOTAL_CAMPAIGN_LEVELS } from '../engine/levelGenerator';
import { SaveState } from '../types/game';

interface StatsAchievementsScreenProps {
  save: SaveState;
  t: Translations;
  onBack: () => void;
}

export const StatsAchievementsScreen: React.FC<StatsAchievementsScreenProps> = ({
  save,
  t,
  onBack,
}) => {
  const { stats } = save;
  const accuracy =
    stats.totalMoves > 0
      ? Math.max(
          0,
          Math.round(((stats.totalMoves - stats.totalMistakes) / stats.totalMoves) * 100)
        )
      : 100;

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
          {t.statistics} & {t.achievements}
        </h2>

        <div className="w-11" aria-hidden="true" />
      </header>

      <div className="flex-1 overflow-y-auto space-y-6 pb-6 pr-1 -mr-1">
        {/* Metrics Grid */}
        <section className="grid grid-cols-2 gap-2.5">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-[#0F2547] dark:text-white font-mono-nums">
              {stats.levelsCompleted}
              <span className="text-xs font-medium text-slate-400">
                /{TOTAL_CAMPAIGN_LEVELS}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.levelsDone}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-amber-500 font-mono-nums">
              {stats.totalStars}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.totalStars}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-[#0EA5E9] font-mono-nums">
              {stats.perfectClears}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.perfectClears}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-emerald-500 font-mono-nums">
              {accuracy}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Move Accuracy
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-[#0F2547] dark:text-cyan-400 font-mono-nums">
              {stats.totalArrowsEscaped}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.arrowsEscaped}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
            <div className="text-2xl font-extrabold text-[#0F2547] dark:text-white font-mono-nums">
              {stats.bestEndlessStreak}
              <span className="text-xs font-medium text-slate-400 ml-1">
                / {stats.bestTimeChallengeSolved} blitz
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.bestStreak}
            </div>
          </div>
        </section>

        {/* Achievements List */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0F2547] dark:text-slate-200 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>{t.achievements}</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
              {save.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = save.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    unlocked
                      ? 'bg-white dark:bg-slate-800/90 border-emerald-300/80 dark:border-emerald-700/60'
                      : 'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200/60 dark:border-slate-800 opacity-80'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {unlocked ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0F2547] dark:text-white truncate">
                        {ach.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {ach.description}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right font-mono-nums">
                    <div className="text-xs font-bold text-[#0EA5E9]">
                      +{ach.hintReward} {t.hint}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {ach.progressText(save)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
