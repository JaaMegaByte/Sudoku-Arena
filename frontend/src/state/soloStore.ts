import { create } from 'zustand';
import type { Difficulty, Grid } from '../types';
import { isGridComplete, pickHintCell } from '../lib/sudokuHelpers';

interface SoloState {
  difficulty: Difficulty | null;
  given: Grid; // 0 where the player must fill in; original clue value otherwise
  solution: Grid;
  grid: Grid; // player's current entries (includes given clues)
  notes: Record<number, Set<number>>;
  notesMode: boolean;
  selectedIndex: number | null;
  mistakes: number;
  mistakeLimit: number;
  hintsUsed: number;
  seconds: number;
  isRunning: boolean;
  status: 'idle' | 'playing' | 'won' | 'lost';
  shakeIndex: number | null;

  startGame: (difficulty: Difficulty, given: Grid, solution: Grid) => void;
  selectCell: (index: number) => void;
  setNotesMode: (on: boolean) => void;
  enterNumber: (value: number) => void;
  clearCell: () => void;
  useHint: () => void;
  tick: () => void;
  setRunning: (running: boolean) => void;
  reset: () => void;
}

const MISTAKE_LIMIT = 3;

export const useSoloStore = create<SoloState>((set, get) => ({
  difficulty: null,
  given: [],
  solution: [],
  grid: [],
  notes: {},
  notesMode: false,
  selectedIndex: null,
  mistakes: 0,
  mistakeLimit: MISTAKE_LIMIT,
  hintsUsed: 0,
  seconds: 0,
  isRunning: false,
  status: 'idle',
  shakeIndex: null,

  startGame: (difficulty, given, solution) => set({
    difficulty,
    given: given.slice(),
    solution: solution.slice(),
    grid: given.slice(),
    notes: {},
    notesMode: false,
    selectedIndex: null,
    mistakes: 0,
    hintsUsed: 0,
    seconds: 0,
    isRunning: true,
    status: 'playing',
    shakeIndex: null,
  }),

  selectCell: (index) => set({ selectedIndex: index }),

  setNotesMode: (on) => set({ notesMode: on }),

  enterNumber: (value) => {
    const { selectedIndex, given, grid, solution, notesMode, notes, mistakes, mistakeLimit, status } = get();
    if (selectedIndex === null || status !== 'playing') return;
    if (given[selectedIndex] !== 0) return; // clue cell, locked

    if (notesMode) {
      const current = new Set(notes[selectedIndex] || []);
      current.has(value) ? current.delete(value) : current.add(value);
      set({ notes: { ...notes, [selectedIndex]: current } });
      return;
    }

    const correct = solution[selectedIndex] === value;
    const newGrid = grid.slice();
    newGrid[selectedIndex] = value;
    const newNotes = { ...notes };
    delete newNotes[selectedIndex];

    if (!correct) {
      const newMistakes = mistakes + 1;
      set({ grid: newGrid, notes: newNotes, mistakes: newMistakes, shakeIndex: selectedIndex });
      setTimeout(() => set((s) => (s.shakeIndex === selectedIndex ? { shakeIndex: null } : {})), 400);
      if (newMistakes >= mistakeLimit) {
        set({ status: 'lost', isRunning: false });
      }
      return;
    }

    const won = isGridComplete(newGrid, solution);
    set({
      grid: newGrid,
      notes: newNotes,
      status: won ? 'won' : 'playing',
      isRunning: won ? false : true,
    });
  },

  clearCell: () => {
    const { selectedIndex, given, grid, notes } = get();
    if (selectedIndex === null || given[selectedIndex] !== 0) return;
    const newGrid = grid.slice();
    newGrid[selectedIndex] = 0;
    const newNotes = { ...notes };
    delete newNotes[selectedIndex];
    set({ grid: newGrid, notes: newNotes });
  },

  useHint: () => {
    const { grid, given, solution, hintsUsed } = get();
    const index = pickHintCell(grid, given, solution);
    if (index === null) return;
    const newGrid = grid.slice();
    newGrid[index] = solution[index];
    const won = isGridComplete(newGrid, solution);
    set({
      grid: newGrid,
      hintsUsed: hintsUsed + 1,
      selectedIndex: index,
      status: won ? 'won' : 'playing',
      isRunning: won ? false : true,
    });
  },

  tick: () => set((s) => (s.isRunning ? { seconds: s.seconds + 1 } : {})),
  setRunning: (running) => set({ isRunning: running }),
  reset: () => set({
    difficulty: null, given: [], solution: [], grid: [], notes: {}, notesMode: false,
    selectedIndex: null, mistakes: 0, hintsUsed: 0, seconds: 0, isRunning: false, status: 'idle',
  }),
}));

export function getBestTime(difficulty: Difficulty): number | null {
  const raw = localStorage.getItem(`sudoku-arena:best:${difficulty}`);
  return raw ? Number(raw) : null;
}

export function setBestTime(difficulty: Difficulty, seconds: number) {
  localStorage.setItem(`sudoku-arena:best:${difficulty}`, String(seconds));
}
