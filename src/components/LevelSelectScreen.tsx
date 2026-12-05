import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, Navigation, Star } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { Translations } from '../data/localization';
import { TOTAL_CAMPAIGN_LEVELS } from '../engine/levelGenerator';
import { getTierForLevel } from '../engine/levelLogic';
import { DifficultyTier, SaveState } from '../types/game';

interface LevelSelectScreenProps {
  save: SaveState;
  t: Translations;
  onSelectLevel: (levelNumber: number) => void;
  onBack: () => void;
}

interface TierRange {
  id: DifficultyTier;
  start: number;
  end: number;
}

const TIER_RANGES: TierRange[] = [
  { id: 'easy', start: 1, end: 10 },
  { id: 'hard', start: 11, end: 50 },
  { id: 'extreme', start: 51, end: TOTAL_CAMPAIGN_LEVELS },
];

const EXTREME_PAGES = [
  { label: '51–250', start: 51, end: 250 },
  { label: '251–450', start: 251, end: 450 },
  { label: '451–650', start: 451, end: 650 },
  { label: '651–850', start: 651, end: 850 },
  { label: '851–1050', start: 851, end: TOTAL_CAMPAIGN_LEVELS },
];

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  save,
  t,
  onSelectLevel,
  onBack,
}) => {
  const [activeTier, setActiveTier] = useState<DifficultyTier>(() =>
    getTierForLevel(save.currentLevel)
  );
  const [extremePageIdx, setExtremePageIdx] = useState(() => {
    if (save.currentLevel <= 50) return 0;
    const idx = EXTREME_PAGES.findIndex(
      (p) => save.currentLevel >= p.start && save.currentLevel <= p.end
    );
    return idx >= 0 ? idx : 0;
  });

  const range = useMemo(
    () => TIER_RANGES.find((r) => r.id === activeTier) ?? TIER_RANGES[0],
    [activeTier]
  );

  const visibleStart =
    activeTier === 'extreme' ? EXTREME_PAGES[extremePageIdx].start : range.start;
  const visibleEnd =
    activeTier === 'extreme' ? EXTREME_PAGES[extremePageIdx].end : range.end;

  const levelNumbers = useMemo(() => {
    const arr: number[] = [];
    for (let i = visibleStart; i <= visibleEnd; i++) {
      arr.push(i);
    }
    return arr;
  }, [visibleStart, visibleEnd]);

  const tierCompletedCount = useMemo(() => {
    let count = 0;
    for (let i = range.start; i <= range.end; i++) {
      if (save.completedLevels[i]) count++;
    }
    return count;
  }, [range, save.completedLevels]);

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

        <div className="text-center">
          <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
            {t.levelSelect}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
            {save.stats.levelsCompleted} / {TOTAL_CAMPAIGN_LEVELS} {t.completed}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onSelectLevel(save.highestUnlockedLevel);
          }}
          title={`${t.continueLevel} ${save.highestUnlockedLevel}`}
          className="h-11 px-3 rounded-xl bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span className="font-mono-nums">{save.highestUnlockedLevel}</span>
        </button>
      </header>

      {/* Tier Selector Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 mb-2.5">
        {TIER_RANGES.map((tr) => {
          const isActive = tr.id === activeTier;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setActiveTier(tr.id);
              }}
              className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap truncate cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-[#0F2547] dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F2547] dark:hover:text-slate-200'
              }`}
            >
              {t.tiers[tr.id]} ({tr.start}–{tr.end})
            </button>
          );
        })}
      </div>

      {/* Sub-range Pager for Extreme (51-1050) */}
      {activeTier === 'extreme' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-1">
          {EXTREME_PAGES.map((pg, idx) => (
            <button
              key={pg.label}
              type="button"
              onClick={() => {
                soundEngine.playButton();
                setExtremePageIdx(idx);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-nums font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                idx === extremePageIdx
                  ? 'bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-slate-700'
              }`}
            >
              {pg.label}
            </button>
          ))}
        </div>
      )}

      {/* Tier Info Strip */}
      <div className="flex items-center justify-between px-1 pb-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono-nums">
        <span>
          {t.tiers[activeTier]} · {range.start}–{range.end}
        </span>
        <span>
          {tierCompletedCount}/{range.end - range.start + 1}
        </span>
      </div>

      {/* Scrollable Level Grid */}
      <div className="flex-1 overflow-y-auto pr-1 -mr-1">
        <div className="grid grid-cols-5 gap-2 pb-4">
          {levelNumbers.map((num) => {
            const progress = save.completedLevels[num];
            const isUnlocked = num <= save.highestUnlockedLevel;
            const isCurrent = num === save.highestUnlockedLevel;

            return (
              <button
                key={num}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  soundEngine.playButton();
                  onSelectLevel(num);
                }}
                className={[
                  'aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 border transition-all font-mono-nums text-sm font-bold',
                  isCurrent
                    ? 'bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 border-transparent shadow-md cursor-pointer active:scale-95'
                    : progress
                      ? 'bg-white dark:bg-slate-800/90 text-[#0F2547] dark:text-slate-100 border-emerald-300 dark:border-emerald-700/70 hover:border-sky-400 cursor-pointer active:scale-95'
                      : isUnlocked
                        ? 'bg-white dark:bg-slate-800/90 text-[#0F2547] dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-sky-400 cursor-pointer active:scale-95'
                        : 'bg-slate-100/80 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600 border-slate-200/50 dark:border-slate-800 cursor-not-allowed',
                ].join(' ')}
              >
                {isUnlocked ? (
                  <>
                    <span className="leading-none">{num}</span>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-2.5 h-2.5 ${
                            progress && progress.stars >= s
                              ? 'text-amber-400 fill-amber-400'
                              : isCurrent
                                ? 'text-white/35 dark:text-slate-950/35'
                                : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 opacity-60" />
                    <span className="text-[11px] font-medium opacity-75">{num}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
