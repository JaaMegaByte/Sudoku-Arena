const { generateSolvedGrid, hasUniqueSolution, rateDifficulty } = require('./solver');

// Target clue-count ranges (81 cells total). Wider range = more retries allowed.
const CLUE_TARGETS = {
  easy: { min: 46, max: 50 },
  medium: { min: 36, max: 45 },
  hard: { min: 30, max: 35 },
  expert: { min: 22, max: 29 },
};

const DIFFICULTY_RANK = { easy: 0, medium: 1, hard: 2, expert: 3 };

function shuffledIndices() {
  const arr = Array.from({ length: 81 }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Digs a solved grid down to a puzzle with a unique solution, stopping once
 * the clue count falls within the target range for the requested difficulty.
 */
function digHoles(solution, targetDifficulty) {
  const grid = solution.slice();
  const order = shuffledIndices();
  const { min } = CLUE_TARGETS[targetDifficulty];
  let clues = 81;

  for (const index of order) {
    if (clues <= min) break;
    const backup = grid[index];
    grid[index] = 0;
    if (hasUniqueSolution(grid)) {
      clues -= 1;
    } else {
      grid[index] = backup; // revert, removal broke uniqueness
    }
  }
  return grid;
}

/**
 * Generates a puzzle for the given difficulty. Retries a bounded number of
 * times if the logical-technique rating doesn't land on or above the target
 * (e.g. an "expert" dig that still solves with only naked singles).
 */
function generatePuzzle(difficulty) {
  if (!CLUE_TARGETS[difficulty]) {
    throw new Error(`Unknown difficulty: ${difficulty}`);
  }

  const MAX_ATTEMPTS = 8;
  let best = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const solution = generateSolvedGrid();
    const puzzle = digHoles(solution, difficulty);
    const rating = rateDifficulty(puzzle);
    const clueCount = puzzle.filter((v) => v !== 0).length;

    const rankDiff = Math.abs(DIFFICULTY_RANK[rating] - DIFFICULTY_RANK[difficulty]);
    if (rankDiff === 0) {
      return { grid: puzzle, solution, difficulty, clueCount, rating };
    }
    if (!best || rankDiff < best.rankDiff) {
      best = { grid: puzzle, solution, difficulty, clueCount, rating, rankDiff };
    }
  }

  // Fall back to the closest match found across attempts.
  return best;
}

module.exports = { generatePuzzle, CLUE_TARGETS };
