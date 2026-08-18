import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SoloDifficulty from './pages/SoloDifficulty';
import SoloGame from './pages/SoloGame';
import Result from './pages/Result';
import MultiplayerHome from './pages/MultiplayerHome';
import CreateRoom from './pages/CreateRoom';
import JoinRoom from './pages/JoinRoom';
import MultiplayerLobby from './pages/MultiplayerLobby';
import MultiplayerGame from './pages/MultiplayerGame';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/solo" element={<SoloDifficulty />} />
        <Route path="/solo/play" element={<SoloGame />} />
        <Route path="/solo/result" element={<Result />} />
        <Route path="/multiplayer" element={<MultiplayerHome />} />
        <Route path="/multiplayer/create" element={<CreateRoom />} />
        <Route path="/multiplayer/join" element={<JoinRoom />} />
        <Route path="/multiplayer/lobby" element={<MultiplayerLobby />} />
        <Route path="/multiplayer/game" element={<MultiplayerGame />} />
      </Routes>
    </BrowserRouter>
  );
}
