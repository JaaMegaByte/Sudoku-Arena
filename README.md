# Sudoku Arena

Solo + real-time multiplayer Sudoku. React/TypeScript/Tailwind frontend,
Node/Express/Socket.IO backend. Scoped to the MVP feature set (see "What's
included" below) — accounts, daily puzzle, streaks, stats, and leaderboard
are intentionally left for a v2 pass.

## Project structure

```
sudoku-arena/
  backend/    Express REST API + Socket.IO multiplayer server
  frontend/   Vite + React + TypeScript + Tailwind client
```

## Running locally

**Backend** (in one terminal):
```bash
cd backend
npm install
cp .env.example .env
npm run dev        # starts on http://localhost:4000
```

**Frontend** (in another terminal):
```bash
cd frontend
npm install
npm run dev         # starts on http://localhost:5173
```

Open http://localhost:5173. Solo mode fetches a puzzle from the backend;
Multiplayer connects over Socket.IO to the same backend.

## What's included (MVP)

- Solo mode: Easy/Medium/Hard/Expert, notes, mistake tracking (3-strike
  limit), hints, timer, personal-best tracking (stored in the browser),
  result screen
- Multiplayer: create/join a 2–4 player room by code, server-generated
  shared puzzle, real-time progress bars, server-authoritative move
  validation and win detection (the server — never the client — decides
  who won)
- Sudoku generator/solver: guarantees a unique solution per puzzle, plus a
  logic-technique-based difficulty rater (not just clue count)
- Mobile-first responsive UI following the PRD's color system, typography,
  and "board dominates the screen" layout rule

## Deliberately deferred to v2 (per the PRD's own phasing)

Daily puzzle, streaks, statistics, leaderboard, accounts/profiles, and
rematch. The `Statistics`/`Game`/`Player` data model in the PRD assumes a
persistent database (Postgres) and auth, neither of which the MVP needs —
wiring those up now would mean building unused tables and login flows.
When you're ready for v2, the natural next steps are: add Postgres +
Prisma/Drizzle, add a lightweight guest-or-account auth layer, then persist
`Game`/`Player`/`Statistics` rows from the existing Socket.IO handlers.

## Deploying (backend on Render, frontend on InfinityFree)

InfinityFree only serves static files — it can't run a Node process or
WebSockets. So the backend has to run somewhere that supports Node, and
the frontend gets built to static files and uploaded to InfinityFree.
Render's free tier works well for the backend.

**1. Deploy the backend to Render**
- Push this repo to GitHub.
- On Render: New → Blueprint → point it at the repo. It will read
  `backend/render.yaml` and set everything up automatically.
  (No blueprint? New → Web Service, root directory `backend`, build
  command `npm install`, start command `npm start`.)
- After the first deploy, open the service → Environment, and set
  `CLIENT_ORIGIN` to your InfinityFree URL, e.g.
  `https://yoursite.infinityfreeapp.com` (comma-separate multiple
  origins if you also want localhost to keep working).
- Note the backend's public URL, e.g.
  `https://sudoku-arena-backend.onrender.com`.

**2. Build the frontend for that backend**
```bash
cd frontend
cp .env.production.example .env.production
# edit .env.production and set VITE_API_URL to your Render URL
npm install
npm run build
```
This produces static files in `frontend/dist/`.

**3. Upload to InfinityFree**
- In the InfinityFree control panel, open File Manager (or connect via
  FTP) and go to `htdocs/`.
- Upload the *contents* of `frontend/dist/` (not the folder itself)
  into `htdocs/`.
- Visit your InfinityFree domain — it loads the static app, which talks
  to your Render backend for puzzles and multiplayer.

**Note:** Render's free tier sleeps after inactivity, so the first
request after idling can take ~30–60 seconds to wake it back up.

## Notes on the multiplayer architecture

- Rooms currently live in an in-memory `Map` in `RoomManager.js`. That's
  fine for a single server process. If you deploy multiple instances,
  swap the internals for Redis (hash per room code) and add the
  `socket.io-redis` adapter so broadcasts reach sockets connected to a
  different instance — the public API of `RoomManager` wouldn't need to
  change.
- Every move a client sends is a claim ("I entered 7 at row 3, col 5"),
  never a result. The server validates against the solution and is the
  only thing that ever declares a winner.
