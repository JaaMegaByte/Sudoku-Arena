import { create } from 'zustand';
import { getSocket } from '../lib/socket';
import type { Difficulty, Grid, RoomState } from '../types';

interface PlayerProgress {
  progressPct: number;
  mistakes: number;
}

interface MultiplayerState {
  room: RoomState | null;
  mySocketId: string | null;
  given: Grid;
  grid: Grid;
  selectedIndex: number | null;
  progress: Record<string, PlayerProgress>;
  winner: { id: string; name: string; mistakes: number; finishedAt: number } | null;
  error: string | null;
  startedAt: number | null;

  listenersBound: boolean;
  bindListeners: () => void;
  createRoom: (name: string, difficulty: Difficulty, maxPlayers: number) => Promise<void>;
  joinRoom: (code: string, name: string) => Promise<void>;
  startGame: () => void;
  selectCell: (index: number) => void;
  enterNumber: (value: number) => void;
  clearCell: () => void;
  leaveRoom: () => void;
  reset: () => void;
}

export const useMultiplayerStore = create<MultiplayerState>((set, get) => ({
  room: null,
  mySocketId: null,
  given: [],
  grid: [],
  selectedIndex: null,
  progress: {},
  winner: null,
  error: null,
  startedAt: null,
  listenersBound: false,

  bindListeners: () => {
    if (get().listenersBound) return;
    const socket = getSocket();
    set({ mySocketId: socket.id || null });

    socket.on('connect', () => set({ mySocketId: socket.id || null }));

    socket.on('room_state', (room: RoomState) => set({ room }));

    socket.on('game_started', ({ grid, startedAt }: { grid: Grid; difficulty: Difficulty; startedAt: number }) => {
      set((s) => ({
        given: grid.slice(),
        grid: grid.slice(),
        winner: null,
        progress: {},
        startedAt,
        room: s.room ? { ...s.room, status: 'playing' } : s.room,
      }));
    });

    socket.on('player_progress', ({ playerId, progressPct, mistakes }: any) => {
      set((s) => ({ progress: { ...s.progress, [playerId]: { progressPct, mistakes } } }));
    });

    socket.on('game_ended', (payload: any) => {
      set({
        winner: { id: payload.winnerId, name: payload.winnerName, mistakes: payload.mistakes, finishedAt: payload.finishedAt },
      });
    });

    socket.on('player_left', ({ playerId }: { playerId: string }) => {
      set((s) => {
        const progress = { ...s.progress };
        delete progress[playerId];
        return { progress };
      });
    });

    set({ listenersBound: true });
  },

  createRoom: (name, difficulty, maxPlayers) => {
    const socket = getSocket();
    get().bindListeners();
    return new Promise((resolve, reject) => {
      socket.emit('create_room', { name, difficulty, maxPlayers }, (res: any) => {
        if (!res.ok) { set({ error: res.error }); return reject(res.error); }
        set({ room: res.room, mySocketId: socket.id || null, error: null });
        resolve();
      });
    });
  },

  joinRoom: (code, name) => {
    const socket = getSocket();
    get().bindListeners();
    return new Promise((resolve, reject) => {
      socket.emit('join_room', { code, name }, (res: any) => {
        if (!res.ok) { set({ error: res.error }); return reject(res.error); }
        set({ room: res.room, mySocketId: socket.id || null, error: null });
        resolve();
      });
    });
  },

  startGame: () => {
    const { room } = get();
    if (!room) return;
    getSocket().emit('start_game', { code: room.code });
  },

  selectCell: (index) => set({ selectedIndex: index }),

  enterNumber: (value) => {
    const { room, selectedIndex, given, grid } = get();
    if (!room || selectedIndex === null) return;
    if (given[selectedIndex] !== 0) return;
    const row = Math.floor(selectedIndex / 9);
    const col = selectedIndex % 9;
    const newGrid = grid.slice();
    newGrid[selectedIndex] = value; // optimistic local render; server is authoritative
    set({ grid: newGrid });
    getSocket().emit('enter_number', { code: room.code, row, col, value });
  },

  clearCell: () => {
    const { room, selectedIndex, given, grid } = get();
    if (!room || selectedIndex === null) return;
    if (given[selectedIndex] !== 0) return;
    const row = Math.floor(selectedIndex / 9);
    const col = selectedIndex % 9;
    const newGrid = grid.slice();
    newGrid[selectedIndex] = 0;
    set({ grid: newGrid });
    getSocket().emit('remove_number', { code: room.code, row, col });
  },

  leaveRoom: () => {
    const { room } = get();
    if (room) getSocket().emit('leave_room', { code: room.code });
    set({ room: null, given: [], grid: [], progress: {}, winner: null, selectedIndex: null, startedAt: null });
  },

  reset: () => set({ room: null, given: [], grid: [], progress: {}, winner: null, selectedIndex: null, error: null, startedAt: null }),
}));
