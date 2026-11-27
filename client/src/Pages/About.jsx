import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { MOOD_ORDER, MOODS } from "../data/moods";
import { ArrowRightIcon } from "../Components/Icons";

function About() {
  const navigate = useNavigate();

  return (
    <div>
      <div style={{ maxWidth: "680px", marginBottom: "2.5rem" }}>
        <span className="pill-badge" style={{ marginBottom: "0.85rem" }}>
          About Feelify
        </span>
        <h1 style={{ fontSize: "clamp(2.1rem, 4vw, 3.1rem)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "0.85rem" }}>
          My Mood, My Music.
        </h1>
        <p style={{ fontSize: "1.05rem", color: "var(--text-secondary)" }}>
          Feelify is a mood-driven music discovery platform designed to feel
          like a quiet emotional companion. Tell us how you feel, and we tune
          your moment with Spotify soundtracks that fit.
        </p>
      </div>

      <div className="why-grid" style={{ marginBottom: "3rem" }}>
        <div className="glass-card why-card">
          <div className="why-badge">01</div>
          <h3 style={{ marginBottom: "0.45rem" }}>Feeling First</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Instead of hunting through endless playlists, start directly with
            what&apos;s happening inside.
          </p>
        </div>

        <div className="glass-card why-card">
          <div className="why-badge">02</div>
          <h3 style={{ marginBottom: "0.45rem" }}>Energy & Context</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Tempo and arrangement adapt to whether you&apos;re resting, studying,
            commuting, or moving fast.
          </p>
        </div>

        <div className="glass-card why-card">
          <div className="why-badge">03</div>
          <h3 style={{ marginBottom: "0.45rem" }}>Real Spotify Streams</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Built directly on top of the Spotify Web API for real playlists,
            artwork, tracks, and embeds.
          </p>
        </div>
      </div>

      <h2 style={{ fontSize: "1.5rem", marginBottom: "1.15rem" }}>
        The 7 Feelify Moods
      </h2>
      <div className="moods-7-grid" style={{ marginBottom: "2.5rem" }}>
        {MOOD_ORDER.map((id) => {
          const m = MOODS[id];
          return (
            <button
              key={id}
              type="button"
              className="mood-collectible-card"
              style={{ background: m.gradient }}
              onClick={() => navigate(`/result?mood=${id}`)}
            >
              <img src={m.icon} alt={m.title} className="mood-collectible-icon" />
              <div>
                <div className="mood-collectible-title">{m.title}</div>
                <p className="mood-collectible-desc">{m.shortDesc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <Link to="/questions" className="btn btn-purple">
        <span>Start Your Mood Quiz</span>
        <ArrowRightIcon size={17} />
      </Link>
    </div>
  );
}

export default About;
