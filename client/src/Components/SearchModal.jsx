import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchSpotify } from "../services/api";
import { usePlayer } from "../context/usePlayer";
import { MOOD_ORDER, MOODS } from "../data/moods";
import { CloseIcon, ExternalLinkIcon, PlayIcon, SearchIcon } from "./Icons";

function SearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const { playTrack, playPlaylist } = usePlayer();

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ playlists: [], tracks: [], notice: null });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await searchSpotify(query.trim());
      setResults({
        playlists: data.playlists || [],
        tracks: data.tracks || [],
        notice: data.notice || null,
      });
    } catch {
      setResults({
        playlists: [],
        tracks: [],
        notice: "Could not reach backend search right now.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search Spotify music"
      onClick={onClose}
    >
      <div
        className="glass-card modal-glass-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1rem",
          }}
        >
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
            Search songs, moods & playlists
          </h3>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <form
          onSubmit={handleSearch}
          style={{ display: "flex", gap: "0.6rem", marginBottom: "1.2rem" }}
        >
          <input
            type="text"
            className="input-glass"
            placeholder="Search a song, artist, or vibe (e.g. Billie Eilish, rain)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-purple" style={{ padding: "0.75rem 1.2rem" }}>
            <SearchIcon size={16} />
            <span>{loading ? "..." : "Search"}</span>
          </button>
        </form>

        {/* Quick Mood Jump */}
        <div style={{ marginBottom: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: "0.55rem",
            }}
          >
            Jump by mood
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {MOOD_ORDER.map((id) => {
              const m = MOODS[id];
              return (
                <button
                  key={id}
                  type="button"
                  className="mood-chip-btn"
                  onClick={() => {
                    onClose();
                    navigate(`/result?mood=${id}`);
                  }}
                >
                  <img src={m.icon} alt="" />
                  <span>{m.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {results.notice && (
          <div className="status-notice" style={{ marginBottom: "1rem" }}>
            {results.notice}
          </div>
        )}

        {results.tracks.length > 0 && (
          <div style={{ marginBottom: "1.25rem" }}>
            <h4 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>Songs</h4>
            {results.tracks.map((track) => (
              <div key={track.id} className="track-item-row">
                <div className="track-item-left">
                  <img
                    src={track.albumImage || "/images/feelify-mark.svg"}
                    alt={track.name}
                    className="track-item-thumb"
                  />
                  <div style={{ minWidth: 0 }}>
                    <div className="music-card-title">{track.name}</div>
                    <div className="music-card-artist">{track.artists}</div>
                  </div>
                </div>
                <div className="track-item-actions">
                  <button
                    type="button"
                    className="icon-circle-btn"
                    onClick={() => {
                      playTrack(track, results.tracks);
                      onClose();
                    }}
                    aria-label={`Play ${track.name}`}
                  >
                    <PlayIcon size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {results.playlists.length > 0 && (
          <div>
            <h4 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>Playlists</h4>
            {results.playlists.map((pl) => (
              <div key={pl.id} className="track-item-row">
                <div className="track-item-left">
                  <img
                    src={pl.image || "/images/mood-focused.svg"}
                    alt={pl.name}
                    className="track-item-thumb"
                  />
                  <div style={{ minWidth: 0 }}>
                    <div className="music-card-title">{pl.name}</div>
                    <div className="music-card-artist">by {pl.owner}</div>
                  </div>
                </div>
                <div className="track-item-actions">
                  <button
                    type="button"
                    className="icon-circle-btn"
                    onClick={() => {
                      playPlaylist(pl);
                      onClose();
                    }}
                    aria-label={`Play ${pl.name}`}
                  >
                    <PlayIcon size={15} />
                  </button>
                  {pl.spotifyUrl && (
                    <a
                      href={pl.spotifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="icon-circle-btn"
                      aria-label={`Open ${pl.name} in Spotify`}
                    >
                      <ExternalLinkIcon size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchModal;
