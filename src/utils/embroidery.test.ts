import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyStitchToGrid,
  countStitches,
  createEmptyGrid,
  EMBROIDERY_TEMPLATES,
  getRadialStitchSequence,
  getSymmetryPoints,
  getTemplateById,
  popHistorySnapshot,
  pushHistorySnapshot,
} from './embroidery';
import { GRID_SIZE } from '../types/embroidery';

test('getSymmetryPoints computes accurate free, four-way, and eight-way coordinates', () => {
  const freePts = getSymmetryPoints(2, 5, 'free');
  assert.equal(freePts.length, 1);
  assert.deepEqual(freePts[0], { row: 2, col: 5 });

  const fourPts = getSymmetryPoints(2, 5, 'four-way');
  assert.equal(fourPts.length, 4);
  assert.ok(fourPts.some((p) => p.row === 2 && p.col === 5));
  assert.ok(fourPts.some((p) => p.row === 2 && p.col === 10));
  assert.ok(fourPts.some((p) => p.row === 13 && p.col === 5));
  assert.ok(fourPts.some((p) => p.row === 13 && p.col === 10));

  const eightPts = getSymmetryPoints(2, 5, 'eight-way');
  assert.equal(eightPts.length, 8);
  assert.ok(eightPts.some((p) => p.row === 5 && p.col === 2));
  assert.ok(eightPts.some((p) => p.row === 10 && p.col === 13));

  // Diagonal cell deduplicates cleanly in 8-way symmetry (4 unique points)
  const diagPts = getSymmetryPoints(3, 3, 'eight-way');
  assert.equal(diagPts.length, 4);

  // Out-of-bounds returns empty array
  assert.equal(getSymmetryPoints(-1, 0, 'four-way').length, 0);
  assert.equal(getSymmetryPoints(0, 16, 'eight-way').length, 0);
});

test('applyStitchToGrid mutates immutably and supports erasing', () => {
  const empty = createEmptyGrid();
  const { grid: stitched, changed } = applyStitchToGrid(empty, 1, 2, '#B83B2A', 'four-way');
  assert.equal(changed, true);
  assert.equal(countStitches(empty), 0);
  assert.equal(countStitches(stitched), 4);

  // Re-applying identical color reports no change
  const repeat = applyStitchToGrid(stitched, 1, 2, '#B83B2A', 'four-way');
  assert.equal(repeat.changed, false);

  // Erasing removes all 4 symmetric stitches
  const erased = applyStitchToGrid(stitched, 1, 2, null, 'four-way');
  assert.equal(erased.changed, true);
  assert.equal(countStitches(erased.grid), 0);
});

test('undo history retains at least 20 steps and pops cleanly in LIFO order', () => {
  let history: ReturnType<typeof createEmptyGrid>[] = [];
  for (let i = 0; i < 25; i++) {
    const g = createEmptyGrid();
    g[0][i % GRID_SIZE] = '#B83B2A';
    history = pushHistorySnapshot(history, g, 40);
  }
  assert.equal(history.length, 25);

  const { previous, remaining } = popHistorySnapshot(history);
  assert.ok(previous !== null);
  assert.equal(previous[0][24 % GRID_SIZE], '#B83B2A');
  assert.equal(remaining.length, 24);

  // Capping works cleanly when exceeding max steps
  let capped: ReturnType<typeof createEmptyGrid>[] = [];
  for (let i = 0; i < 50; i++) {
    capped = pushHistorySnapshot(capped, createEmptyGrid(), 25);
  }
  assert.equal(capped.length, 25);
});

test('built-in 4 heritage templates are valid 16x16 symmetric matrices', () => {
  assert.equal(EMBROIDERY_TEMPLATES.length, 4);

  for (const tpl of EMBROIDERY_TEMPLATES) {
    assert.equal(tpl.grid.length, GRID_SIZE);
    for (const row of tpl.grid) {
      assert.equal(row.length, GRID_SIZE);
    }
    if (tpl.id === 'blank') {
      assert.equal(countStitches(tpl.grid), 0);
    } else {
      assert.ok(countStitches(tpl.grid) >= 60, `${tpl.id} should have rich stitch coverage`);
      // Verify 4-way mirror symmetry across all non-blank templates
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          assert.equal(tpl.grid[r][c], tpl.grid[r][GRID_SIZE - 1 - c]);
          assert.equal(tpl.grid[r][c], tpl.grid[GRID_SIZE - 1 - r][c]);
        }
      }
    }
  }

  // Verify octagonal flower specifically has full 8-way symmetry (diagonal mirror)
  const flower = getTemplateById('octagonal-flower');
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      assert.equal(
        flower.grid[r][c],
        flower.grid[c][r],
        `octagonal-flower mismatch at (${r},${c}) vs (${c},${r})`
      );
    }
  }

  // Radial stitch sequence includes every non-null stitch
  const seq = getRadialStitchSequence(flower.grid);
  assert.equal(seq.length, countStitches(flower.grid));
});
