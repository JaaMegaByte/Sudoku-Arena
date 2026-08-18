import type { Grid } from '../types';

export function rowOf(i: number) { return Math.floor(i / 9); }
export function colOf(i: number) { return i % 9; }
export function boxOf(i: number) { return Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3); }

/** Cells that should highlight when `index` is selected: same row, col, box, and matching value. */
export function relatedCells(index: number, grid: Grid): Set<number> {
  const related = new Set<number>();
  const r = rowOf(index), c = colOf(index), b = boxOf(index);
  const value = grid[index];
  for (let i = 0; i < 81; i++) {
    if (rowOf(i) === r || colOf(i) === c || boxOf(i) === b) related.add(i);
    if (value !== 0 && grid[i] === value) related.add(i);
  }
  related.delete(index);
  return related;
}

export function isGridComplete(grid: Grid, solution: Grid): boolean {
  return grid.every((v, i) => v === solution[i]);
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/** Finds one useful empty/incorrect cell to reveal for a hint. */
export function pickHintCell(grid: Grid, given: Grid, solution: Grid): number | null {
  const candidates: number[] = [];
  for (let i = 0; i < 81; i++) {
    if (given[i] === 0 && grid[i] !== solution[i]) candidates.push(i);
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
