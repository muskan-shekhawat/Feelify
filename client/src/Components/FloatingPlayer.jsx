import React from "react";
import { usePlayer } from "../context/usePlayer";
import { MOODS, normalizeMoodId } from "../data/moods";
import {
  CloseIcon,
  ExternalLinkIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
  VolumeIcon,
} from "./Icons";

function formatSeconds(sec) {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function FloatingPlayer() {
  const {
    queue,
    currentTrack,
    activePlaylist,
    hasAudioPreview,
    isPlaying,
    shuffle,
    repeat,
    currentTime,
    duration,
    volume,
    muted,
    embedOpen,
    setShuffle,
    cycleRepeat,
    setVolume,
    setMuted,
    setEmbedOpen,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
  } = usePlayer();

  if (!currentTrack && !activePlaylist) {
    return null;
  }

  const moodMeta =
    MOODS[normalizeMoodId(currentTrack?.mood || activePlaylist?.mood)] || MOODS.focused;

  const coverImg =
    currentTrack?.albumImage || activePlaylist?.image || moodMeta.icon;
  const title = currentTrack?.name || activePlaylist?.name || "Feelify Mix";
  const subtitle =
    currentTrack?.artists || activePlaylist?.owner || `${moodMeta.title} Vibe`;

  const embedUrl = currentTrack?.id
    ? `https://open.spotify.com/embed/track/${currentTrack.id}?utm_source=generator`
    : activePlaylist?.embedUrl || null;

  const spotifyLink = currentTrack?.spotifyUrl || activePlaylist?.spotifyUrl;

  return (
    <div className="floating-player-dock" role="region" aria-label="Music player">
      {embedOpen && embedUrl && (
        <div className="player-embed-drawer">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "0.55rem",
              padding: "0 0.25rem",
            }}
          >
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--deep-purple)" }}>
              Spotify Player — {title}
            </span>
            <button
              type="button"
              className="player-ctrl-btn"
              onClick={() => setEmbedOpen(false)}
              aria-label="Close Spotify player drawer"
            >
              <CloseIcon size={16} />
            </button>
          </div>
          <iframe
            src={embedUrl}
            width="100%"
            height="152"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            style={{ borderRadius: "14px", display: "block" }}
            title={`Spotify player for ${title}`}
          />
        </div>
      )}

      <div className="floating-player-glass">
        {/* Track Info */}
        <div className="player-track-info">
          <img src={coverImg} alt={title} className="player-cover" />
          <div style={{ minWidth: 0 }}>
            <div className="music-card-title">{title}</div>
            <div className="music-card-artist">{subtitle}</div>
          </div>
        </div>

        {/* Center Controls */}
        <div className="player-center-controls">
          <div className="player-buttons-row">
            <button
              type="button"
              className={`player-ctrl-btn ${shuffle ? "active-toggle" : ""}`}
              onClick={() => setShuffle((s) => !s)}
              disabled={queue.length < 2}
              title={queue.length < 2 ? "Load a playlist queue to shuffle" : "Shuffle queue"}
              aria-label="Toggle shuffle"
            >
              <ShuffleIcon size={15} />
            </button>

            <button
              type="button"
              className="player-ctrl-btn"
              onClick={prevTrack}
              disabled={queue.length === 0}
              title="Previous track"
              aria-label="Previous track"
            >
              <PrevIcon size={17} />
            </button>

            <button
              type="button"
              className="player-play-main"
              onClick={togglePlay}
              title={
                hasAudioPreview
                  ? isPlaying
                    ? "Pause preview"
                    : "Play preview"
                  : embedOpen
                    ? "Hide Spotify player"
                    : "Open Spotify player"
              }
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {hasAudioPreview ? (
                isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />
              ) : (
                <PlayIcon size={18} />
              )}
            </button>

            <button
              type="button"
              className="player-ctrl-btn"
              onClick={nextTrack}
              disabled={queue.length === 0}
              title="Next track"
              aria-label="Next track"
            >
              <NextIcon size={17} />
            </button>

            <button
              type="button"
              className={`player-ctrl-btn ${repeat !== "off" ? "active-toggle" : ""}`}
              onClick={cycleRepeat}
              disabled={!hasAudioPreview && queue.length < 2}
              title={`Repeat: ${repeat}`}
              aria-label={`Repeat mode: ${repeat}`}
            >
              <RepeatIcon size={15} />
            </button>
          </div>

          <div className="player-progress-row">
            <span>{hasAudioPreview ? formatSeconds(currentTime) : "Spotify"}</span>
            <input
              type="range"
              min={0}
              max={duration || 30}
              step={0.5}
              value={hasAudioPreview ? currentTime : 0}
              disabled={!hasAudioPreview}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="range-slider"
              aria-label="Track progress"
            />
            <span>
              {hasAudioPreview
                ? formatSeconds(duration)
                : currentTrack?.durationMs
                  ? formatSeconds(currentTrack.durationMs / 1000)
                  : "Embed"}
            </span>
          </div>
        </div>

        {/* Right Volume & Spotify Drawer Controls */}
        <div className="player-right-tools">
          {hasAudioPreview ? (
            <>
              <button
                type="button"
                className="player-ctrl-btn"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute" : "Mute"}
              >
                <VolumeIcon size={16} muted={muted || volume === 0} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(Number(e.target.value));
                }}
                className="range-slider"
                style={{ maxWidth: "90px" }}
                aria-label="Volume"
              />
            </>
          ) : (
            embedUrl && (
              <button
                type="button"
                className="btn btn-pink"
                style={{ padding: "0.42rem 0.9rem", fontSize: "0.78rem" }}
                onClick={() => setEmbedOpen((o) => !o)}
              >
                {embedOpen ? "Hide Embed" : "Spotify Player"}
              </button>
            )
          )}

          {spotifyLink && (
            <a
              href={spotifyLink}
              target="_blank"
              rel="noreferrer"
              className="icon-circle-btn"
              title="Open in Spotify"
              aria-label="Open in Spotify"
            >
              <ExternalLinkIcon size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default FloatingPlayer;
