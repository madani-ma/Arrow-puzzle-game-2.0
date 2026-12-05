import {
  ArrowPiece,
  ArrowTone,
  Direction,
  LevelData,
} from '../types/game';
import {
  getArrowCells,
  getExitRay,
  getTierForLevel,
  solveAndAnalyzeBoard,
} from './levelLogic';
import { hashString, levelToSeed, SeededRNG } from './prng';

export const TOTAL_CAMPAIGN_LEVELS = 1050;

const TONES: readonly ArrowTone[] = ['navy', 'sky', 'cyan'];
const DIRECTIONS: readonly Direction[] = ['U', 'D', 'L', 'R'];

interface TierParams {
  rows: number;
  cols: number;
  targetArrows: number;
  minArrows: number;
  maxLength: 1 | 2 | 3;
  length2Chance: number;
  length3Chance: number;
  minDepth: number;
  tightnessWeight: number;
}

function makePiece(
  id: number,
  r: number,
  c: number,
  length: 1 | 2 | 3,
  dir: Direction,
  tone: ArrowTone = 'navy'
): ArrowPiece {
  return { id, r, c, length, dir, tone };
}

/**
 * Handcrafted levels 1..6 introduce every rule smoothly within the Easy tier (1..10).
 */
function getHandcraftedSpec(levelNumber: number): {
  rows: number;
  cols: number;
  arrows: ArrowPiece[];
  tutorialKey?: LevelData['tutorialKey'];
} | null {
  switch (levelNumber) {
    case 1:
      return {
        rows: 3,
        cols: 3,
        tutorialKey: 'introTap',
        arrows: [
          makePiece(1, 1, 0, 1, 'R', 'navy'),
          makePiece(2, 0, 2, 1, 'U', 'sky'),
        ],
      };
    case 2:
      return {
        rows: 3,
        cols: 3,
        tutorialKey: 'introBlocker',
        arrows: [
          makePiece(1, 1, 0, 1, 'R', 'navy'),
          makePiece(2, 1, 2, 1, 'U', 'cyan'),
          makePiece(3, 2, 1, 1, 'D', 'sky'),
        ],
      };
    case 3:
      return {
        rows: 4,
        cols: 4,
        tutorialKey: 'introChain',
        arrows: [
          makePiece(1, 2, 0, 1, 'R', 'navy'),
          makePiece(2, 2, 2, 1, 'D', 'sky'),
          makePiece(3, 3, 2, 1, 'L', 'cyan'),
          makePiece(4, 3, 1, 1, 'U', 'navy'),
        ],
      };
    case 4:
      return {
        rows: 4,
        cols: 4,
        tutorialKey: 'introLong',
        arrows: [
          makePiece(1, 1, 0, 2, 'R', 'navy'),
          makePiece(2, 0, 2, 2, 'U', 'cyan'),
          makePiece(3, 2, 1, 2, 'D', 'sky'),
          makePiece(4, 3, 2, 2, 'R', 'navy'),
        ],
      };
    case 5:
      return {
        rows: 4,
        cols: 4,
        arrows: [
          makePiece(1, 1, 0, 1, 'R', 'navy'),
          makePiece(2, 0, 2, 1, 'D', 'sky'),
          makePiece(3, 2, 3, 1, 'L', 'cyan'),
          makePiece(4, 3, 1, 1, 'U', 'navy'),
          makePiece(5, 0, 0, 1, 'L', 'sky'),
        ],
      };
    case 6:
      return {
        rows: 4,
        cols: 4,
        arrows: [
          makePiece(1, 0, 0, 2, 'R', 'navy'),
          makePiece(2, 0, 3, 2, 'D', 'sky'),
          makePiece(3, 2, 2, 2, 'L', 'cyan'),
          makePiece(4, 2, 0, 1, 'D', 'navy'),
          makePiece(5, 3, 0, 1, 'L', 'sky'),
        ],
      };
    default:
      return null;
  }
}

/**
 * Rebalanced difficulty curve:
 * - Levels 1–10: Easy (quick to solve, few arrows, short paths)
 * - Levels 11–50: Hard (noticeable jump in complexity, more arrows, deeper blocking)
 * - Levels 51–1050: Extreme (very high difficulty, large boards, dense interdependent arrows)
 */
function getTierParams(levelNumber: number): TierParams {
  if (levelNumber <= 10) {
    const t = Math.max(0, (levelNumber - 7) / 3);
    return {
      rows: 4,
      cols: 4,
      targetArrows: Math.round(5 + t * 2),
      minArrows: Math.round(4 + t * 2),
      maxLength: 2,
      length2Chance: 0.3,
      length3Chance: 0,
      minDepth: 2,
      tightnessWeight: 12,
    };
  }

  if (levelNumber <= 50) {
    const t = (levelNumber - 11) / (50 - 11);
    const rows = t < 0.28 ? 5 : t < 0.72 ? 6 : 7;
    const cols = t < 0.28 ? 5 : t < 0.85 ? 6 : 7;
    return {
      rows,
      cols,
      targetArrows: Math.round(14 + t * 14),
      minArrows: Math.round(11 + t * 12),
      maxLength: 3,
      length2Chance: 0.44,
      length3Chance: 0.16 + t * 0.1,
      minDepth: Math.round(6 + t * 3),
      tightnessWeight: 18,
    };
  }

  // Extreme: 51..1050+
  const t = Math.min(1, (levelNumber - 51) / (1050 - 51));
  let rows = 7;
  let cols = 7;
  if (t < 0.12) {
    rows = 7;
    cols = 7;
  } else if (t < 0.35) {
    rows = 8;
    cols = 8;
  } else if (t < 0.65) {
    rows = 9;
    cols = 8;
  } else if (t < 0.85) {
    rows = 9;
    cols = 9;
  } else {
    rows = 10;
    cols = 10;
  }

  return {
    rows,
    cols,
    targetArrows: Math.round(29 + t * 25),
    minArrows: Math.round(25 + t * 19),
    maxLength: 3,
    length2Chance: 0.46,
    length3Chance: 0.28,
    minDepth: Math.round(10 + t * 6),
    tightnessWeight: 26,
  };
}

/**
 * Generates one board candidate using constructive reverse-peeling with O(1) cell scoring tables.
 * Placed arrows escape in reverse order: every placed arrow is guaranteed to have
 * a clear exit ray over all previously placed arrows.
 */
function generateReversePeelCandidate(
  seed: number,
  params: TierParams
): ArrowPiece[] {
  const rng = new SeededRNG(seed);
  const {
    rows,
    cols,
    targetArrows,
    maxLength,
    length2Chance,
    length3Chance,
    tightnessWeight,
  } = params;

  const grid: number[][] = Array.from({ length: rows }, () =>
    Array<number>(cols).fill(-1)
  );
  const placed: ArrowPiece[] = [];
  const currentlyUnblocked = new Set<number>();

  // Precomputed directional ray-clear tables & existing-ray hit-density tables
  const clearU: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(true));
  const clearD: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(true));
  const clearL: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(true));
  const clearR: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(true));

  const hitAll: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  const hitFree: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  const hitHoriz: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  const hitVert: number[][] = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  function recomputeTables(): void {
    // Clear directional ray checks using cumulative emptiness from each edge
    for (let c = 0; c < cols; c++) {
      let okU = true;
      for (let r = 0; r < rows; r++) {
        clearU[r][c] = okU;
        if (grid[r][c] !== -1) okU = false;
      }
      let okD = true;
      for (let r = rows - 1; r >= 0; r--) {
        clearD[r][c] = okD;
        if (grid[r][c] !== -1) okD = false;
      }
    }
    for (let r = 0; r < rows; r++) {
      let okL = true;
      for (let c = 0; c < cols; c++) {
        clearL[r][c] = okL;
        if (grid[r][c] !== -1) okL = false;
      }
      let okR = true;
      for (let c = cols - 1; c >= 0; c--) {
        clearR[r][c] = okR;
        if (grid[r][c] !== -1) okR = false;
      }
    }

    for (let r = 0; r < rows; r++) {
      hitAll[r].fill(0);
      hitFree[r].fill(0);
      hitHoriz[r].fill(0);
      hitVert[r].fill(0);
    }

    for (const existing of placed) {
      const isFree = currentlyUnblocked.has(existing.id);
      const isHoriz = existing.dir === 'L' || existing.dir === 'R';
      const ray = getExitRay(existing, rows, cols);
      for (const rc of ray) {
        hitAll[rc.r][rc.c]++;
        if (isFree) hitFree[rc.r][rc.c]++;
        if (isHoriz) hitHoriz[rc.r][rc.c]++;
        else hitVert[rc.r][rc.c]++;
      }
    }
  }

  function canPlaceFast(r: number, c: number, length: 1 | 2 | 3, dir: Direction): boolean {
    if (dir === 'L' || dir === 'R') {
      if (c + length > cols) return false;
      for (let i = 0; i < length; i++) {
        if (grid[r][c + i] !== -1) return false;
      }
      return dir === 'R' ? clearR[r][c + length - 1] : clearL[r][c];
    } else {
      if (r + length > rows) return false;
      for (let i = 0; i < length; i++) {
        if (grid[r + i][c] !== -1) return false;
      }
      return dir === 'D' ? clearD[r + length - 1][c] : clearU[r][c];
    }
  }

  function scorePlacementFast(r: number, c: number, length: 1 | 2 | 3, dir: Direction): number {
    let blocks = 0;
    let blocksFree = 0;
    let perp = 0;
    const isHoriz = dir === 'L' || dir === 'R';

    for (let i = 0; i < length; i++) {
      const cr = isHoriz ? r : r + i;
      const cc = isHoriz ? c + i : c;
      blocks += hitAll[cr][cc];
      blocksFree += hitFree[cr][cc];
      perp += isHoriz ? hitVert[cr][cc] : hitHoriz[cr][cc];
    }

    // Distance of head to edge
    const rayLen =
      dir === 'R'
        ? cols - (c + length)
        : dir === 'L'
          ? c
          : dir === 'D'
            ? rows - (r + length)
            : r;

    let score =
      blocksFree * tightnessWeight +
      blocks * 6 +
      perp * 5 +
      (length === 2 ? 2.5 : length === 3 ? 3.5 : 0);

    if (placed.length > 0 && blocks === 0) {
      score -= rayLen === 0 ? 14 : 7;
    }

    // Favor interior-pointing rays that create room for later arrows to block
    if (placed.length < targetArrows * 0.65 && rayLen >= 2) {
      score += 2;
    }

    return score + rng.next() * 4;
  }

  for (let step = 0; step < targetArrows; step++) {
    recomputeTables();

    const candidates: Array<{
      r: number;
      c: number;
      length: 1 | 2 | 3;
      dir: Direction;
      score: number;
    }> = [];

    if (step === 0) {
      const rMin = Math.min(rows - 1, 1);
      const rMax = Math.max(0, rows - 2);
      const cMin = Math.min(cols - 1, 1);
      const cMax = Math.max(0, cols - 2);

      for (let attempt = 0; attempt < 24; attempt++) {
        const dir = rng.pick(DIRECTIONS);
        const roll = rng.next();
        const length: 1 | 2 | 3 =
          maxLength >= 3 && roll < length3Chance
            ? 3
            : maxLength >= 2 && roll < length3Chance + length2Chance
              ? 2
              : 1;
        const r = rng.int(rMin, rMax);
        const c = rng.int(cMin, cMax);
        if (canPlaceFast(r, c, length, dir)) {
          const rayLen = getExitRay(makePiece(0, r, c, length, dir), rows, cols).length;
          if (rayLen >= 1) {
            candidates.push({ r, c, length, dir, score: rayLen * 3 + rng.next() * 2 });
          }
        }
      }
    }

    if (candidates.length === 0) {
      const allowedLengths: (1 | 2 | 3)[] = [1];
      if (maxLength >= 2 && rng.next() < length2Chance + 0.25) allowedLengths.push(2);
      if (maxLength >= 3 && rng.next() < length3Chance + 0.18) allowedLengths.push(3);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] !== -1) continue;
          for (const dir of DIRECTIONS) {
            for (const length of allowedLengths) {
              if (canPlaceFast(r, c, length, dir)) {
                candidates.push({
                  r,
                  c,
                  length,
                  dir,
                  score: scorePlacementFast(r, c, length, dir),
                });
              }
            }
          }
        }
      }
    }

    if (candidates.length === 0) break;

    candidates.sort((a, b) => b.score - a.score);
    const poolSize = Math.min(4, candidates.length);
    const chosen = candidates[rng.int(0, poolSize - 1)];

    const newId = step + 1;
    const tone = TONES[(step + DIRECTIONS.indexOf(chosen.dir)) % TONES.length];
    const piece = makePiece(newId, chosen.r, chosen.c, chosen.length, chosen.dir, tone);

    const cells = getArrowCells(piece);
    const cellKeys = new Set(cells.map((p) => `${p.r},${p.c}`));
    for (const cell of cells) {
      grid[cell.r][cell.c] = newId;
    }

    for (const existing of placed) {
      if (!currentlyUnblocked.has(existing.id)) continue;
      const ray = getExitRay(existing, rows, cols);
      for (const rc of ray) {
        if (cellKeys.has(`${rc.r},${rc.c}`)) {
          currentlyUnblocked.delete(existing.id);
          break;
        }
      }
    }

    placed.push(piece);
    currentlyUnblocked.add(newId);
  }

  return placed.map((p, idx) => ({ ...p, id: idx + 1 }));
}

export function generateLevel(levelNumber: number, customSeed?: number): LevelData {
  const tier = getTierForLevel(levelNumber);

  if (customSeed === undefined) {
    const spec = getHandcraftedSpec(levelNumber);
    if (spec) {
      const analysis = solveAndAnalyzeBoard(spec.arrows, spec.rows, spec.cols);
      return {
        levelNumber,
        seed: levelNumber,
        tier,
        rows: spec.rows,
        cols: spec.cols,
        arrows: spec.arrows,
        solutionOrder: analysis.solutionOrder,
        difficultyScore: analysis.difficultyScore,
        maxChainDepth: analysis.maxChainDepth,
        initialMovableCount: analysis.initialMovableCount,
        isHandcrafted: true,
        tutorialKey: spec.tutorialKey,
      };
    }
  }

  const baseSeed = customSeed ?? levelToSeed(levelNumber);
  const params = getTierParams(levelNumber);

  let bestLevel: LevelData | null = null;
  let bestQuality = -Infinity;

  const maxAttempts = levelNumber <= 10 ? 4 : 8;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const attemptSeed = (baseSeed + attempt * 7919) >>> 0;
    const arrows = generateReversePeelCandidate(attemptSeed, params);
    const analysis = solveAndAnalyzeBoard(arrows, params.rows, params.cols);

    if (!analysis.solvable) continue;

    const meetsCount = arrows.length >= params.minArrows;
    const meetsDepth = analysis.maxChainDepth >= params.minDepth;
    const quality =
      (meetsCount ? 120 : 0) +
      (meetsDepth ? 120 : 0) +
      arrows.length * 3 +
      analysis.maxChainDepth * 9 +
      analysis.crossingPairs * 2 -
      analysis.initialMovableCount * 5;

    if (quality > bestQuality) {
      bestQuality = quality;
      bestLevel = {
        levelNumber,
        seed: attemptSeed,
        tier,
        rows: params.rows,
        cols: params.cols,
        arrows,
        solutionOrder: analysis.solutionOrder,
        difficultyScore: analysis.difficultyScore,
        maxChainDepth: analysis.maxChainDepth,
        initialMovableCount: analysis.initialMovableCount,
      };
    }

    if (
      meetsCount &&
      meetsDepth &&
      analysis.initialMovableCount <= Math.max(2, Math.floor(arrows.length * 0.18))
    ) {
      break;
    }
  }

  if (!bestLevel) {
    const fallbackArrows = generateReversePeelCandidate(baseSeed, {
      ...params,
      minArrows: 3,
      minDepth: 1,
    });
    const analysis = solveAndAnalyzeBoard(fallbackArrows, params.rows, params.cols);
    return {
      levelNumber,
      seed: baseSeed,
      tier,
      rows: params.rows,
      cols: params.cols,
      arrows: fallbackArrows,
      solutionOrder: analysis.solutionOrder,
      difficultyScore: analysis.difficultyScore,
      maxChainDepth: analysis.maxChainDepth,
      initialMovableCount: analysis.initialMovableCount,
    };
  }

  return bestLevel;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateDailyLevel(dateKey: string = getTodayDateKey()): LevelData {
  const seed = hashString(`arrow-escape-daily-${dateKey}`);
  const level = generateLevel(38, seed);
  return {
    ...level,
    levelNumber: 0,
    tier: 'hard',
  };
}

export function generateEndlessLevel(roundIndex: number, runSeed: number): LevelData {
  const virtualLevel = Math.min(1050, 8 + roundIndex * 18);
  const seed = (runSeed ^ levelToSeed(roundIndex + 9001)) >>> 0;
  const level = generateLevel(virtualLevel, seed);
  return {
    ...level,
    levelNumber: roundIndex,
  };
}
