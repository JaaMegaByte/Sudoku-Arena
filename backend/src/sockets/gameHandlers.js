const { RoomManager } = require('../rooms/RoomManager');

const roomManager = new RoomManager();

function registerGameHandlers(io, socket) {
  socket.on('create_room', ({ name, difficulty, maxPlayers }, ack) => {
    const room = roomManager.createRoom({
      hostSocketId: socket.id,
      hostName: name,
      difficulty,
      maxPlayers,
    });
    socket.join(room.code);
    ack?.({ ok: true, room: roomManager.publicRoomState(room) });
  });

  socket.on('join_room', ({ code, name }, ack) => {
    const result = roomManager.joinRoom(code, socket.id, name);
    if (result.error) return ack?.({ ok: false, error: result.error });
    socket.join(code);
    const state = roomManager.publicRoomState(result.room);
    io.to(code).emit('room_state', state);
    ack?.({ ok: true, room: state });
  });

  socket.on('start_game', ({ code }, ack) => {
    const room = roomManager.rooms.get(code);
    if (!room) return ack?.({ ok: false, error: 'ROOM_NOT_FOUND' });
    if (room.hostSocketId !== socket.id) return ack?.({ ok: false, error: 'NOT_HOST' });

    const result = roomManager.startGame(code);
    if (result.error) return ack?.({ ok: false, error: result.error });

    // Only the puzzle (with blanks), never the solution, goes to clients.
    io.to(code).emit('game_started', {
      grid: result.room.puzzle.grid,
      difficulty: result.room.difficulty,
      startedAt: result.room.startedAt,
    });
    ack?.({ ok: true });
  });

  socket.on('enter_number', ({ code, row, col, value }) => {
    const result = roomManager.applyMove(code, socket.id, { row, col, value });
    if (result.error) return;
    const { player, correct, progressPct, wonNow, index } = result;

    io.to(code).emit('player_progress', {
      playerId: socket.id,
      index,
      correct,
      progressPct,
      mistakes: player.mistakes,
    });

    if (wonNow) {
      io.to(code).emit('game_ended', {
        winnerId: socket.id,
        winnerName: player.name,
        finishedAt: player.completedAt,
        mistakes: player.mistakes,
      });
      result.room.status = 'finished';
    }
  });

  socket.on('remove_number', ({ code, row, col }) => {
    const result = roomManager.removeValue(code, socket.id, { row, col });
    if (result.error) return;
    io.to(code).emit('cell_cleared', { playerId: socket.id, row, col });
  });

  socket.on('leave_room', ({ code }) => {
    handleLeave(io, socket, code);
  });

  socket.on('disconnect', () => {
    const room = roomManager.findRoomBySocket(socket.id);
    if (room) handleLeave(io, socket, room.code);
  });
}

function handleLeave(io, socket, code) {
  const room = roomManager.leaveRoom(code, socket.id);
  socket.leave(code);
  if (room) {
    io.to(code).emit('room_state', roomManager.publicRoomState(room));
    io.to(code).emit('player_left', { playerId: socket.id });
  }
}

module.exports = { registerGameHandlers, roomManager };
