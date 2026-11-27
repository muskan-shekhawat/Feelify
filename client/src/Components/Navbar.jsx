import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FeelifyLogo from "./FeelifyLogo";
import {
  CloseIcon,
  CompassIcon,
  HomeIcon,
  MenuIcon,
  MusicIcon,
  SearchIcon,
  SparkleIcon,
  UserIcon,
} from "./Icons";

function Navbar({ onOpenSearch }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const goDiscover = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header className="navbar-wrap">
        <nav className="navbar-glass" aria-label="Main navigation">
          {/* Left: Feelify Logo */}
          <Link to="/" onClick={() => setMenuOpen(false)}>
            <FeelifyLogo />
          </Link>

          {/* Center Links */}
          <div className={`nav-center ${menuOpen ? "open" : ""}`}>
            <Link
              to="/"
              className={`nav-item ${isActive("/") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <a
              href="/#discover"
              className="nav-item"
              onClick={goDiscover}
            >
              Discover
            </a>
            <Link
              to="/questions"
              className={`nav-item ${isActive("/questions") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Your Mood
            </Link>
            <Link
              to="/result?mood=happy"
              className={`nav-item ${isActive("/result") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Playlists
            </Link>
            <Link
              to="/about"
              className={`nav-item ${isActive("/about") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              About
            </Link>
          </div>

          {/* Right Actions */}
          <div className="nav-right">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onOpenSearch}
              aria-label="Search music"
              title="Search Spotify"
            >
              <SearchIcon size={17} />
            </button>
            <Link
              to="/contact"
              className="icon-circle-btn"
              aria-label="Profile and support"
              title="Contact & Support"
            >
              <UserIcon size={17} />
            </Link>
            <Link to="/questions" className="nav-cta-btn">
              Get Started
            </Link>
            <button
              type="button"
              className="icon-circle-btn mobile-menu-toggle"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Native-App Bottom Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link to="/" className={`mobile-tab-item ${isActive("/") ? "active" : ""}`}>
          <HomeIcon size={19} />
          <span>Home</span>
        </Link>
        <a href="/#discover" onClick={goDiscover} className="mobile-tab-item">
          <CompassIcon size={19} />
          <span>Discover</span>
        </a>
        <Link
          to="/questions"
          className={`mobile-tab-item ${isActive("/questions") ? "active" : ""}`}
        >
          <SparkleIcon size={18} />
          <span>Mood Quiz</span>
        </Link>
        <Link
          to="/result?mood=happy"
          className={`mobile-tab-item ${isActive("/result") ? "active" : ""}`}
        >
          <MusicIcon size={19} />
          <span>Playlists</span>
        </Link>
      </nav>
    </>
  );
}

export default Navbar;
