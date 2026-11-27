import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchDiscover } from "../services/api";
import { usePlayer } from "../context/usePlayer";
import { MOMENTS, MOOD_ORDER, MOODS } from "../data/moods";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  MoreDotsIcon,
  NextIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  SparkleIcon,
} from "../Components/Icons";

function Welcome() {
  const navigate = useNavigate();
  const { playTrack, playPlaylist, recentlyPlayed, currentTrack } = usePlayer();

  const [discover, setDiscover] = useState(null);
  const [loadingDiscover, setLoadingDiscover] = useState(true);
  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [previewMoodIdx, setPreviewMoodIdx] = useState(0);

  useEffect(() => {
    let active = true;
    fetchDiscover()
      .then((data) => {
        if (active) setDiscover(data);
      })
      .catch(() => {
        if (active) {
          setDiscover({
            spotifyConnected: false,
            statusNote: "Backend server offline — start server on port 4000 for Spotify discovery.",
            recommendedTracks: [],
            trendingPlaylists: [],
            popularArtists: [],
            moodCollections: [],
          });
        }
      })
      .finally(() => {
        if (active) setLoadingDiscover(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroTrack = discover?.recommendedTracks?.[0] || null;
  const previewMood = MOODS[MOOD_ORDER[previewMoodIdx % MOOD_ORDER.length]];

  const handleHeroPlay = () => {
    if (heroTrack) {
      playTrack(heroTrack, discover.recommendedTracks);
    } else {
      navigate(`/result?mood=${previewMood.id}`);
    }
  };

  return (
    <div>
      {/* 5. HERO SECTION */}
      <section className="hero-section">
        <div>
          <span className="pill-badge">
            <SparkleIcon size={13} />
            <span>My Mood, My Music.</span>
          </span>

          <h1 className="hero-headline">
            Music that{" "}
            <span className="hero-headline-accent">feels like you.</span>
          </h1>

          <p className="hero-subcopy">
            Every mood has a melody. Discover songs that understand how you
            feel, one moment at a time.
          </p>

          <div className="hero-actions">
            <Link to="/questions" className="btn btn-purple">
              <span>Discover My Mood</span>
              <ArrowRightIcon size={17} />
            </Link>
            <a href="#discover" className="btn btn-glass">
              <span>Explore Music</span>
            </a>
          </div>

          <div className="hero-wave-strip">
            <div className="wave-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <span>7 emotional soundscapes synced with Spotify Web API</span>
          </div>
        </div>

        {/* Visual Showcase Inspired by Reference Mobile Mockup */}
        <div className="hero-showcase">
          <div className="hero-floating-chip chip-top-left">
            <img
              src={MOODS.romantic.icon}
              alt="Romantic mood"
              className="chip-thumb"
            />
            <div>
              <div style={{ fontSize: "0.82rem", fontWeight: 700 }}>
                {MOODS.romantic.title} Vibe
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                Tap a feeling
              </div>
            </div>
          </div>

          <div className="hero-player-card">
            <div className="hero-album-frame">
              <img
                src={heroTrack?.albumImage || previewMood.icon}
                alt={heroTrack?.name || `${previewMood.title} artwork`}
              />
            </div>

            <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>
              {heroTrack ? heroTrack.name : `${previewMood.title} Mood Mix`}
            </div>
            <div
              style={{
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
                marginTop: "0.18rem",
              }}
            >
              {heroTrack ? heroTrack.artists : previewMood.shortDesc}
            </div>

            <div className="mini-progress-track">
              <div className="mini-progress-fill" />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.72rem",
                color: "var(--text-secondary)",
              }}
            >
              <span>{heroTrack ? "Spotify Preview" : "Mood Preview"}</span>
              <span>{previewMood.title}</span>
            </div>

            <div className="mini-controls-row">
              <button
                type="button"
                className="player-ctrl-btn"
                onClick={() =>
                  setPreviewMoodIdx((i) => (i - 1 + MOOD_ORDER.length) % MOOD_ORDER.length)
                }
                aria-label="Previous mood preview"
              >
                <PrevIcon size={17} />
              </button>
              <button
                type="button"
                className="mini-play-circle"
                onClick={handleHeroPlay}
                aria-label="Play preview"
              >
                <PlayIcon size={19} />
              </button>
              <button
                type="button"
                className="player-ctrl-btn"
                onClick={() => setPreviewMoodIdx((i) => (i + 1) % MOOD_ORDER.length)}
                aria-label="Next mood preview"
              >
                <NextIcon size={17} />
              </button>
              <button
                type="button"
                className="player-ctrl-btn"
                onClick={() => navigate(`/result?mood=${previewMood.id}`)}
                aria-label="Open mood playlist"
                title="Open mood playlist"
              >
                <RepeatIcon size={16} />
              </button>
            </div>
          </div>

          <div className="hero-floating-chip chip-bottom-right">
            <img
              src={MOODS.relaxed.icon}
              alt="Relaxed mood"
              className="chip-thumb"
            />
            <div>
              <div style={{ fontSize: "0.82rem", fontWeight: 700 }}>
                Mood Matched
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--deep-purple)" }}>
                My Mood, My Music
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. MOOD DISCOVERY SECTION */}
      <section id="discover" className="section-block">
        <div className="section-heading-center">
          <span className="pill-badge">Mood Discovery</span>
          <h2>How are you feeling today?</h2>
          <p>
            Tell us what&apos;s going on inside. We&apos;ll find the soundtrack
            for your moment.
          </p>
        </div>

        <div className="moods-7-grid">
          {MOOD_ORDER.map((moodId) => {
            const m = MOODS[moodId];
            return (
              <button
                key={moodId}
                type="button"
                className="mood-collectible-card"
                style={{ background: m.gradient }}
                onClick={() => navigate(`/result?mood=${moodId}`)}
              >
                <img
                  src={m.icon}
                  alt={`${m.title} mood icon`}
                  className="mood-collectible-icon"
                />
                <div>
                  <div className="mood-collectible-title">{m.title}</div>
                  <p className="mood-collectible-desc">{m.shortDesc}</p>
                </div>
                <span className="mood-collectible-arrow">
                  <span>Listen now</span>
                  <ArrowRightIcon size={14} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 9. MUSIC DISCOVERY ("Made for your mood.") */}
      <section id="made-for-mood" className="section-block">
        <div className="section-heading-left">
          <div>
            <span className="pill-badge" style={{ marginBottom: "0.65rem" }}>
              Spotify Live Discovery
            </span>
            <h2>Made for your mood.</h2>
            <p>
              Real-time tracks, playlists, and artists pulled directly from the
              Spotify Web API.
            </p>
          </div>
          <Link to="/questions" className="btn btn-glass">
            <span>Personalize via Quiz</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>

        {loadingDiscover ? (
          <div className="music-cards-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="glass-card" style={{ padding: "1rem" }}>
                <div className="skeleton" style={{ height: "190px", marginBottom: "0.85rem" }} />
                <div className="skeleton" style={{ height: "16px", width: "75%", marginBottom: "0.45rem" }} />
                <div className="skeleton" style={{ height: "13px", width: "50%" }} />
              </div>
            ))}
          </div>
        ) : discover?.spotifyConnected ? (
          <>
            {/* Popular Artists */}
            {discover.popularArtists?.length > 0 && (
              <div className="discovery-subblock">
                <div className="discovery-subtitle-row">
                  <h3>Popular Artists</h3>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    From live mood mixes
                  </span>
                </div>
                <div className="artists-scroll-row">
                  {discover.popularArtists.map((artist) => (
                    <a
                      key={artist.id}
                      href={artist.spotifyUrl || "https://open.spotify.com"}
                      target="_blank"
                      rel="noreferrer"
                      className="artist-avatar-card"
                    >
                      <div className="artist-avatar-ring">
                        <img
                          src={artist.image || "/images/feelify-mark.svg"}
                          alt={artist.name}
                          className="artist-avatar-img"
                        />
                      </div>
                      <div className="artist-avatar-name">{artist.name}</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Songs */}
            {discover.recommendedTracks?.length > 0 && (
              <div className="discovery-subblock">
                <div className="discovery-subtitle-row">
                  <h3>Recommended Songs</h3>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    Click play to stream
                  </span>
                </div>
                <div className="music-cards-grid">
                  {discover.recommendedTracks.slice(0, 8).map((track, idx) => {
                    const menuKey = `track_${track.id}_${idx}`;
                    const isMenuOpen = openMenuKey === menuKey;
                    const isActive = currentTrack?.id === track.id;
                    return (
                      <div
                        key={menuKey}
                        className="music-card"
                        style={
                          isActive
                            ? { borderColor: "var(--deep-purple)", background: "rgba(230,214,250,0.65)" }
                            : undefined
                        }
                      >
                        <div className="music-art-wrap">
                          <img
                            src={track.albumImage || MOODS[track.mood]?.icon || "/images/feelify-mark.svg"}
                            alt={track.name}
                          />
                          <button
                            type="button"
                            className="music-card-play-overlay"
                            onClick={() => playTrack(track, discover.recommendedTracks)}
                            aria-label={`Play ${track.name}`}
                          >
                            <PlayIcon size={17} />
                          </button>
                        </div>

                        <div className="music-card-meta-row">
                          <div style={{ minWidth: 0 }}>
                            <div className="music-card-title">{track.name}</div>
                            <div className="music-card-artist">{track.artists}</div>
                          </div>
                          <button
                            type="button"
                            className="more-btn"
                            aria-label={`More options for ${track.name}`}
                            onClick={() => setOpenMenuKey(isMenuOpen ? null : menuKey)}
                          >
                            <MoreDotsIcon size={16} />
                          </button>
                        </div>

                        {isMenuOpen && (
                          <div
                            className="glass-card"
                            style={{
                              position: "absolute",
                              right: "12px",
                              bottom: "52px",
                              padding: "0.5rem",
                              zIndex: 20,
                              minWidth: "165px",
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
                            {track.mood && (
                              <Link
                                to={`/result?mood=${track.mood}`}
                                className="nav-item"
                                style={{ display: "block", fontSize: "0.82rem" }}
                              >
                                Open {MOODS[track.mood]?.title} Mood
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Trending Playlists */}
            {discover.trendingPlaylists?.length > 0 && (
              <div className="discovery-subblock">
                <div className="discovery-subtitle-row">
                  <h3>Trending Playlists</h3>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    Live Spotify playlists
                  </span>
                </div>
                <div className="music-cards-grid">
                  {discover.trendingPlaylists.slice(0, 4).map((pl) => {
                    const menuKey = `pl_${pl.id}`;
                    const isMenuOpen = openMenuKey === menuKey;
                    return (
                      <div key={pl.id} className="music-card">
                        <div className="music-art-wrap">
                          <img
                            src={pl.image || "/images/mood-focused.svg"}
                            alt={pl.name}
                          />
                          <button
                            type="button"
                            className="music-card-play-overlay"
                            onClick={() => playPlaylist(pl)}
                            aria-label={`Play ${pl.name}`}
                          >
                            <PlayIcon size={17} />
                          </button>
                        </div>
                        <div className="music-card-meta-row">
                          <div style={{ minWidth: 0 }}>
                            <div className="music-card-title">{pl.name}</div>
                            <div className="music-card-artist">by {pl.owner}</div>
                          </div>
                          <button
                            type="button"
                            className="more-btn"
                            onClick={() => setOpenMenuKey(isMenuOpen ? null : menuKey)}
                            aria-label={`More options for ${pl.name}`}
                          >
                            <MoreDotsIcon size={16} />
                          </button>
                        </div>

                        {isMenuOpen && (
                          <div
                            className="glass-card"
                            style={{
                              position: "absolute",
                              right: "12px",
                              bottom: "52px",
                              padding: "0.5rem",
                              zIndex: 20,
                              minWidth: "165px",
                            }}
                          >
                            <a
                              href={pl.spotifyUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="nav-item"
                              style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem" }}
                            >
                              <ExternalLinkIcon size={13} />
                              <span>Open in Spotify</span>
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recently Played */}
            {(recentlyPlayed.length > 0 || discover.recommendedTracks?.length > 0) && (
              <div className="discovery-subblock">
                <div className="discovery-subtitle-row">
                  <h3>Recently Played</h3>
                  <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {recentlyPlayed.length > 0 ? "Your recent session" : "Fresh from Spotify"}
                  </span>
                </div>
                <div className="glass-card track-list-glass">
                  {(recentlyPlayed.length > 0
                    ? recentlyPlayed.slice(0, 5)
                    : discover.recommendedTracks.slice(0, 4)
                  ).map((track) => (
                    <div key={track.id || track.name} className="track-item-row">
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
                          onClick={() => playTrack(track, discover.recommendedTracks)}
                          aria-label={`Play ${track.name}`}
                        >
                          <PlayIcon size={15} />
                        </button>
                        {track.spotifyUrl && (
                          <a
                            href={track.spotifyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="icon-circle-btn"
                            aria-label={`Open ${track.name} in Spotify`}
                          >
                            <ExternalLinkIcon size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="glass-card" style={{ padding: "1.85rem" }}>
            <div className="status-notice" style={{ marginBottom: "1.25rem" }}>
              <strong>Spotify API Waiting for Fresh Credentials:</strong>{" "}
              {discover?.statusNote ||
                "Update SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in server/.env to populate live Recommended Songs, Trending Playlists, and Popular Artists."}
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem", marginBottom: "1rem" }}>
              Feelify never uses fake songs or static placeholder tracks. You can already open any mood below to stream the real Spotify Embed playlists, or take the mood quiz now.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
              {["happy", "sad", "relaxed", "focused"].map((id) => (
                <Link
                  key={id}
                  to={`/result?mood=${id}`}
                  className="mood-chip-btn"
                >
                  <img src={MOODS[id].icon} alt="" />
                  <span>Open {MOODS[id].title} Playlist</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Mood-Based Collections */}
        <div className="discovery-subblock">
          <div className="discovery-subtitle-row">
            <h3>Mood-Based Collections</h3>
            <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              7 curated emotional channels
            </span>
          </div>
          <div className="music-cards-grid">
            {MOOD_ORDER.slice(0, 4).map((id) => {
              const m = MOODS[id];
              const liveCol = discover?.moodCollections?.find((c) => c.mood === id);
              return (
                <div
                  key={id}
                  className="music-card"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/result?mood=${id}`)}
                >
                  <div className="music-art-wrap" style={{ background: m.gradient }}>
                    <img src={liveCol?.image || m.icon} alt={m.title} />
                    <span className="music-card-play-overlay" aria-hidden="true">
                      <PlayIcon size={17} />
                    </span>
                  </div>
                  <div className="music-card-title">
                    {liveCol?.title || `${m.title} Collection`}
                  </div>
                  <div className="music-card-artist">{m.shortDesc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. DISCOVER YOUR SOUND */}
      <section className="section-block">
        <div
          className="glass-card"
          style={{
            padding: "2.35rem",
            background: "linear-gradient(135deg, rgba(255,255,255,0.86), rgba(230,214,250,0.68))",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1.75rem",
          }}
        >
          <div style={{ maxWidth: "560px" }}>
            <span className="pill-badge" style={{ marginBottom: "0.8rem" }}>
              Discover Your Sound
            </span>
            <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: "0.65rem" }}>
              Explore music according to emotions, not generic charts.
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.98rem" }}>
              Whether you&apos;re feeling sunlit, heartbroken, romantic, or deeply
              focused, Feelify translates emotional states into soundscapes that fit.
            </p>
          </div>
          <Link to="/questions" className="btn btn-purple">
            <span>Take the 3-Step Quiz</span>
            <ArrowRightIcon size={17} />
          </Link>
        </div>
      </section>

      {/* MUSIC FOR EVERY MOMENT */}
      <section className="section-block">
        <div className="section-heading-center">
          <span className="pill-badge">Music for Every Moment</span>
          <h2>Soundtracks for every hour of your day.</h2>
          <p>Jump straight into the atmosphere that matches what you&apos;re living right now.</p>
        </div>

        <div className="moments-grid">
          {MOMENTS.map((item) => {
            const m = MOODS[item.mood];
            return (
              <button
                key={item.title}
                type="button"
                className="moment-card"
                onClick={() => navigate(`/result?mood=${item.mood}`)}
                style={{ textAlign: "left" }}
              >
                <img src={m.icon} alt={m.title} className="moment-icon" />
                <div>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: "var(--deep-purple)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {item.badge}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: "1.02rem", margin: "0.1rem 0" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* WHY FEELIFY? */}
      <section className="section-block">
        <div className="section-heading-center">
          <span className="pill-badge">Why Feelify?</span>
          <h2>Where emotional clarity meets music discovery.</h2>
        </div>

        <div className="why-grid">
          <div className="glass-card why-card">
            <div className="why-badge">01</div>
            <h3 style={{ marginBottom: "0.5rem" }}>Emotion-First Matching</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
              Instead of endless algorithmic scrolling, Feelify listens to your
              feeling, energy, and moment first.
            </p>
          </div>

          <div className="glass-card why-card">
            <div className="why-badge">02</div>
            <h3 style={{ marginBottom: "0.5rem" }}>Dreamy, Calm Interface</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
              Soft lavender glass surfaces and clean typography keep the focus
              on how music makes you feel.
            </p>
          </div>

          <div className="glass-card why-card">
            <div className="why-badge">03</div>
            <h3 style={{ marginBottom: "0.5rem" }}>Powered by Spotify API</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
              Every playlist, album cover, tracklist, and embedded player connects
              directly to real Spotify catalogs.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section-block">
        <div className="final-cta-card">
          <span className="pill-badge" style={{ marginBottom: "1rem" }}>
            My Mood, My Music.
          </span>
          <h2>Whatever you&apos;re feeling, there&apos;s a song for it.</h2>
          <Link to="/questions" className="btn btn-purple">
            <span>Find Your Mood</span>
            <ArrowRightIcon size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Welcome;
