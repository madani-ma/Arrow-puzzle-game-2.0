import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  HelpCircle,
  Home,
  Infinity as InfinityIcon,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Star,
  Timer,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { Translations } from '../data/localization';
import { TOTAL_CAMPAIGN_LEVELS } from '../engine/levelGenerator';
import { getBlockingInfo, pickBestHintArrow } from '../engine/levelLogic';
import { ArrowPiece, GameMode, LevelData, SaveState } from '../types/game';
import { BlockedVisualEffect, GameBoard } from './GameBoard';

interface GameScreenProps {
  mode: GameMode;
  level: LevelData;
  save: SaveState;
  t: Translations;
  timeChallengeScore?: number;
  timeChallengeSolved?: number;
  timeRemainingSec?: number;
  onTickTimeChallenge?: () => void;
  onRecordArrowEscaped: () => void;
  onUseHint: () => boolean;
  onCompleteLevel: (result: {
    moves: number;
    mistakes: number;
    durationSec: number;
    stars: number;
  }) => { hintEarned: boolean };
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onExitHome: () => void;
  onToggleSound: () => void;
}

type ModalState = 'NONE' | 'PAUSED' | 'VICTORY' | 'GAME_OVER' | 'TIME_UP';

const MAX_MISTAKES = 3;
const LEVEL_TIMER_SECONDS = 40;

export const GameScreen: React.FC<GameScreenProps> = ({
  mode,
  level,
  save,
  t,
  timeChallengeScore = 0,
  timeChallengeSolved = 0,
  timeRemainingSec = 90,
  onTickTimeChallenge,
  onRecordArrowEscaped,
  onUseHint,
  onCompleteLevel,
  onNextLevel,
  onReplayLevel,
  onExitHome,
  onToggleSound,
}) => {
  const [activeArrows, setActiveArrows] = useState<ArrowPiece[]>(() => level.arrows);
  const [exitingArrows, setExitingArrows] = useState<ArrowPiece[]>([]);
  const [escapingIds, setEscapingIds] = useState<Set<number>>(() => new Set());
  const [undoStack, setUndoStack] = useState<ArrowPiece[][]>([]);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [maxMistakesAllowed, setMaxMistakesAllowed] = useState(MAX_MISTAKES);
  const [hintsUsedInLevel, setHintsUsedInLevel] = useState(0);
  const [hintArrowId, setHintArrowId] = useState<number | null>(null);
  const [blockedEffect, setBlockedEffect] = useState<BlockedVisualEffect | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>('NONE');
  const [earnedStars, setEarnedStars] = useState(3);
  const [hintEarnedNotice, setHintEarnedNotice] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [levelTimeLeft, setLevelTimeLeft] = useState(LEVEL_TIMER_SECONDS);

  const comboRef = useRef(0);
  const completedTriggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Reset local board state whenever a new level object arrives
  useEffect(() => {
    clearAllTimers();
    setActiveArrows(level.arrows);
    setExitingArrows([]);
    setEscapingIds(new Set());
    setUndoStack([]);
    setMoves(0);
    setMistakes(0);
    setMaxMistakesAllowed(MAX_MISTAKES);
    setHintsUsedInLevel(0);
    setHintArrowId(null);
    setBlockedEffect(null);
    setBannerMessage(null);
    setModalState('NONE');
    setHintEarnedNotice(false);
    setElapsedSec(0);
    setLevelTimeLeft(LEVEL_TIMER_SECONDS);
    comboRef.current = 0;
    completedTriggeredRef.current = false;
  }, [level, clearAllTimers]);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  // Gameplay timer (40s level countdown + Time Challenge tick)
  useEffect(() => {
    if (modalState !== 'NONE' || completedTriggeredRef.current) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (mode === 'time' && onTickTimeChallenge) {
        onTickTimeChallenge();
      } else {
        setLevelTimeLeft((prev) => Math.max(0, prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [modalState, mode, onTickTimeChallenge]);

  // Check Time Challenge or 40s level timer expiration
  useEffect(() => {
    if (completedTriggeredRef.current || modalState !== 'NONE') return;
    if (mode === 'time' && timeRemainingSec <= 0) {
      soundEngine.playLose();
      setModalState('TIME_UP');
    } else if (mode !== 'time' && levelTimeLeft <= 0) {
      soundEngine.playLose();
      setModalState('TIME_UP');
    }
  }, [mode, timeRemainingSec, levelTimeLeft, modalState]);

  const showTempBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    const tid = window.setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 1800);
    timersRef.current.push(tid);
  }, []);

  const handleRestartInternal = useCallback(() => {
    clearAllTimers();
    soundEngine.playButton();
    setActiveArrows(level.arrows);
    setExitingArrows([]);
    setEscapingIds(new Set());
    setUndoStack([]);
    setMoves(0);
    setMistakes(0);
    setMaxMistakesAllowed(MAX_MISTAKES);
    setHintsUsedInLevel(0);
    setHintArrowId(null);
    setBlockedEffect(null);
    setBannerMessage(null);
    setModalState('NONE');
    setElapsedSec(0);
    setLevelTimeLeft(LEVEL_TIMER_SECONDS);
    comboRef.current = 0;
    completedTriggeredRef.current = false;
  }, [clearAllTimers, level.arrows]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || modalState !== 'NONE') return;
    soundEngine.playButton();
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setActiveArrows(previous);
    setExitingArrows([]);
    setEscapingIds(new Set());
    setHintArrowId(null);
    setBlockedEffect(null);
    comboRef.current = 0;
  }, [undoStack, modalState]);

  const handleHint = useCallback(() => {
    if (modalState !== 'NONE') return;
    // If already showing a valid hint, don't charge again
    if (hintArrowId !== null && activeArrows.some((a) => a.id === hintArrowId)) {
      soundEngine.playHint();
      return;
    }

    const best = pickBestHintArrow(activeArrows, level.rows, level.cols);
    if (!best) return;

    if (!onUseHint()) {
      soundEngine.playBlocked();
      showTempBanner(t.noHintsLeft);
      return;
    }

    soundEngine.playHint();
    setHintsUsedInLevel((prev) => prev + 1);
    setHintArrowId(best.id);
    setBlockedEffect(null);
  }, [modalState, hintArrowId, activeArrows, level.rows, level.cols, onUseHint, showTempBanner, t.noHintsLeft]);

  const handleArrowTap = useCallback(
    (arrow: ArrowPiece) => {
      if (modalState !== 'NONE' || completedTriggeredRef.current) return;
      soundEngine.unlockFromGesture();

      const info = getBlockingInfo(arrow, activeArrows, level.rows, level.cols);

      if (!info.blocked) {
        // Valid escape!
        soundEngine.playSelect();
        soundEngine.playEscape(comboRef.current);
        comboRef.current += 1;
        onRecordArrowEscaped();

        const nextMoves = moves + 1;
        setMoves(nextMoves);
        setUndoStack((prev) => [...prev, activeArrows]);
        setHintArrowId(null);
        setBlockedEffect(null);
        setBannerMessage(null);

        const nextActive = activeArrows.filter((a) => a.id !== arrow.id);
        setActiveArrows(nextActive);
        setExitingArrows((prev) => [...prev, arrow]);

        // Trigger exit slide on next frame so CSS transition runs smoothly
        requestAnimationFrame(() => {
          setEscapingIds((prev) => {
            const next = new Set(prev);
            next.add(arrow.id);
            return next;
          });
        });

        const cleanupTimer = window.setTimeout(() => {
          setExitingArrows((prev) => prev.filter((a) => a.id !== arrow.id));
          setEscapingIds((prev) => {
            const next = new Set(prev);
            next.delete(arrow.id);
            return next;
          });
        }, 250);
        timersRef.current.push(cleanupTimer);

        // Check Win Condition
        if (nextActive.length === 0) {
          completedTriggeredRef.current = true;
          const stars =
            mistakes === 0 && hintsUsedInLevel === 0
              ? 3
              : mistakes <= 1 && hintsUsedInLevel <= 1
                ? 2
                : 1;
          setEarnedStars(stars);

          const winTimer = window.setTimeout(() => {
            soundEngine.playWin();
            const res = onCompleteLevel({
              moves: nextMoves,
              mistakes,
              durationSec: elapsedSec,
              stars,
            });
            setHintEarnedNotice(res.hintEarned);
            if (mode !== 'time') {
              setModalState('VICTORY');
            }
          }, 260);
          timersRef.current.push(winTimer);
        }
      } else {
        // Blocked!
        comboRef.current = 0;
        soundEngine.playBlocked();
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        setMoves((prev) => prev + 1);
        setBlockedEffect({
          arrowId: arrow.id,
          blockerId: info.blocker?.id ?? null,
          blockerCell: info.blockerCell,
        });
        showTempBanner(t.blockedMessage);

        const clearBlockTimer = window.setTimeout(() => {
          setBlockedEffect((curr) =>
            curr?.arrowId === arrow.id ? null : curr
          );
        }, 420);
        timersRef.current.push(clearBlockTimer);

        if (save.settings.mistakeLimitEnabled && nextMistakes >= maxMistakesAllowed) {
          const failTimer = window.setTimeout(() => {
            soundEngine.playLose();
            setModalState('GAME_OVER');
          }, 300);
          timersRef.current.push(failTimer);
        }
      }
    },
    [
      modalState,
      activeArrows,
      level.rows,
      level.cols,
      moves,
      mistakes,
      hintsUsedInLevel,
      elapsedSec,
      mode,
      maxMistakesAllowed,
      save.settings.mistakeLimitEnabled,
      onRecordArrowEscaped,
      onCompleteLevel,
      showTempBanner,
      t.blockedMessage,
    ]
  );

  // Keyboard shortcuts for desktop convenience
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalState((curr) =>
          curr === 'NONE' ? 'PAUSED' : curr === 'PAUSED' ? 'NONE' : curr
        );
      } else if (modalState === 'NONE') {
        if (e.key === 'h' || e.key === 'H') handleHint();
        if (e.key === 'z' || e.key === 'Z') handleUndo();
        if (e.key === 'r' || e.key === 'R') handleRestartInternal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalState, handleHint, handleUndo, handleRestartInternal]);

  const renderedArrows = useMemo(() => {
    const map = new Map<number, ArrowPiece>();
    for (const a of activeArrows) map.set(a.id, a);
    for (const a of exitingArrows) map.set(a.id, a);
    return Array.from(map.values());
  }, [activeArrows, exitingArrows]);

  const tutorialText = useMemo(() => {
    if (mode !== 'classic' || !level.tutorialKey) return null;
    switch (level.tutorialKey) {
      case 'introTap':
        return t.tutorialIntroTap;
      case 'introBlocker':
        return t.tutorialIntroBlocker;
      case 'introChain':
        return t.tutorialIntroChain;
      case 'introLong':
        return t.tutorialIntroLong;
    }
  }, [mode, level.tutorialKey, t]);

  const modeHeaderTitle = useMemo(() => {
    if (mode === 'daily') return t.dailyChallenge;
    if (mode === 'time') return t.timeChallenge;
    if (mode === 'endless') return `${t.endlessMode} #${level.levelNumber}`;
    return `${t.level} ${level.levelNumber}`;
  }, [mode, level.levelNumber, t]);

  const heartsLeft = Math.max(0, maxMistakesAllowed - mistakes);

  return (
    <div className="h-full flex flex-col justify-between px-4 py-4 sm:px-6 sm:py-5 relative">
      {/* Compact Top HUD */}
      <header className="flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            setModalState('PAUSED');
          }}
          aria-label={t.pause}
          className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-center text-[#0F2547] dark:text-slate-100 cursor-pointer shrink-0"
        >
          <Pause className="w-5 h-5" />
        </button>

        <div className="text-center min-w-0">
          <div className="font-bold text-base sm:text-lg text-[#0F2547] dark:text-white truncate leading-tight">
            {modeHeaderTitle}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-nums flex items-center justify-center gap-1.5">
            <span>{t.tiers[level.tier]}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeArrows.length}/{level.arrows.length}
            </span>
          </div>
        </div>

        {/* Right HUD Status: 40s Countdown Timer & Hearts */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          {mode === 'time' ? (
            <div
              className={`flex items-center gap-1.5 font-mono-nums font-bold text-sm px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border ${
                timeRemainingSec <= 10
                  ? 'border-red-300 text-red-600 dark:border-red-700 dark:text-red-400'
                  : 'border-slate-200/80 dark:border-slate-700 text-[#0F2547] dark:text-slate-100'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>{timeRemainingSec}s</span>
            </div>
          ) : (
            <>
              <div
                aria-label={`${levelTimeLeft}s`}
                className={`flex items-center gap-1 font-mono-nums font-bold text-xs px-2 py-1.5 rounded-xl bg-white dark:bg-slate-800 border transition-colors ${
                  levelTimeLeft <= 10
                    ? 'border-red-300 text-red-600 dark:border-red-700 dark:text-red-400'
                    : 'border-slate-200/80 dark:border-slate-700 text-[#0F2547] dark:text-slate-100'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>{levelTimeLeft}s</span>
              </div>

              {save.settings.mistakeLimitEnabled ? (
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`${heartsLeft} ${t.mistakes}`}
                >
                  {Array.from({ length: maxMistakesAllowed }).map((_, idx) => (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 transition-transform duration-150 ${
                        idx < heartsLeft
                          ? 'text-red-500 fill-red-500 scale-100'
                          : 'text-slate-300 dark:text-slate-700 scale-90'
                      }`}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 font-mono-nums text-xs">
                  <InfinityIcon className="w-4 h-4 text-[#0EA5E9]" />
                </div>
              )}
            </>
          )}
        </div>
      </header>

      {/* Secondary Context Strip: Time Challenge Score OR Tutorial Hint OR Blocked Alert */}
      <div className="min-h-[34px] flex items-center justify-center px-2 text-center">
        {bannerMessage ? (
          <p className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 animate-pop-in">
            {bannerMessage}
          </p>
        ) : mode === 'time' ? (
          <div className="text-xs font-mono-nums text-slate-600 dark:text-slate-300 flex items-center gap-3">
            <span>Solved: {timeChallengeSolved}</span>
            <span aria-hidden="true">·</span>
            <span>Score: {timeChallengeScore}</span>
          </div>
        ) : tutorialText ? (
          <p className="text-xs sm:text-sm text-[#0F2547] dark:text-sky-300 flex items-center gap-1.5 max-w-sm">
            <HelpCircle className="w-4 h-4 shrink-0 text-[#0EA5E9]" />
            <span>{tutorialText}</span>
          </p>
        ) : (
          <div className="text-xs text-slate-400 dark:text-slate-500 font-mono-nums">
            {t.moves}: {moves}
          </div>
        )}
      </div>

      {/* Center Unobstructed Playfield */}
      <main className="flex-1 flex items-center justify-center my-1">
        <GameBoard
          rows={level.rows}
          cols={level.cols}
          arrows={renderedArrows}
          escapingIds={escapingIds}
          blockedEffect={blockedEffect}
          hintArrowId={hintArrowId}
          skin={save.selectedSkin}
          themeId={save.selectedTheme}
          darkMode={save.settings.darkMode}
          disabled={modalState !== 'NONE'}
          onArrowTap={handleArrowTap}
        />
      </main>

      {/* Bottom Ergonomic Touch Action Bar */}
      <footer className="grid grid-cols-4 gap-2 pt-2 shrink-0">
        <button
          type="button"
          disabled={undoStack.length === 0}
          onClick={handleUndo}
          className="h-13 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70 flex flex-col items-center justify-center gap-0.5 text-[#0F2547] dark:text-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed active:scale-95 transition-transform"
        >
          <Undo2 className="w-4 h-4" />
          <span className="text-[11px] font-semibold">{t.undo}</span>
        </button>

        <button
          type="button"
          onClick={handleRestartInternal}
          className="h-13 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70 flex flex-col items-center justify-center gap-0.5 text-[#0F2547] dark:text-slate-100 cursor-pointer active:scale-95 transition-transform"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-[11px] font-semibold">{t.restart}</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          className="h-13 rounded-2xl bg-[#0EA5E9]/12 dark:bg-cyan-500/15 border border-sky-300/70 dark:border-cyan-500/40 flex flex-col items-center justify-center gap-0.5 text-[#0F2547] dark:text-cyan-300 cursor-pointer active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-1">
            <Lightbulb className="w-4 h-4 text-[#06B6D4]" />
            <span className="font-mono-nums text-xs font-bold">{save.hints}</span>
          </div>
          <span className="text-[11px] font-semibold">{t.hint}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playButton();
            onToggleSound();
          }}
          aria-label={t.sound}
          className="h-13 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70 flex flex-col items-center justify-center gap-0.5 text-[#0F2547] dark:text-slate-100 cursor-pointer active:scale-95 transition-transform"
        >
          {save.settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
          <span className="text-[11px] font-semibold">
            {save.settings.soundEnabled ? 'On' : 'Off'}
          </span>
        </button>
      </footer>

      {/* Modal Overlay Layer */}
      {modalState !== 'NONE' && (
        <div className="absolute inset-0 z-40 bg-slate-950/55 flex items-center justify-center p-5 animate-pop-in">
          {/* Confetti Particles on Victory */}
          {modalState === 'VICTORY' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center">
              {Array.from({ length: 18 }).map((_, idx) => {
                const cx = (idx - 9) * 18 + (idx % 2 === 0 ? 8 : -8);
                const cr = (idx % 2 === 0 ? 1 : -1) * (160 + idx * 15);
                const colors = ['#0EA5E9', '#22D3EE', '#10B981', '#F59E0B', '#0F2547'];
                return (
                  <span
                    key={idx}
                    className="w-2.5 h-2.5 rounded-sm absolute top-1/4 animate-confetti"
                    style={
                      {
                        backgroundColor: colors[idx % colors.length],
                        '--cx': `${cx}px`,
                        '--cr': `${cr}deg`,
                        animationDelay: `${(idx % 5) * 45}ms`,
                      } as React.CSSProperties
                    }
                  />
                );
              })}
            </div>
          )}

          <div className="w-full max-w-xs rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl text-center relative z-10">
            {modalState === 'PAUSED' && (
              <>
                <h3 className="text-xl font-bold text-[#0F2547] dark:text-white">
                  {t.pause}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-nums">
                  {modeHeaderTitle} · {t.tiers[level.tier]}
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      setModalState('NONE');
                    }}
                    className="w-full py-3 rounded-xl bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.resume}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartInternal}
                    className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F2547] dark:text-slate-100 font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.restart}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      onExitHome();
                    }}
                    className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    <span>{t.home}</span>
                  </button>
                </div>
              </>
            )}

            {modalState === 'VICTORY' && (
              <>
                <div className="flex items-center justify-center gap-2 mb-3">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-9 h-9 transition-transform ${
                        earnedStars >= s
                          ? 'text-amber-400 fill-amber-400 scale-105'
                          : 'text-slate-200 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <h3 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
                  {t.levelCompleted}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {modeHeaderTitle} · {t.tiers[level.tier]}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 py-3 px-2 rounded-2xl bg-slate-50 dark:bg-slate-800/80 font-mono-nums">
                  <div>
                    <div className="text-lg font-bold text-[#0F2547] dark:text-white">
                      {moves}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.moves}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#0F2547] dark:text-white">
                      {mistakes}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.mistakes}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#0F2547] dark:text-white">
                      {elapsedSec}s
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Time
                    </div>
                  </div>
                </div>

                {hintEarnedNotice && (
                  <div className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    +1 Bonus Hint Earned!
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5">
                  {(mode !== 'classic' || level.levelNumber < TOTAL_CAMPAIGN_LEVELS) &&
                    mode !== 'daily' && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playButton();
                          onNextLevel();
                        }}
                        className="w-full py-3.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>{t.nextLevel}</span>
                      </button>
                    )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButton();
                        onReplayLevel();
                      }}
                      className="py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F2547] dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t.replay}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButton();
                        onExitHome();
                      }}
                      className="py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F2547] dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Home className="w-4 h-4" />
                      <span>{t.home}</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {modalState === 'GAME_OVER' && (
              <>
                <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-500 flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0F2547] dark:text-white">
                  {t.outOfMistakes}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeArrows.length} arrows remaining on board
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleRestartInternal}
                    className="w-full py-3.5 rounded-xl bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.retryLevel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      setMaxMistakesAllowed((m) => m + 1);
                      setModalState('NONE');
                    }}
                    className="w-full py-3 rounded-xl bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-400 font-semibold text-sm cursor-pointer"
                  >
                    {t.secondWind}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      onExitHome();
                    }}
                    className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-sm cursor-pointer"
                  >
                    {t.home}
                  </button>
                </div>
              </>
            )}

            {modalState === 'TIME_UP' && (
              <>
                <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-500 flex items-center justify-center mx-auto mb-3">
                  <Timer className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0F2547] dark:text-white">
                  {t.timeUp}
                </h3>

                {mode === 'time' ? (
                  <div className="mt-4 grid grid-cols-2 gap-2 py-3 px-2 rounded-2xl bg-slate-50 dark:bg-slate-800/80 font-mono-nums">
                    <div>
                      <div className="text-xl font-bold text-[#0F2547] dark:text-white">
                        {timeChallengeSolved}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Solved
                      </div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-[#0F2547] dark:text-white">
                        {timeChallengeScore}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Score
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {activeArrows.length} arrows remaining on board
                  </p>
                )}

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (mode === 'time') {
                        soundEngine.playButton();
                        onReplayLevel();
                      } else {
                        handleRestartInternal();
                      }
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#0F2547] dark:bg-sky-500 text-white dark:text-slate-950 font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{mode === 'time' ? t.replay : t.retryLevel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playButton();
                      onExitHome();
                    }}
                    className="w-full py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-sm cursor-pointer"
                  >
                    {t.home}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
