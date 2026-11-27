import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { PlayerProvider } from "./context/PlayerContext";
import { usePlayer } from "./context/usePlayer";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import FloatingPlayer from "./Components/FloatingPlayer";
import SearchModal from "./Components/SearchModal";
import Welcome from "./Pages/Welcome";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import Questions from "./Pages/Questions";
import ThankYou from "./Pages/ThankYou";
import MoodResult from "./Pages/MoodResult";
import LegalPage from "./Pages/LegalPage";
import "./App.css";

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const { currentTrack, activePlaylist } = usePlayer();
  const hasPlayer = Boolean(currentTrack || activePlaylist);

  return (
    <div className={`app-shell ${hasPlayer ? "has-player" : ""}`}>
      {/* Pastel Lavender & Pink Backdrop + 3D Floating Spheres */}
      <div className="pastel-backdrop" aria-hidden="true">
        <div className="floating-3d-shape shape-lavender-pill" />
        <div className="floating-3d-shape shape-pink-sphere" />
        <div className="floating-3d-shape shape-lilac-orb" />
      </div>

      <Navbar onOpenSearch={() => setSearchOpen(true)} />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/questions" element={<Questions />} />
          <Route path="/result" element={<MoodResult />} />
          <Route path="/thankyou" element={<ThankYou />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
        </Routes>
      </main>

      <Footer />
      <FloatingPlayer />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <PlayerProvider>
        <AppShell />
      </PlayerProvider>
    </Router>
  );
}

export default App;
