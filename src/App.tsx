import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MainMenuPage } from "@/pages/MainMenuPage";
import { GamePage } from "@/pages/GamePage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainMenuPage />} />
        <Route path="/game" element={<GamePage />} />
      </Routes>
    </Router>
  );
}
