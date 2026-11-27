import React from "react";
import { Link } from "react-router-dom";
import FeelifyLogo from "./FeelifyLogo";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col">
          <div style={{ marginBottom: "0.75rem" }}>
            <FeelifyLogo />
          </div>
          <p style={{ maxWidth: "250px" }}>
            My Mood, My Music. Softly curated emotional soundscapes powered by
            the Spotify Web API.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/questions">Mood Quiz</Link>
          <Link to="/result?mood=happy">Playlists</Link>
          <Link to="/about">About Feelify</Link>
        </div>

        <div className="footer-col">
          <h4>Support & Legal</h4>
          <Link to="/contact">Contact</Link>
          <Link to="/thankyou">Share Feedback</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

        <div className="footer-col">
          <h4>Connect</h4>
          <a href="https://open.spotify.com" target="_blank" rel="noreferrer">
            Spotify
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="https://x.com" target="_blank" rel="noreferrer">
            X / Twitter
          </a>
          <p style={{ marginTop: "0.4rem" }}>support@feelify.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Feelify — My Mood, My Music.</span>
        <span>Crafted in pastel lavender & Spotify audio.</span>
      </div>
    </footer>
  );
}

export default Footer;
