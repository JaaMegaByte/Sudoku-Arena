export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

/** Flat 81-cell grid, row-major, 0 = empty. */
export type Grid = number[];

export interface PuzzleResponse {
  grid: Grid;
  solution: Grid;
  difficulty: Difficulty;
  clueCount: number;
  rating: Difficulty;
}

export interface RoomPlayer {
  id: string;
  name: string;
  mistakes: number;
  completedAt: number | null;
  connected: boolean;
}

export interface RoomState {
  code: string;
  difficulty: Difficulty;
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  hostSocketId: string;
  players: RoomPlayer[];
}

export interface SoloResult {
  timeSeconds: number;
  mistakes: number;
  hintsUsed: number;
  difficulty: Difficulty;
  isPersonalBest: boolean;
  previousBestSeconds: number | null;
}
