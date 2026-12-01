import {
  EmbroideryTemplate,
  GRID_SIZE,
  StitchGrid,
  SymmetryMode,
  TemplateId,
} from '../types/embroidery';

export interface GridPoint {
  row: number;
  col: number;
}

export const MAX_HISTORY_STEPS = 40;

/**
 * Create an empty 16x16 stitch grid.
 */
export function createEmptyGrid(size = GRID_SIZE): StitchGrid {
  return Array.from({ length: size }, () => Array<string | null>(size).fill(null));
}

/**
 * Deep-clone a stitch grid.
 */
export function cloneGrid(grid: StitchGrid): StitchGrid {
  return grid.map((row) => [...row]);
}

/**
 * Check if two stitch grids are identical cell-by-cell.
 */
export function gridsEqual(a: StitchGrid, b: StitchGrid): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    if (a[r].length !== b[r].length) return false;
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

/**
 * Count how many cells currently contain a stitch.
 */
export function countStitches(grid: StitchGrid): number {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== null) count++;
    }
  }
  return count;
}

/**
 * Compute all mirrored grid coordinates for the selected symmetry mode.
 * Returns deduplicated in-bounds coordinates.
 */
export function getSymmetryPoints(
  row: number,
  col: number,
  mode: SymmetryMode,
  size = GRID_SIZE
): GridPoint[] {
  if (row < 0 || row >= size || col < 0 || col >= size) {
    return [];
  }

  const mirrorRow = size - 1 - row;
  const mirrorCol = size - 1 - col;

  let raw: GridPoint[];
  if (mode === 'free') {
    raw = [{ row, col }];
  } else if (mode === 'four-way') {
    raw = [
      { row, col },
      { row, col: mirrorCol },
      { row: mirrorRow, col },
      { row: mirrorRow, col: mirrorCol },
    ];
  } else {
    // eight-way kaleidoscope symmetry (D4 dihedral group on a square grid)
    raw = [
      { row, col },
      { row, col: mirrorCol },
      { row: mirrorRow, col },
      { row: mirrorRow, col: mirrorCol },
      { row: col, col: row },
      { row: col, col: mirrorRow },
      { row: mirrorCol, col: row },
      { row: mirrorCol, col: mirrorRow },
    ];
  }

  const seen = new Set<string>();
  const result: GridPoint[] = [];
  for (const pt of raw) {
    const key = `${pt.row},${pt.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(pt);
    }
  }
  return result;
}

/**
 * Apply a stitch (or erase when color === null) at (row, col) with symmetry.
 * Returns { grid, changed }.
 */
export function applyStitchToGrid(
  grid: StitchGrid,
  row: number,
  col: number,
  color: string | null,
  mode: SymmetryMode
): { grid: StitchGrid; changed: boolean } {
  const points = getSymmetryPoints(row, col, mode, grid.length);
  if (points.length === 0) {
    return { grid, changed: false };
  }

  let changed = false;
  for (const pt of points) {
    if (grid[pt.row][pt.col] !== color) {
      changed = true;
      break;
    }
  }
  if (!changed) {
    return { grid, changed: false };
  }

  const next = cloneGrid(grid);
  for (const pt of points) {
    next[pt.row][pt.col] = color;
  }
  return { grid: next, changed: true };
}

/**
 * Push a snapshot onto the undo history stack, capping at maxSteps (at least 20, default 40).
 */
export function pushHistorySnapshot(
  history: StitchGrid[],
  snapshot: StitchGrid,
  maxSteps = MAX_HISTORY_STEPS
): StitchGrid[] {
  const next = [...history, cloneGrid(snapshot)];
  if (next.length > maxSteps) {
    return next.slice(next.length - maxSteps);
  }
  return next;
}

/**
 * Pop the most recent snapshot from the undo history stack.
 */
export function popHistorySnapshot(history: StitchGrid[]): {
  previous: StitchGrid | null;
  remaining: StitchGrid[];
} {
  if (history.length === 0) {
    return { previous: null, remaining: [] };
  }
  const previous = cloneGrid(history[history.length - 1]);
  return {
    previous,
    remaining: history.slice(0, -1),
  };
}

const CHAR_COLOR_MAP: Record<string, string | null> = {
  '.': null,
  R: '#B83B2A', // 朱砂红
  K: '#1E1C1A', // 炭墨黑
  B: '#2B4C6F', // 靛青蓝
  Y: '#C88A2E', // 藤黄
  G: '#3E6B52', // 翠竹青
  W: '#F5EFE4', // 米白
};

/**
 * Parse a 16-row string blueprint into a 16x16 StitchGrid.
 */
export function parsePatternBlueprint(rows: string[]): StitchGrid {
  if (rows.length !== GRID_SIZE) {
    throw new Error(`Expected ${GRID_SIZE} rows in pattern blueprint, got ${rows.length}`);
  }
  return rows.map((line, rIdx) => {
    const clean = line.replace(/\s+/g, '');
    if (clean.length !== GRID_SIZE) {
      throw new Error(`Row ${rIdx} expected ${GRID_SIZE} cells, got ${clean.length}`);
    }
    return Array.from(clean).map((ch) => {
      if (!(ch in CHAR_COLOR_MAP)) {
        throw new Error(`Unknown color code "${ch}" at row ${rIdx}`);
      }
      return CHAR_COLOR_MAP[ch];
    });
  });
}

/**
 * Build a 16x16 pattern from its 8x8 top-left quadrant (4-way mirror).
 */
function mirrorQuadrantTo16(quadrant8x8: string[]): StitchGrid {
  const fullRows: string[] = [];
  for (let r = 0; r < 8; r++) {
    const left = quadrant8x8[r].replace(/\s+/g, '');
    const right = left.split('').reverse().join('');
    fullRows.push(left + right);
  }
  for (let r = 7; r >= 0; r--) {
    fullRows.push(fullRows[r]);
  }
  return parsePatternBlueprint(fullRows);
}

/**
 * Template 1: 八角星花 (Classic Maliu Octagonal Flower — exact 8-way D4 symmetry)
 * Cardinal crimson tips, diagonal amber-bud petals, bamboo-green calyx, golden flower heart.
 */
const OCTAGONAL_FLOWER_QUADRANT: string[] = [
  '.......R',
  '..R...RR',
  '.RYR..RY',
  '..RBRRB.',
  '...RYB.G',
  '...RB.GY',
  '.RRB.GBR',
  'RRY.GYRY',
];

/**
 * Template 2: 蜀道万字 (Traditional Shudao Wanzi / Auspicious Meander Brocade)
 * Interlocking indigo fretwork corners framing a crimson diamond & golden auspicious center.
 */
const SHUDAO_WANZI_BLUEPRINT: string[] = [
  'BBBBBB..BBBBBB..',
  'B....B..B....B..',
  'B.BB.B..B.BB.B..',
  'B.B..BBBB..B.B..',
  'B.B...RR...B.B..',
  'B.BB.RYYR.BB.B..',
  '....RYYRYR....BB',
  'BBBBYRGGYRBBBB.B',
  'B.BBBBYRGGYRBBBB',
  'BB....RYRYYR....',
  '.B.BB.RYYR.BB.B.',
  '.B.B...RR...B.B.',
  '.B.B..BBBB..B.B.',
  '.B.BB.B..B.BB.B.',
  '.B....B..B....B.',
  '..BBBBBB..BBBBBB',
];

/**
 * Even cleaner, balanced 4-way symmetric 蜀道万字 (回纹锦 + 吉祥万字心)
 * Guarantees crisp geometric rhythm around the 16x16 square frame.
 */
const SHUDAO_WANZI_QUADRANT: string[] = [
  'BBBBBB.R',
  'B....B.R',
  'B.KK.BRY',
  'B.K..B.R',
  'B.K.RRBG',
  'B.BB.RYB',
  '..B.RY.Y',
  'RRYGYRRY',
];

/**
 * Template 3: 巴蜀花窗 (Bashu Lattice Window — Nested Rhombus & Bamboo Leaf Motif)
 * Architectural charcoal-indigo window frame with nested crimson/amber diamonds & blooming heart.
 */
const BASHU_WINDOW_QUADRANT: string[] = [
  'KKBBBBBB',
  'K.G....B',
  'BG.G..RR',
  'B..G.RYY',
  'B...RY.R',
  'B..RY.GR',
  'B.RY.G.Y',
  'BRYRGY.R',
];

export const EMBROIDERY_TEMPLATES: EmbroideryTemplate[] = [
  {
    id: 'octagonal-flower',
    name: '八角星花',
    subtitle: '麻柳经典八角对称花',
    recommendedFabric: 'cream',
    grid: mirrorQuadrantTo16(OCTAGONAL_FLOWER_QUADRANT),
  },
  {
    id: 'shudao-wanzi',
    name: '蜀道万字',
    subtitle: '吉祥回纹连绵锦',
    recommendedFabric: 'cream',
    grid: mirrorQuadrantTo16(SHUDAO_WANZI_QUADRANT),
  },
  {
    id: 'bashu-window',
    name: '巴蜀花窗',
    subtitle: '菱形嵌套花叶纹',
    recommendedFabric: 'indigo',
    grid: mirrorQuadrantTo16(BASHU_WINDOW_QUADRANT),
  },
  {
    id: 'blank',
    name: '空白土布',
    subtitle: '数纱自由创作',
    recommendedFabric: 'cream',
    grid: createEmptyGrid(),
  },
];

// Keep unused constant referenced only if needed; remove lint noise
void SHUDAO_WANZI_BLUEPRINT;

export function getTemplateById(id: TemplateId): EmbroideryTemplate {
  return EMBROIDERY_TEMPLATES.find((t) => t.id === id) ?? EMBROIDERY_TEMPLATES[0];
}

/**
 * Return ordered stitch cells from center outward (spiral/radial rings)
 * for the Act 1 opening auto-stitching animation.
 */
export function getRadialStitchSequence(grid: StitchGrid): Array<GridPoint & { color: string }> {
  const items: Array<GridPoint & { color: string; dist: number; angle: number }> = [];
  const center = (grid.length - 1) / 2;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const color = grid[r][c];
      if (color) {
        const dr = r - center;
        const dc = c - center;
        const dist = Math.hypot(dr, dc);
        const angle = Math.atan2(dr, dc);
        items.push({ row: r, col: c, color, dist, angle });
      }
    }
  }

  // Sort by concentric ring distance first, then clockwise around the center
  items.sort((a, b) => {
    const ringA = Math.round(a.dist * 2);
    const ringB = Math.round(b.dist * 2);
    if (ringA !== ringB) return ringA - ringB;
    return a.angle - b.angle;
  });

  return items.map(({ row, col, color }) => ({ row, col, color }));
}
