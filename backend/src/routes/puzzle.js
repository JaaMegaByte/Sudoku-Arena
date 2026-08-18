const express = require('express');
const { generatePuzzle } = require('../sudoku/generator');

const router = express.Router();

const VALID_DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];

// GET /api/puzzle/:difficulty
// Returns a freshly generated puzzle. Only the grid (with blanks) is sent —
// the solution is kept server-side and used later to validate solo results,
// or trusted client-side for solo mode's own offline validation.
router.get('/:difficulty', (req, res) => {
  const { difficulty } = req.params;
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return res.status(400).json({ error: 'Invalid difficulty. Use easy, medium, hard, or expert.' });
  }
  try {
    const { grid, solution, clueCount, rating } = generatePuzzle(difficulty);
    // Solo mode runs fully client-side after fetch (no server round-trip per
    // move), so the solution ships with the puzzle here. If you later add
    // solo leaderboards/anti-cheat, move validation server-side instead.
    res.json({ grid, solution, difficulty, clueCount, rating });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate puzzle' });
  }
});

module.exports = router;
