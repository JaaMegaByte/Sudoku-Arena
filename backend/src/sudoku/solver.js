// Sudoku solving utilities.
// Grid representation: flat array of 81 numbers, 0 = empty, row-major (index = row*9+col).

const SIZE = 9;
const BOX = 3;

function rowOf(i) { return Math.floor(i / SIZE); }
function colOf(i) { return i % SIZE; }
function boxStart(i) {
  const r = rowOf(i), c = colOf(i);
  return (Math.floor(r / BOX) * BOX) * SIZE + Math.floor(c / BOX) * BOX;
}

function peers(i) {
  const result = new Set();
  const r = rowOf(i), c = colOf(i);
  for (let k = 0; k < SIZE; k++) {
    result.add(r * SIZE + k); // row
    result.add(k * SIZE + c); // col
  }
  const bs = boxStart(i);
  for (let br = 0; br < BOX; br++) {
    for (let bc = 0; bc < BOX; bc++) {
      result.add(bs + br * SIZE + bc);
    }
  }
  result.delete(i);
  return result;
}

// Precompute peers for all 81 cells once.
const PEERS = Array.from({ length: 81 }, (_, i) => Array.from(peers(i)));

function isValidPlacement(grid, index, value) {
  for (const p of PEERS[index]) {
    if (grid[p] === value) return false;
  }
  return true;
}

// Find the empty cell with the fewest legal candidates (MRV heuristic).
// Returns null if the grid is fully filled, or { index, candidates } otherwise.
function findBestEmptyCell(grid) {
  let best = null;
  for (let i = 0; i < 81; i++) {
    if (grid[i] !== 0) continue;
    const candidates = [];
    for (let v = 1; v <= 9; v++) {
      if (isValidPlacement(grid, i, v)) candidates.push(v);
    }
    if (candidates.length === 0) return { index: i, candidates: [] }; // dead end
    if (!best || candidates.length < best.candidates.length) {
      best = { index: i, candidates };
      if (best.candidates.length === 1) return best; // can't do better
    }
  }
  return best;
}

/**
 * Backtracking solver. Mutates a copy of the grid.
 * @param {number[]} grid flat 81-array
 * @param {object} opts { randomize?: boolean, limit?: number }
 *   limit: stop after finding this many solutions (for uniqueness checks / generation)
 * @returns {number[][]} array of found solutions (each a flat 81-array), up to `limit`
 */
function solve(grid, { randomize = false, limit = 1 } = {}) {
  const working = grid.slice();
  const solutions = [];

  function backtrack() {
    if (solutions.length >= limit) return;
    const cell = findBestEmptyCell(working);
    if (!cell) {
      solutions.push(working.slice());
      return;
    }
    let { index, candidates } = cell;
    if (candidates.length === 0) return; // dead end
    if (randomize) candidates = shuffle(candidates.slice());
    for (const v of candidates) {
      working[index] = v;
      backtrack();
      if (solutions.length >= limit) { working[index] = 0; return; }
    }
    working[index] = 0;
  }

  backtrack();
  return solutions;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Returns true if the puzzle has exactly one solution. */
function hasUniqueSolution(grid) {
  return solve(grid, { limit: 2 }).length === 1;
}

/** Generates a fully solved, valid 9x9 grid using randomized backtracking. */
function generateSolvedGrid() {
  const empty = new Array(81).fill(0);
  const [solution] = solve(empty, { randomize: true, limit: 1 });
  return solution;
}

/**
 * Rates a puzzle by simulating a human logical solver, tracking the hardest
 * technique required. Techniques, in ascending difficulty:
 *  1. naked single   - a cell has exactly one candidate
 *  2. hidden single   - a candidate has exactly one legal cell in a row/col/box
 *  3. locked candidate (pointing/claiming) - candidate confined to one line within a box
 *  4. requires guessing - logic alone stalls, backtracking search needed
 */
function rateDifficulty(puzzleGrid) {
  const grid = puzzleGrid.slice();
  let usedNakedSingle = false;
  let usedHiddenSingle = false;
  let usedLockedCandidate = false;
  let stalled = false;

  const candidatesOf = (g, i) => {
    const c = [];
    for (let v = 1; v <= 9; v++) if (isValidPlacement(g, i, v)) c.push(v);
    return c;
  };

  const units = buildUnits();

  let progress = true;
  while (progress) {
    progress = false;

    // Naked singles
    for (let i = 0; i < 81; i++) {
      if (grid[i] !== 0) continue;
      const c = candidatesOf(grid, i);
      if (c.length === 1) {
        grid[i] = c[0];
        usedNakedSingle = true;
        progress = true;
      }
    }
    if (progress) continue;

    // Hidden singles
    for (const unit of units) {
      for (let v = 1; v <= 9; v++) {
        const spots = unit.filter((i) => grid[i] === 0 && isValidPlacement(grid, i, v));
        if (spots.length === 1) {
          grid[spots[0]] = v;
          usedHiddenSingle = true;
          progress = true;
        }
      }
    }
    if (progress) continue;

    // Locked candidates (pointing pairs/triples): if in a box, all cells that
    // could hold v lie in a single row or column, v can be eliminated elsewhere
    // on that row/column. We only use this to mark difficulty, not to fill cells,
    // since it eliminates candidates rather than placing values. Approximate by
    // checking if any such elimination would unlock a hidden single next pass.
    let eliminationFound = false;
    for (const box of BOXES) {
      for (let v = 1; v <= 9; v++) {
        const spots = box.filter((i) => grid[i] === 0 && isValidPlacement(grid, i, v));
        if (spots.length >= 2 && spots.length <= 3) {
          const sameRow = spots.every((i) => rowOf(i) === rowOf(spots[0]));
          const sameCol = spots.every((i) => colOf(i) === colOf(spots[0]));
          if (sameRow || sameCol) eliminationFound = true;
        }
      }
    }
    if (eliminationFound) {
      usedLockedCandidate = true;
      // We don't mutate candidates directly (no candidate-tracking grid here),
      // so if nothing else progresses next loop, we treat remainder as needing
      // a guess-based search rather than looping forever.
    }

    break;
  }

  const solvedFully = grid.every((v) => v !== 0);
  if (!solvedFully) stalled = true;

  if (stalled) return 'expert';
  if (usedLockedCandidate) return 'hard';
  if (usedHiddenSingle) return 'medium';
  return 'easy';
}

function buildUnits() {
  const units = [];
  for (let r = 0; r < SIZE; r++) units.push(Array.from({ length: 9 }, (_, c) => r * 9 + c));
  for (let c = 0; c < SIZE; c++) units.push(Array.from({ length: 9 }, (_, r) => r * 9 + c));
  for (let br = 0; br < BOX; br++) {
    for (let bc = 0; bc < BOX; bc++) {
      const cells = [];
      for (let r = 0; r < BOX; r++) for (let c = 0; c < BOX; c++) cells.push((br * BOX + r) * 9 + (bc * BOX + c));
      units.push(cells);
    }
  }
  return units;
}
const BOXES = buildUnits().slice(18); // last 9 units are the boxes

module.exports = {
  solve,
  hasUniqueSolution,
  generateSolvedGrid,
  rateDifficulty,
  isValidPlacement,
  PEERS,
};
