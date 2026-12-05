import { ArrowPiece, DifficultyTier, Direction } from '../types/game';

export interface CellCoord {
  r: number;
  c: number;
}

export interface BlockingInfo {
  blocked: boolean;
  blocker: ArrowPiece | null;
  blockerCell: CellCoord | null;
  distanceCells: number;
}

export const DIR_DELTAS: Record<Direction, CellCoord> = {
  U: { r: -1, c: 0 },
  D: { r: 1, c: 0 },
  L: { r: 0, c: -1 },
  R: { r: 0, c: 1 },
};

export function getArrowCells(arrow: ArrowPiece): CellCoord[] {
  const cells: CellCoord[] = [];
  if (arrow.dir === 'L' || arrow.dir === 'R') {
    for (let i = 0; i < arrow.length; i++) {
      cells.push({ r: arrow.r, c: arrow.c + i });
    }
  } else {
    for (let i = 0; i < arrow.length; i++) {
      cells.push({ r: arrow.r + i, c: arrow.c });
    }
  }
  return cells;
}

export function getArrowHeadCell(arrow: ArrowPiece): CellCoord {
  switch (arrow.dir) {
    case 'R':
      return { r: arrow.r, c: arrow.c + arrow.length - 1 };
    case 'L':
      return { r: arrow.r, c: arrow.c };
    case 'D':
      return { r: arrow.r + arrow.length - 1, c: arrow.c };
    case 'U':
      return { r: arrow.r, c: arrow.c };
  }
}

export function getExitRay(arrow: ArrowPiece, rows: number, cols: number): CellCoord[] {
  const head = getArrowHeadCell(arrow);
  const delta = DIR_DELTAS[arrow.dir];
  const ray: CellCoord[] = [];

  let nr = head.r + delta.r;
  let nc = head.c + delta.c;

  while (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
    ray.push({ r: nr, c: nc });
    nr += delta.r;
    nc += delta.c;
  }

  return ray;
}

export function buildOccupancyMap(
  arrows: readonly ArrowPiece[],
  rows: number,
  cols: number
): (ArrowPiece | null)[][] {
  const grid: (ArrowPiece | null)[][] = Array.from({ length: rows }, () =>
    Array<ArrowPiece | null>(cols).fill(null)
  );
  for (const arrow of arrows) {
    for (const cell of getArrowCells(arrow)) {
      if (cell.r >= 0 && cell.r < rows && cell.c >= 0 && cell.c < cols) {
        grid[cell.r][cell.c] = arrow;
      }
    }
  }
  return grid;
}

export function getBlockingInfo(
  arrow: ArrowPiece,
  activeArrows: readonly ArrowPiece[],
  rows: number,
  cols: number,
  occupancyMap?: (ArrowPiece | null)[][]
): BlockingInfo {
  const grid = occupancyMap ?? buildOccupancyMap(activeArrows, rows, cols);
  const ray = getExitRay(arrow, rows, cols);

  for (let i = 0; i < ray.length; i++) {
    const cell = ray[i];
    const occupant = grid[cell.r]?.[cell.c];
    if (occupant && occupant.id !== arrow.id) {
      return {
        blocked: true,
        blocker: occupant,
        blockerCell: cell,
        distanceCells: i + 1,
      };
    }
  }

  return {
    blocked: false,
    blocker: null,
    blockerCell: null,
    distanceCells: ray.length + 1,
  };
}

export function findMovableArrows(
  activeArrows: readonly ArrowPiece[],
  rows: number,
  cols: number
): ArrowPiece[] {
  const grid = buildOccupancyMap(activeArrows, rows, cols);
  return activeArrows.filter(
    (arrow) => !getBlockingInfo(arrow, activeArrows, rows, cols, grid).blocked
  );
}

export interface SolveAnalysis {
  solvable: boolean;
  solutionOrder: number[];
  maxChainDepth: number;
  initialMovableCount: number;
  crossingPairs: number;
  difficultyScore: number;
}

/**
 * Verifies solvability via confluent topological peeling.
 * Also computes exact dependency DAG depth, initial free arrows, and difficulty score.
 */
export function solveAndAnalyzeBoard(
  arrows: readonly ArrowPiece[],
  rows: number,
  cols: number
): SolveAnalysis {
  if (arrows.length === 0) {
    return {
      solvable: true,
      solutionOrder: [],
      maxChainDepth: 0,
      initialMovableCount: 0,
      crossingPairs: 0,
      difficultyScore: 0,
    };
  }

  // Build static cell ownership
  const cellOwner = new Map<string, number>();
  for (const a of arrows) {
    for (const cell of getArrowCells(a)) {
      const key = `${cell.r},${cell.c}`;
      if (cellOwner.has(key)) {
        // Overlapping arrows are strictly invalid
        return {
          solvable: false,
          solutionOrder: [],
          maxChainDepth: 0,
          initialMovableCount: 0,
          crossingPairs: 0,
          difficultyScore: 0,
        };
      }
      cellOwner.set(key, a.id);
    }
  }

  // For each arrow A, find all arrows B that lie on A's exit ray (B blocks A)
  const blockedBy = new Map<number, Set<number>>();
  const blocks = new Map<number, Set<number>>();
  for (const a of arrows) {
    blockedBy.set(a.id, new Set());
    blocks.set(a.id, new Set());
  }

  let crossingPairs = 0;
  const arrowById = new Map<number, ArrowPiece>(arrows.map((a) => [a.id, a]));

  for (const a of arrows) {
    const ray = getExitRay(a, rows, cols);
    for (const cell of ray) {
      const ownerId = cellOwner.get(`${cell.r},${cell.c}`);
      if (ownerId !== undefined && ownerId !== a.id) {
        if (!blockedBy.get(a.id)!.has(ownerId)) {
          blockedBy.get(a.id)!.add(ownerId);
          blocks.get(ownerId)!.add(a.id);
          const blockerArrow = arrowById.get(ownerId)!;
          const aHoriz = a.dir === 'L' || a.dir === 'R';
          const bHoriz = blockerArrow.dir === 'L' || blockerArrow.dir === 'R';
          if (aHoriz !== bHoriz) {
            crossingPairs++;
          }
        }
      }
    }
  }

  // Topological peel with wave/depth tracking
  const remainingBlockers = new Map<number, number>();
  const waveDepth = new Map<number, number>();
  const queue: number[] = [];

  for (const a of arrows) {
    const count = blockedBy.get(a.id)!.size;
    remainingBlockers.set(a.id, count);
    if (count === 0) {
      queue.push(a.id);
      waveDepth.set(a.id, 1);
    }
  }

  const initialMovableCount = queue.length;
  const solutionOrder: number[] = [];
  let maxChainDepth = 0;

  // Deterministic ordering by fewest-dependents-last or highest-unblocks-first
  let head = 0;
  while (head < queue.length) {
    // Pick among ready items in queue to favor clearing bottlenecks cleanly
    const currentId = queue[head++];
    solutionOrder.push(currentId);
    const currentDepth = waveDepth.get(currentId) ?? 1;
    if (currentDepth > maxChainDepth) {
      maxChainDepth = currentDepth;
    }

    for (const dependentId of blocks.get(currentId)!) {
      const nextCount = (remainingBlockers.get(dependentId) ?? 0) - 1;
      remainingBlockers.set(dependentId, nextCount);
      const prevD = waveDepth.get(dependentId) ?? 0;
      if (currentDepth + 1 > prevD) {
        waveDepth.set(dependentId, currentDepth + 1);
      }
      if (nextCount === 0) {
        queue.push(dependentId);
      }
    }
  }

  const solvable = solutionOrder.length === arrows.length;
  if (!solvable) {
    return {
      solvable: false,
      solutionOrder: [],
      maxChainDepth: 0,
      initialMovableCount,
      crossingPairs,
      difficultyScore: 0,
    };
  }

  // Score combines arrow count, chain depth, crossing density, and scarcity of initial moves
  const freeRatio = initialMovableCount / Math.max(1, arrows.length);
  const difficultyScore = Math.round(
    arrows.length * 4 +
      maxChainDepth * 9 +
      crossingPairs * 2.5 +
      (1 - freeRatio) * 25 +
      (rows * cols) * 0.6
  );

  return {
    solvable: true,
    solutionOrder,
    maxChainDepth,
    initialMovableCount,
    crossingPairs,
    difficultyScore,
  };
}

/**
 * Selects the best valid hint arrow from currently active arrows.
 * Prioritizes an unblocked arrow that unblocks the most other remaining arrows.
 */
export function pickBestHintArrow(
  activeArrows: readonly ArrowPiece[],
  rows: number,
  cols: number
): ArrowPiece | null {
  const grid = buildOccupancyMap(activeArrows, rows, cols);
  const movable = activeArrows.filter(
    (a) => !getBlockingInfo(a, activeArrows, rows, cols, grid).blocked
  );

  if (movable.length === 0) return null;
  if (movable.length === 1) return movable[0];

  // Count how many other active arrows each movable arrow is currently blocking
  const cellToId = new Map<string, number>();
  for (const a of activeArrows) {
    for (const c of getArrowCells(a)) {
      cellToId.set(`${c.r},${c.c}`, a.id);
    }
  }

  const unblockCount = new Map<number, number>();
  for (const m of movable) unblockCount.set(m.id, 0);

  for (const other of activeArrows) {
    const ray = getExitRay(other, rows, cols);
    const seen = new Set<number>();
    for (const cell of ray) {
      const owner = cellToId.get(`${cell.r},${cell.c}`);
      if (owner !== undefined && owner !== other.id && unblockCount.has(owner) && !seen.has(owner)) {
        seen.add(owner);
        unblockCount.set(owner, (unblockCount.get(owner) ?? 0) + 1);
      }
    }
  }

  let best = movable[0];
  let bestScore = -1;
  for (const candidate of movable) {
    const score = unblockCount.get(candidate.id) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best;
}

export function getBoardSignature(
  arrows: readonly ArrowPiece[],
  rows: number,
  cols: number
): string {
  const sorted = [...arrows].sort((a, b) => a.r - b.r || a.c - b.c || a.dir.localeCompare(b.dir));
  return `${rows}x${cols}:${sorted.map((a) => `${a.r},${a.c},${a.length},${a.dir}`).join(';')}`;
}

export function getTierForLevel(levelNumber: number): DifficultyTier {
  if (levelNumber <= 10) return 'easy';
  if (levelNumber <= 50) return 'hard';
  return 'extreme';
}
