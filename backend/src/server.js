const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const puzzleRoutes = require('./routes/puzzle');
const { registerGameHandlers } = require('./sockets/gameHandlers');

const PORT = process.env.PORT || 4000;

// CLIENT_ORIGIN can be a single URL or a comma-separated list, e.g.
// "https://yoursite.infinityfreeapp.com,http://localhost:5173"
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: CLIENT_ORIGINS,
  methods: ['GET', 'POST'],
};

const app = express();
app.use(cors(corsOptions));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/puzzle', puzzleRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions,
});

io.on('connection', (socket) => {
  registerGameHandlers(io, socket);
});

server.listen(PORT, () => {
  console.log(`Sudoku Arena backend listening on port ${PORT}`);
});
