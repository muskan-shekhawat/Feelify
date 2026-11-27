import React from "react";
import { Link } from "react-router-dom";

function LegalPage({ type = "privacy" }) {
  const isPrivacy = type === "privacy";

  return (
    <div style={{ maxWidth: "740px", margin: "0 auto" }}>
      <div className="glass-card" style={{ padding: "2.35rem" }}>
        <span className="pill-badge" style={{ marginBottom: "0.85rem" }}>
          {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
        </span>
        <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>
          {isPrivacy ? "Your emotions stay yours." : "Using Feelify"}
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>
          {isPrivacy
            ? "Feelify uses your quiz answers strictly in your browser session to calculate your current mood and request matching playlists from the Spotify Web API. Recently played history stays locally in your browser."
            : "Feelify surfaces music recommendations and official Spotify embeds powered by the Spotify Web API. All audio playback, tracks, and artwork remain subject to Spotify's platform terms."}
        </p>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.6rem" }}>
          {isPrivacy
            ? "Feedback or contact messages you explicitly submit are stored only for product improvement and support replies."
            : "For questions or content inquiries, reach out to support@feelify.com."}
        </p>
        <Link to="/" className="btn btn-purple">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default LegalPage;
