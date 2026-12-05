import React from 'react';
import { BOARD_THEMES } from '../data/customization';
import { DIR_DELTAS, getArrowHeadCell, getExitRay } from '../engine/levelLogic';
import { ArrowPiece, ArrowSkinId, BoardThemeId } from '../types/game';
import { ArrowSvg } from './ArrowSvg';

export interface BlockedVisualEffect {
  arrowId: number;
  blockerId: number | null;
  blockerCell: { r: number; c: number } | null;
}

interface GameBoardProps {
  rows: number;
  cols: number;
  arrows: ArrowPiece[];
  escapingIds: Set<number>;
  blockedEffect: BlockedVisualEffect | null;
  hintArrowId: number | null;
  skin: ArrowSkinId;
  themeId: BoardThemeId;
  darkMode: boolean;
  disabled?: boolean;
  onArrowTap: (arrow: ArrowPiece) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  rows,
  cols,
  arrows,
  escapingIds,
  blockedEffect,
  hintArrowId,
  skin,
  themeId,
  darkMode,
  disabled = false,
  onArrowTap,
}) => {
  const theme = BOARD_THEMES.find((t) => t.id === themeId) ?? BOARD_THEMES[0];
  const boardBg = darkMode ? theme.darkBoard : theme.lightBoard;
  const dotColor = darkMode ? 'rgba(148, 163, 184, 0.24)' : 'rgba(15, 37, 71, 0.14)';
  const guideLineColor = darkMode ? 'rgba(148, 163, 184, 0.06)' : 'rgba(15, 37, 71, 0.045)';

  // Scale board cleanly for mobile portrait viewports across 3x3 up to 10x10
  const maxDim = Math.max(rows, cols);
  const aspectStyle: React.CSSProperties = {
    aspectRatio: `${cols} / ${rows}`,
    backgroundColor: boardBg,
    maxWidth: maxDim <= 4 ? '310px' : maxDim <= 6 ? '365px' : '405px',
  };

  // Compute hint exit trajectory line if a hint arrow is active
  const hintedArrow = hintArrowId !== null ? arrows.find((a) => a.id === hintArrowId) : null;
  const hintRay = hintedArrow ? getExitRay(hintedArrow, rows, cols) : [];
  const hintHead = hintedArrow ? getArrowHeadCell(hintedArrow) : null;

  // Compute blocked ray line if a blocked arrow was just tapped
  const blockedArrow =
    blockedEffect !== null ? arrows.find((a) => a.id === blockedEffect.arrowId) : null;
  const blockedHead = blockedArrow ? getArrowHeadCell(blockedArrow) : null;

  return (
    <div className="relative w-full flex items-center justify-center px-2">
      <div
        className="relative w-full rounded-[26px] p-3 sm:p-3.5 shadow-[0_16px_44px_-14px_rgba(15,37,71,0.14)] dark:shadow-[0_18px_48px_-12px_rgba(0,0,0,0.65)] border border-slate-200/80 dark:border-slate-700/60 overflow-hidden transition-colors duration-200"
        style={aspectStyle}
      >
        {/* Clean Dot-Matrix & Hairline Path Canvas */}
        <div className="relative w-full h-full">
          <svg
            viewBox={`0 0 ${cols * 100} ${rows * 100}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Ultra-subtle lane guide lines passing through node centers */}
            {Array.from({ length: rows }).map((_, r) => (
              <line
                key={`rh-${r}`}
                x1={24}
                y1={r * 100 + 50}
                x2={cols * 100 - 24}
                y2={r * 100 + 50}
                stroke={guideLineColor}
                strokeWidth={2}
              />
            ))}
            {Array.from({ length: cols }).map((_, c) => (
              <line
                key={`cv-${c}`}
                x1={c * 100 + 50}
                y1={24}
                x2={c * 100 + 50}
                y2={rows * 100 - 24}
                stroke={guideLineColor}
                strokeWidth={2}
              />
            ))}

            {/* Subtle intersection dots */}
            {Array.from({ length: rows * cols }).map((_, idx) => {
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              return (
                <circle
                  key={`dot-${idx}`}
                  cx={c * 100 + 50}
                  cy={r * 100 + 50}
                  r={maxDim >= 8 ? 5.5 : 5}
                  fill={dotColor}
                />
              );
            })}
          </svg>

          {/* Hint trajectory guide overlay */}
          {hintedArrow && hintHead && (
            <svg
              viewBox={`0 0 ${cols * 100} ${rows * 100}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              aria-hidden="true"
            >
              {(() => {
                const startX = hintHead.c * 100 + 50;
                const startY = hintHead.r * 100 + 50;
                const delta = DIR_DELTAS[hintedArrow.dir];
                const lastCell = hintRay.length > 0 ? hintRay[hintRay.length - 1] : hintHead;
                const endX = lastCell.c * 100 + 50 + delta.c * 45;
                const endY = lastCell.r * 100 + 50 + delta.r * 45;
                return (
                  <line
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke="#06B6D4"
                    strokeWidth={7}
                    strokeDasharray="12 12"
                    strokeLinecap="round"
                    opacity={0.7}
                  />
                );
              })()}
            </svg>
          )}

          {/* Blocked impact ray overlay */}
          {blockedArrow && blockedHead && blockedEffect?.blockerCell && (
            <svg
              viewBox={`0 0 ${cols * 100} ${rows * 100}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              aria-hidden="true"
            >
              <line
                x1={blockedHead.c * 100 + 50}
                y1={blockedHead.r * 100 + 50}
                x2={blockedEffect.blockerCell.c * 100 + 50}
                y2={blockedEffect.blockerCell.r * 100 + 50}
                stroke="#EF4444"
                strokeWidth={6}
                strokeDasharray="10 10"
                strokeLinecap="round"
                opacity={0.8}
              />
            </svg>
          )}

          {/* Interactive Connected Line-Path Arrow Layer */}
          <div className="absolute inset-0 pointer-events-none z-20">
            {arrows.map((arrow) => {
              const isHoriz = arrow.dir === 'L' || arrow.dir === 'R';
              const spanCols = isHoriz ? arrow.length : 1;
              const spanRows = isHoriz ? 1 : arrow.length;

              const leftPct = (arrow.c / cols) * 100;
              const topPct = (arrow.r / rows) * 100;
              const widthPct = (spanCols / cols) * 100;
              const heightPct = (spanRows / rows) * 100;

              const isEscaping = escapingIds.has(arrow.id);
              const isBlocked = blockedEffect?.arrowId === arrow.id;
              const isBlockerFlash = blockedEffect?.blockerId === arrow.id;
              const isHinted = hintArrowId === arrow.id;

              const delta = DIR_DELTAS[arrow.dir];
              const escapeTx = delta.c * (cols + 2) * 100;
              const escapeTy = delta.r * (rows + 2) * 100;

              const nudgeStyle = isBlocked
                ? ({
                    '--nudge-x': `${delta.c * 10}px`,
                    '--nudge-y': `${delta.r * 10}px`,
                  } as React.CSSProperties)
                : undefined;

              const state = isBlocked
                ? 'blocked'
                : isBlockerFlash
                  ? 'blockerFlash'
                  : isHinted
                    ? 'hinted'
                    : 'normal';

              return (
                <button
                  key={arrow.id}
                  type="button"
                  disabled={disabled || isEscaping}
                  onClick={() => onArrowTap(arrow)}
                  aria-label={`Arrow ${arrow.dir} at row ${arrow.r + 1} column ${arrow.c + 1}`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    transform: isEscaping
                      ? `translate3d(${escapeTx}%, ${escapeTy}%, 0)`
                      : 'translate3d(0, 0, 0)',
                    opacity: isEscaping ? 0 : 1,
                    ...nudgeStyle,
                  }}
                  className={[
                    'pointer-events-auto absolute transition-[transform,opacity] duration-220 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl cursor-pointer active:scale-95',
                    isBlocked ? 'animate-arrow-shake z-30' : '',
                    isHinted ? 'animate-hint-pulse z-30' : '',
                  ].join(' ')}
                >
                  <ArrowSvg
                    dir={arrow.dir}
                    length={arrow.length}
                    tone={arrow.tone}
                    skin={skin}
                    darkMode={darkMode}
                    state={state}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
