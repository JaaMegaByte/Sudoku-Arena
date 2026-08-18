const { generatePuzzle } = require('../sudoku/generator');

/**
 * In-memory store of active rooms. Swap this class's internals for a Redis
 * client (e.g. hash per room code) if you need to run multiple server
 * instances — the public method signatures would stay the same.
 */
class RoomManager {
  constructor() {
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
  }

  generateRoomCode() {
    let code;
    do {
      code = String(Math.floor(1000 + Math.random() * 9000));
    } while (this.rooms.has(code));
    return code;
  }

  createRoom({ hostSocketId, hostName, difficulty, maxPlayers }) {
    const code = this.generateRoomCode();
    const room = {
      code,
      difficulty,
      maxPlayers: Math.min(Math.max(maxPlayers || 4, 2), 4),
      status: 'waiting', // waiting | playing | finished
      hostSocketId,
      puzzle: null, // { grid, solution } — solution never sent to clients
      players: new Map(), // socketId -> player
      createdAt: Date.now(),
      startedAt: null,
    };
    room.players.set(hostSocketId, this.newPlayer(hostSocketId, hostName));
    this.rooms.set(code, room);
    return room;
  }

  newPlayer(socketId, name) {
    return {
      id: socketId,
      name: name || 'Player',
      grid: null, // player's current 81-cell working grid, set when game starts
      mistakes: 0,
      hintsUsed: 0,
      filledCorrect: 0,
      completedAt: null,
      connected: true,
    };
  }

  joinRoom(code, socketId, name) {
    const room = this.rooms.get(code);
    if (!room) return { error: 'ROOM_NOT_FOUND' };
    if (room.status !== 'waiting') return { error: 'GAME_ALREADY_STARTED' };
    if (room.players.size >= room.maxPlayers) return { error: 'ROOM_FULL' };
    room.players.set(socketId, this.newPlayer(socketId, name));
    return { room };
  }

  leaveRoom(code, socketId) {
    const room = this.rooms.get(code);
    if (!room) return null;
    room.players.delete(socketId);
    if (room.players.size === 0) {
      this.rooms.delete(code);
      return null;
    }
    if (room.hostSocketId === socketId) {
      room.hostSocketId = room.players.keys().next().value;
    }
    return room;
  }

  findRoomBySocket(socketId) {
    for (const room of this.rooms.values()) {
      if (room.players.has(socketId)) return room;
    }
    return null;
  }

  startGame(code) {
    const room = this.rooms.get(code);
    if (!room) return { error: 'ROOM_NOT_FOUND' };
    if (room.status !== 'waiting') return { error: 'ALREADY_STARTED' };
    const { grid, solution } = generatePuzzle(room.difficulty);
    room.puzzle = { grid, solution };
    room.status = 'playing';
    room.startedAt = Date.now();
    for (const player of room.players.values()) {
      player.grid = grid.slice();
      player.mistakes = 0;
      player.hintsUsed = 0;
      player.completedAt = null;
    }
    return { room };
  }

  /**
   * Validates and applies a move server-side. Never trusts the client's
   * claim about correctness or completion.
   */
  applyMove(code, socketId, { row, col, value }) {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing') return { error: 'NO_ACTIVE_GAME' };
    const player = room.players.get(socketId);
    if (!player) return { error: 'NOT_IN_ROOM' };

    const index = row * 9 + col;
    const isGivenClue = room.puzzle.grid[index] !== 0;
    if (isGivenClue) return { error: 'CELL_LOCKED' };

    const correct = room.puzzle.solution[index] === value;
    player.grid[index] = value;
    if (!correct) player.mistakes += 1;

    const totalEmpty = room.puzzle.grid.filter((v) => v === 0).length;
    const filled = player.grid.reduce(
      (n, v, i) => (room.puzzle.grid[i] === 0 && v === room.puzzle.solution[i] ? n + 1 : n),
      0
    );
    player.filledCorrect = filled;
    const progressPct = totalEmpty === 0 ? 100 : Math.round((filled / totalEmpty) * 100);

    let wonNow = false;
    if (filled === totalEmpty && !player.completedAt) {
      player.completedAt = Date.now();
      wonNow = true;
    }

    return { room, player, correct, progressPct, wonNow, index };
  }

  removeValue(code, socketId, { row, col }) {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing') return { error: 'NO_ACTIVE_GAME' };
    const player = room.players.get(socketId);
    if (!player) return { error: 'NOT_IN_ROOM' };
    const index = row * 9 + col;
    if (room.puzzle.grid[index] !== 0) return { error: 'CELL_LOCKED' };
    player.grid[index] = 0;
    return { room, player };
  }

  publicRoomState(room) {
    return {
      code: room.code,
      difficulty: room.difficulty,
      maxPlayers: room.maxPlayers,
      status: room.status,
      hostSocketId: room.hostSocketId,
      players: Array.from(room.players.values()).map((p) => ({
        id: p.id,
        name: p.name,
        mistakes: p.mistakes,
        completedAt: p.completedAt,
        connected: p.connected,
      })),
    };
  }
}

module.exports = { RoomManager };
