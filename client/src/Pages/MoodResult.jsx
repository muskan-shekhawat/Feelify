import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchMoodPlaylist } from "../services/api";
import { usePlayer } from "../context/usePlayer";
import { MOOD_ORDER, MOODS, normalizeMoodId } from "../data/moods";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  MoreDotsIcon,
  PlayIcon,
  ShuffleIcon,
  SparkleIcon,
} from "../Components/Icons";

function formatDuration(ms) {
  if (!ms) return "";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function MoodResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const { playTrack, playPlaylist, currentTrack } = usePlayer();

  const queryParams = new URLSearchParams(location.search);
  const rawMood = queryParams.get("mood") || "happy";
  const reason = queryParams.get("reason");
  const activeMoodId = MOODS[normalizeMoodId(rawMood)]
    ? normalizeMoodId(rawMood)
    : "happy";
  const moodMeta = MOODS[activeMoodId];

  const [variant, setVariant] = useState(0);
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openTrackMenu, setOpenTrackMenu] = useState(null);

  useEffect(() => {
    setVariant(0);
  }, [activeMoodId]);

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMoodPlaylist(activeMoodId, variant);
      setPlaylist(data);
    } catch {
      setError("Could not reach the Feelify server on port 4000.");
    } finally {
      setLoading(false);
    }
  }, [activeMoodId, variant]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  return (
    <div>
      {/* Quick Mood Switcher */}
      <div className="mood-switcher-bar" aria-label="Switch mood">
        {MOOD_ORDER.map((id) => {
          const m = MOODS[id];
          return (
            <button
              key={id}
              type="button"
              className={`mood-chip-btn ${id === activeMoodId ? "active" : ""}`}
              onClick={() => navigate(`/result?mood=${id}`)}
            >
              <img src={m.icon} alt="" />
              <span>{m.title}</span>
            </button>
          );
        })}
      </div>

      {/* Personalized Mood Result Banner */}
      <section
        className="result-banner-card"
        style={{ background: moodMeta.gradient }}
      >
        <div className="result-banner-left">
          <img
            src={moodMeta.icon}
            alt={`${moodMeta.title} illustration`}
            className="result-illustration"
          />
          <div>
            <div className="result-vibe-label">Your current vibe is...</div>
            <h1 className="result-mood-heading">{moodMeta.uppercase}</h1>
            <p style={{ fontSize: "1.04rem", color: "var(--text-primary)", maxWidth: "460px" }}>
              {moodMeta.affirmation}
            </p>
            {reason && (
              <div className="pill-badge" style={{ marginTop: "0.85rem" }}>
                <SparkleIcon size={13} />
                <span>{reason}</span>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
          {playlist && (playlist.embedUrl || playlist.tracks?.length > 0) && (
            <button
              type="button"
              className="btn btn-purple"
              onClick={() => playPlaylist(playlist)}
            >
              <PlayIcon size={16} />
              <span>Play Vibe</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-glass"
            onClick={() => setVariant((v) => v + 1)}
            disabled={loading}
          >
            <ShuffleIcon size={16} />
            <span>Another Playlist</span>
          </button>

          <Link to="/questions" className="btn btn-pink">
            <span>Explore Another Mood</span>
          </Link>
        </div>
      </section>

      {error ? (
        <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
          <p style={{ marginBottom: "1rem", color: "var(--text-primary)" }}>{error}</p>
          <button type="button" className="btn btn-purple" onClick={loadPlaylist}>
            Retry Connection
          </button>
        </div>
      ) : (
        <div className="result-grid">
          {/* Left: Recommended Playlist & Spotify Embed */}
          <div className="glass-card" style={{ padding: "1.6rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--deep-purple)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Recommended Playlist
                </span>
                <h2 style={{ fontSize: "1.35rem", marginTop: "0.15rem" }}>
                  {loading ? "Finding your playlist..." : playlist?.name || `${moodMeta.title} Mix`}
                </h2>
              </div>

              {playlist?.spotifyUrl && (
                <a
                  href={playlist.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-glass"
                  style={{ padding: "0.52rem 0.95rem", fontSize: "0.82rem" }}
                >
                  <span>Spotify</span>
                  <ExternalLinkIcon size={14} />
                </a>
              )}
            </div>

            {loading ? (
              <div className="skeleton" style={{ height: "352px", width: "100%" }} />
            ) : playlist?.embedUrl ? (
              <div className="spotify-embed-frame">
                <iframe
                  src={playlist.embedUrl}
                  width="100%"
                  height="380"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  title={`Spotify playlist for ${moodMeta.title}`}
                />
              </div>
            ) : (
              <div className="status-notice">
                <strong>Connect Spotify Credentials for {moodMeta.title}:</strong>{" "}
                {playlist?.notice ||
                  "Add valid SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in server/.env to search and stream this mood live."}
              </div>
            )}

            {playlist?.notice && playlist?.embedUrl && (
              <div className="status-notice" style={{ marginTop: "1rem" }}>
                {playlist.notice}
              </div>
            )}
          </div>

          {/* Right: Song Cards & Playlist Details */}
          <div className="glass-card" style={{ padding: "1.6rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.1rem" }}>
              <img
                src={playlist?.image || moodMeta.icon}
                alt={playlist?.name || moodMeta.title}
                style={{ width: "68px", height: "68px", borderRadius: "16px", objectFit: "cover" }}
              />
              <div>
                <h3 style={{ fontSize: "1.15rem" }}>
                  {playlist?.name || `${moodMeta.title} Soundscape`}
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  {playlist?.owner ? `Curated by ${playlist.owner}` : moodMeta.shortDesc}
                  {playlist?.totalTracks ? ` • ${playlist.totalTracks} tracks` : ""}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "1.2rem" }}>
              {moodMeta.tags.map((tag) => (
                <span key={tag} className="pill-badge">
                  {tag}
                </span>
              ))}
            </div>

            <h4 style={{ fontSize: "0.95rem", marginBottom: "0.65rem" }}>
              Recommended Song Cards
            </h4>

            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="skeleton" style={{ height: "58px" }} />
                ))}
              </div>
            ) : playlist?.tracks?.length > 0 ? (
              <div>
                {playlist.tracks.map((track, idx) => {
                  const isActive = currentTrack?.id === track.id;
                  const menuOpen = openTrackMenu === track.id;
                  return (
                    <div
                      key={`${track.id}_${idx}`}
                      className={`track-item-row ${isActive ? "playing" : ""}`}
                      style={{ position: "relative" }}
                    >
                      <div className="track-item-left">
                        <img
                          src={track.albumImage || moodMeta.icon}
                          alt={track.name}
                          className="track-item-thumb"
                        />
                        <div style={{ minWidth: 0 }}>
                          <div className="music-card-title">{track.name}</div>
                          <div className="music-card-artist">
                            {track.artists}
                            {track.durationMs ? ` • ${formatDuration(track.durationMs)}` : ""}
                          </div>
                        </div>
                      </div>

                      <div className="track-item-actions">
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => playTrack(track, playlist.tracks, playlist)}
                          aria-label={`Play ${track.name}`}
                        >
                          <PlayIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="more-btn"
                          onClick={() => setOpenTrackMenu(menuOpen ? null : track.id)}
                          aria-label={`More options for ${track.name}`}
                        >
                          <MoreDotsIcon size={16} />
                        </button>
                      </div>

                      {menuOpen && (
                        <div
                          className="glass-card"
                          style={{
                            position: "absolute",
                            right: "10px",
                            top: "52px",
                            padding: "0.45rem",
                            zIndex: 25,
                            minWidth: "160px",
                          }}
                        >
                          {track.spotifyUrl && (
                            <a
                              href={track.spotifyUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="nav-item"
                              style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem" }}
                            >
                              <ExternalLinkIcon size={13} />
                              <span>Open in Spotify</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="status-notice">
                {playlist?.spotifyConnected
                  ? "No individual track previews returned for this playlist — use the Spotify player on the left to listen."
                  : "Individual song cards appear automatically once live Spotify API credentials are active in server/.env."}
              </div>
            )}

            <div
              style={{
                marginTop: "1.35rem",
                paddingTop: "1.1rem",
                borderTop: "1px solid var(--border-soft)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Did this soundtrack match your vibe?
              </span>
              <Link
                to={`/thankyou?mood=${activeMoodId}`}
                className="btn btn-pink"
                style={{ padding: "0.52rem 1rem", fontSize: "0.84rem" }}
              >
                <span>Share Feedback</span>
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MoodResult;
