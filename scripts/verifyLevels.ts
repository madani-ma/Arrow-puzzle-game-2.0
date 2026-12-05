import {
  TOTAL_CAMPAIGN_LEVELS,
  generateDailyLevel,
  generateEndlessLevel,
  generateLevel,
} from '../src/engine/levelGenerator';
import {
  getBlockingInfo,
  getBoardSignature,
  pickBestHintArrow,
  solveAndAnalyzeBoard,
} from '../src/engine/levelLogic';
import { ArrowPiece } from '../src/types/game';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

// 1. Test explicit 4-direction collision detection
{
  const testArrows: ArrowPiece[] = [
    { id: 1, r: 2, c: 2, length: 1, dir: 'U', tone: 'navy' },
    { id: 2, r: 0, c: 2, length: 1, dir: 'R', tone: 'sky' }, // blocks #1 (U)
    { id: 3, r: 2, c: 4, length: 1, dir: 'D', tone: 'cyan' },
    { id: 4, r: 2, c: 0, length: 1, dir: 'L', tone: 'navy' },
    { id: 5, r: 4, c: 4, length: 1, dir: 'D', tone: 'sky' },
  ];

  // #1 pointing U is blocked by #2 at (0,2)
  const b1 = getBlockingInfo(testArrows[0], testArrows, 5, 5);
  assert(b1.blocked && b1.blocker?.id === 2, 'UP arrow collision check failed');

  // #2 pointing R has clear ray (0,3)..(0,4)
  const b2 = getBlockingInfo(testArrows[1], testArrows, 5, 5);
  assert(!b2.blocked, 'RIGHT arrow clear check failed');

  // #3 pointing D is blocked by #5 at (4,4)
  const b3 = getBlockingInfo(testArrows[2], testArrows, 5, 5);
  assert(b3.blocked && b3.blocker?.id === 5, 'DOWN arrow collision check failed');

  // #4 pointing L at col 0 is clear
  const b4 = getBlockingInfo(testArrows[3], testArrows, 5, 5);
  assert(!b4.blocked, 'LEFT arrow clear check failed');
}

// 2. Test all 1,050 campaign levels
const signatures = new Set<string>();
const tierStats: Record<string, { count: number; avgScore: number; avgDepth: number }> = {};

const t0 = Date.now();
for (let lvl = 1; lvl <= TOTAL_CAMPAIGN_LEVELS; lvl++) {
  const data = generateLevel(lvl);
  assert(data.arrows.length >= 2, `Level ${lvl} has too few arrows (${data.arrows.length})`);
  assert(
    data.solutionOrder.length === data.arrows.length,
    `Level ${lvl} solutionOrder length mismatch`
  );

  // Playback full solution step-by-step verifying every single move is unblocked
  let remaining = [...data.arrows];
  for (const arrowId of data.solutionOrder) {
    const target = remaining.find((a) => a.id === arrowId);
    assert(!!target, `Level ${lvl}: missing arrow ${arrowId} in playback`);
    const info = getBlockingInfo(target!, remaining, data.rows, data.cols);
    assert(
      !info.blocked,
      `Level ${lvl}: solution step arrow ${arrowId} is blocked by ${info.blocker?.id}`
    );
    remaining = remaining.filter((a) => a.id !== arrowId);
  }
  assert(remaining.length === 0, `Level ${lvl}: board not cleared after solution playback`);

  // Verify hint picker always returns an unblocked arrow
  const hint = pickBestHintArrow(data.arrows, data.rows, data.cols);
  assert(!!hint, `Level ${lvl}: no hint arrow available`);
  const hintBlock = getBlockingInfo(hint!, data.arrows, data.rows, data.cols);
  assert(!hintBlock.blocked, `Level ${lvl}: hint returned a blocked arrow!`);

  // Verify solveAndAnalyzeBoard agrees
  const recheck = solveAndAnalyzeBoard(data.arrows, data.rows, data.cols);
  assert(recheck.solvable, `Level ${lvl}: recheck not solvable`);

  const sig = getBoardSignature(data.arrows, data.rows, data.cols);
  assert(!signatures.has(sig), `Level ${lvl}: duplicate board signature detected`);
  signatures.add(sig);

  if (!tierStats[data.tier]) {
    tierStats[data.tier] = { count: 0, avgScore: 0, avgDepth: 0 };
  }
  tierStats[data.tier].count++;
  tierStats[data.tier].avgScore += data.difficultyScore;
  tierStats[data.tier].avgDepth += data.maxChainDepth;
}

// 3. Test Daily & Endless levels
for (let d = 1; d <= 10; d++) {
  const daily = generateDailyLevel(`2026-12-${String(d).padStart(2, '0')}`);
  const check = solveAndAnalyzeBoard(daily.arrows, daily.rows, daily.cols);
  assert(check.solvable, `Daily ${d} not solvable`);
}

for (let r = 1; r <= 30; r++) {
  const endless = generateEndlessLevel(r, 123456);
  const check = solveAndAnalyzeBoard(endless.arrows, endless.rows, endless.cols);
  assert(check.solvable, `Endless round ${r} not solvable`);
}

const elapsedMs = Date.now() - t0;
console.log(`SUCCESS: Verified all ${TOTAL_CAMPAIGN_LEVELS} campaign levels + Daily + Endless in ${elapsedMs}ms`);
for (const [tier, s] of Object.entries(tierStats)) {
  console.log(
    `  ${tier}: ${s.count} levels | avgScore=${(s.avgScore / s.count).toFixed(1)} | avgChainDepth=${(s.avgDepth / s.count).toFixed(1)}`
  );
}
