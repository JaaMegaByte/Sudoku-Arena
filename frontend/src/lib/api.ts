import type { PuzzleResponse, Difficulty } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function fetchPuzzle(difficulty: Difficulty): Promise<PuzzleResponse> {
  const res = await fetch(`${API_BASE}/api/puzzle/${difficulty}`);
  if (!res.ok) throw new Error('Failed to fetch puzzle');
  return res.json();
}
