const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const ENV_PATH = path.join(__dirname, ".env");
dotenv.config({ path: ENV_PATH });

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "feelify-data")
  : path.join(__dirname, "data");
const SUBMISSIONS_FILE = path.join(DATA_DIR, "submissions.json");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const MOOD_ALIASES = {
  relax: "relaxed",
  focus: "focused",
};

/**
 * 7-mood catalog preserving Feelify's original curated playlist IDs
 * while enabling live Spotify search & rich metadata across every mood.
 */
const MOOD_CATALOG = {
  happy: {
    id: "happy",
    label: "HAPPY",
    title: "Happy",
    affirmation: "You deserve music that keeps this beautiful energy alive.",
    description: "Sunlit melodies, buoyant hooks, and warm feel-good grooves.",
    fallbackPlaylistId: "3kSi9gg8PI45fy4y0XyhJb",
    fallbackPlaylistName: "Happy Mood Mix",
    searchQueries: ["happy feel good pop", "sunshine upbeat indie", "good vibes playlist"],
  },
  sad: {
    id: "sad",
    label: "SAD",
    title: "Sad",
    affirmation: "Let the music sit gently beside you — every heavy feeling passes.",
    description: "Honest ballads, soulful harmonies, and rainy-window reflection.",
    fallbackPlaylistId: "2sOMIgioNPngXojcOuR4tn",
    fallbackPlaylistName: "Midnight Reflection Mix",
    searchQueries: ["sad acoustic ballads", "melancholy indie rain", "emotional late night"],
  },
  romantic: {
    id: "romantic",
    label: "ROMANTIC",
    title: "Romantic",
    affirmation: "Soft harmonies made for slow glances and golden-hour heartbeats.",
    description: "Dreamy R&B, tender acoustic love songs, and velvet midnight warmth.",
    fallbackPlaylistId: null,
    fallbackPlaylistName: "Velvet Romance",
    searchQueries: ["romantic love acoustic", "dreamy r&b love songs", "falling in love indie"],
  },
  relaxed: {
    id: "relaxed",
    label: "RELAXED",
    title: "Relaxed",
    affirmation: "Exhale slowly — calm acoustic space for an unhurried mind.",
    description: "Airy piano, pastel lo-fi textures, and gentle Sunday-morning calm.",
    fallbackPlaylistId: "5jYQ4O9Ii3tQcSbJMtVrk8",
    fallbackPlaylistName: "Soft Horizon Relax",
    searchQueries: ["calm chill acoustic", "sunday morning chill", "peaceful ambient relax"],
  },
  energetic: {
    id: "energetic",
    label: "ENERGETIC",
    title: "Energetic",
    affirmation: "Turn the volume up and let pure momentum carry your next move.",
    description: "High-pulse rhythms, sparkling synths, and bold kinetic anthems.",
    fallbackPlaylistId: null,
    fallbackPlaylistName: "Kinetic Drive",
    searchQueries: ["energetic upbeat pop dance", "midnight drive synth", "high energy motivation"],
  },
  angry: {
    id: "angry",
    label: "ANGRY",
    title: "Angry",
    affirmation: "Channel the intensity into sound — let the tension release.",
    description: "Cathartic rock, raw basslines, and unfiltered rhythmic release.",
    fallbackPlaylistId: null,
    fallbackPlaylistName: "Cathartic Release",
    searchQueries: ["cathartic alt rock", "intense workout rock", "empowering bold beats"],
  },
  focused: {
    id: "focused",
    label: "FOCUSED",
    title: "Focused",
    affirmation: "Steady clarity and minimal noise to keep you deep in your flow.",
    description: "Crisp instrumentals, study beats, and ambient concentration soundscapes.",
    fallbackPlaylistId: "6RtESsqB6n63ZVrvTfbXY1",
    fallbackPlaylistName: "Deep Focus Flow",
    searchQueries: ["deep focus study beats", "instrumental concentration", "lofi chill study"],
  },
};

let tokenCache = {
  accessToken: null,
  expiresAt: 0,
  credentialKey: "",
};

let discoverCache = {
  payload: null,
  expiresAt: 0,
  credentialKey: "",
};

function normalizeMood(raw) {
  const key = String(raw || "").trim().toLowerCase();
  return MOOD_ALIASES[key] || key;
}

function getSpotifyCredentials() {
  if (fs.existsSync(ENV_PATH)) {
    dotenv.config({ path: ENV_PATH, override: true });
  }
  const clientId = (process.env.SPOTIFY_CLIENT_ID || "").trim();
  const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || "").trim();
  const credentialKey = `${clientId}:${clientSecret.slice(0, 6)}:${clientSecret.length}`;
  return { clientId, clientSecret, credentialKey };
}

function stripHtml(text = "") {
  return String(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function buildEmbedUrl(playlistId) {
  if (!playlistId) return null;
  return `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator`;
}

async function getSpotifyAccessToken() {
  const { clientId, clientSecret, credentialKey } = getSpotifyCredentials();
  if (!clientId || !clientSecret) {
    throw new Error("SPOTIFY_CREDENTIALS_MISSING");
  }

  const now = Date.now();
  if (
    tokenCache.accessToken &&
    tokenCache.credentialKey === credentialKey &&
    now < tokenCache.expiresAt - 60_000
  ) {
    return { accessToken: tokenCache.accessToken, credentialKey };
  }

  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    new URLSearchParams({ grant_type: "client_credentials" }).toString(),
    {
      timeout: 8000,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " +
          Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
      },
    }
  );

  const accessToken = response.data?.access_token;
  const expiresInSec = Number(response.data?.expires_in || 3600);
  if (!accessToken) {
    throw new Error("SPOTIFY_TOKEN_EMPTY");
  }

  tokenCache = {
    accessToken,
    expiresAt: now + expiresInSec * 1000,
    credentialKey,
  };
  return { accessToken, credentialKey };
}

function formatTrack(track) {
  if (!track || !track.name) return null;
  const primaryArtist = track.artists?.[0];
  return {
    id: track.id,
    uri: track.uri || (track.id ? `spotify:track:${track.id}` : null),
    name: track.name,
    artists: (track.artists || []).map((a) => a.name).join(", "),
    artistIds: (track.artists || []).map((a) => a.id).filter(Boolean),
    primaryArtistId: primaryArtist?.id || null,
    album: track.album?.name || "",
    albumImage:
      track.album?.images?.[0]?.url ||
      track.album?.images?.[1]?.url ||
      track.album?.images?.[2]?.url ||
      null,
    durationMs: track.duration_ms || 0,
    previewUrl: track.preview_url || null,
    spotifyUrl: track.external_urls?.spotify || null,
  };
}

function formatPlaylistPayload(playlist, moodMeta, source = "spotify-api") {
  const items = Array.isArray(playlist?.tracks?.items)
    ? playlist.tracks.items
    : [];

  const tracks = items
    .map((entry) => formatTrack(entry?.track))
    .filter(Boolean)
    .slice(0, 12);

  return {
    mood: moodMeta.id,
    moodMeta,
    source,
    spotifyConnected: true,
    playlistId: playlist.id,
    uri: playlist.uri || `spotify:playlist:${playlist.id}`,
    name: playlist.name || moodMeta.fallbackPlaylistName,
    description: stripHtml(playlist.description) || moodMeta.description,
    image: playlist.images?.[0]?.url || null,
    owner: playlist.owner?.display_name || "Spotify Curator",
    followers: playlist.followers?.total ?? null,
    totalTracks: playlist.tracks?.total ?? tracks.length,
    spotifyUrl:
      playlist.external_urls?.spotify ||
      `https://open.spotify.com/playlist/${playlist.id}`,
    embedUrl: buildEmbedUrl(playlist.id),
    tracks,
    notice: null,
  };
}

async function fetchPlaylistById(playlistId, accessToken) {
  const response = await axios.get(
    `https://api.spotify.com/v1/playlists/${playlistId}`,
    {
      timeout: 8000,
      headers: { Authorization: `Bearer ${accessToken}` },
      params: {
        fields:
          "id,uri,name,description,images,owner(display_name),followers(total),external_urls(spotify),tracks(total,items(track(id,uri,name,duration_ms,preview_url,external_urls(spotify),artists(id,name),album(name,images))))",
      },
    }
  );
  return response.data;
}

async function searchSpotifyPlaylists(query, accessToken, limit = 8) {
  const response = await axios.get("https://api.spotify.com/v1/search", {
    timeout: 8000,
    headers: { Authorization: `Bearer ${accessToken}` },
    params: {
      q: query,
      type: "playlist",
      limit,
    },
  });
  const rawItems = response.data?.playlists?.items || [];
  return rawItems.filter((item) => item && item.id);
}

async function fetchArtistsByIds(ids, accessToken) {
  const cleanIds = [...new Set(ids.filter(Boolean))].slice(0, 12);
  if (cleanIds.length === 0) return [];
  const response = await axios.get("https://api.spotify.com/v1/artists", {
    timeout: 8000,
    headers: { Authorization: `Bearer ${accessToken}` },
    params: { ids: cleanIds.join(",") },
  });
  return (response.data?.artists || [])
    .filter(Boolean)
    .map((artist) => ({
      id: artist.id,
      name: artist.name,
      image:
        artist.images?.[1]?.url ||
        artist.images?.[0]?.url ||
        artist.images?.[2]?.url ||
        null,
      genres: (artist.genres || []).slice(0, 2),
      followers: artist.followers?.total ?? null,
      spotifyUrl: artist.external_urls?.spotify || null,
    }));
}

function buildFallbackResponse(moodMeta, reason) {
  const hasVerifiedPlaylist = Boolean(moodMeta.fallbackPlaylistId);
  return {
    mood: moodMeta.id,
    moodMeta,
    source: hasVerifiedPlaylist ? "embed-fallback" : "credentials-required",
    spotifyConnected: false,
    playlistId: moodMeta.fallbackPlaylistId,
    uri: hasVerifiedPlaylist
      ? `spotify:playlist:${moodMeta.fallbackPlaylistId}`
      : null,
    name: moodMeta.fallbackPlaylistName,
    description: moodMeta.description,
    image: null,
    owner: hasVerifiedPlaylist ? "Feelify Curated on Spotify" : "Spotify API",
    followers: null,
    totalTracks: null,
    spotifyUrl: hasVerifiedPlaylist
      ? `https://open.spotify.com/playlist/${moodMeta.fallbackPlaylistId}`
      : null,
    embedUrl: buildEmbedUrl(moodMeta.fallbackPlaylistId),
    tracks: [],
    notice: reason,
  };
}

function describeSpotifyError(err) {
  if (err?.message === "SPOTIFY_CREDENTIALS_MISSING") {
    return "Add valid SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in server/.env to unlock live Spotify tracks, artists, and search.";
  }
  const status = err?.response?.status;
  if (status === 400 || status === 401 || status === 403) {
    return "Spotify API credentials need updating in server/.env — live tracks & discovery activate automatically once valid credentials are saved.";
  }
  if (
    err?.code === "ENOTFOUND" ||
    err?.code === "ECONNREFUSED" ||
    err?.code === "ETIMEDOUT"
  ) {
    return "Spotify API is currently unreachable — check network connectivity.";
  }
  return "Live Spotify API is temporarily unavailable.";
}

async function resolveMoodPlaylist(moodMeta, variant = 0) {
  const { accessToken } = await getSpotifyAccessToken();

  if (variant === 0 && moodMeta.fallbackPlaylistId) {
    try {
      const playlist = await fetchPlaylistById(
        moodMeta.fallbackPlaylistId,
        accessToken
      );
      return formatPlaylistPayload(playlist, moodMeta, "spotify-api");
    } catch (primaryErr) {
      console.warn(
        `[Feelify] Primary playlist lookup for ${moodMeta.id} failed (${primaryErr.response?.status || primaryErr.message}); trying Spotify search.`
      );
    }
  }

  const query =
    moodMeta.searchQueries[variant % moodMeta.searchQueries.length];
  const candidates = await searchSpotifyPlaylists(query, accessToken, 8);

  if (candidates.length > 0) {
    const picked = candidates[variant % candidates.length];
    try {
      const detailed = await fetchPlaylistById(picked.id, accessToken);
      return formatPlaylistPayload(detailed, moodMeta, "spotify-search");
    } catch {
      return formatPlaylistPayload(picked, moodMeta, "spotify-search-summary");
    }
  }

  return buildFallbackResponse(
    moodMeta,
    "No matching playlists returned by Spotify search."
  );
}

async function handlePlaylistRequest(req, res) {
  const moodKey = normalizeMood(req.params.mood);
  const moodMeta = MOOD_CATALOG[moodKey];

  if (!moodMeta) {
    return res.status(400).json({
      error: "Unknown mood",
      supportedMoods: Object.keys(MOOD_CATALOG),
    });
  }

  const variant = Math.max(0, Number.parseInt(req.query.variant || "0", 10) || 0);

  try {
    const payload = await resolveMoodPlaylist(moodMeta, variant);
    return res.json(payload);
  } catch (err) {
    if (err?.response?.status === 400 || err?.response?.status === 401) {
      tokenCache = { accessToken: null, expiresAt: 0, credentialKey: "" };
    }
    const reason = describeSpotifyError(err);
    console.warn(`[Feelify] ${moodKey}: ${reason}`);
    return res.json(buildFallbackResponse(moodMeta, reason));
  }
}

app.get("/api/health", async (_req, res) => {
  const { clientId, clientSecret } = getSpotifyCredentials();
  const configured = Boolean(clientId && clientSecret);
  let spotifyConnected = false;
  let statusNote = configured
    ? "Credentials present in server/.env"
    : "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET";

  if (configured) {
    try {
      await getSpotifyAccessToken();
      spotifyConnected = true;
      statusNote = "Live Spotify API connected";
    } catch (err) {
      statusNote = describeSpotifyError(err);
    }
  }

  res.json({
    ok: true,
    spotifyConfigured: configured,
    spotifyConnected,
    statusNote,
    moods: Object.keys(MOOD_CATALOG),
  });
});

app.get("/api/moods", (_req, res) => {
  res.json({ moods: Object.values(MOOD_CATALOG) });
});

app.get("/api/playlist/:mood", handlePlaylistRequest);
app.get("/playlist/:mood", handlePlaylistRequest);

app.get("/api/discover", async (_req, res) => {
  try {
    const { accessToken, credentialKey } = await getSpotifyAccessToken();
    const now = Date.now();

    if (
      discoverCache.payload &&
      discoverCache.credentialKey === credentialKey &&
      now < discoverCache.expiresAt
    ) {
      return res.json(discoverCache.payload);
    }

    const moodKeys = ["happy", "romantic", "relaxed", "focused"];
    const moodResults = await Promise.all(
      moodKeys.map(async (key) => {
        try {
          return await resolveMoodPlaylist(MOOD_CATALOG[key], 0);
        } catch {
          return null;
        }
      })
    );

    const validMoodResults = moodResults.filter(
      (item) => item && item.spotifyConnected
    );

    const trendingSearch = await searchSpotifyPlaylists(
      "today top hits aesthetic pop",
      accessToken,
      6
    ).catch(() => []);

    const trendingPlaylists = trendingSearch.map((p) => ({
      id: p.id,
      uri: p.uri || `spotify:playlist:${p.id}`,
      name: p.name,
      description: stripHtml(p.description),
      image: p.images?.[0]?.url || null,
      owner: p.owner?.display_name || "Spotify",
      totalTracks: p.tracks?.total ?? null,
      spotifyUrl:
        p.external_urls?.spotify || `https://open.spotify.com/playlist/${p.id}`,
      embedUrl: buildEmbedUrl(p.id),
    }));

    const seenTrackIds = new Set();
    const recommendedTracks = [];
    const artistIds = [];

    for (const moodPayload of validMoodResults) {
      for (const track of moodPayload.tracks || []) {
        if (track.id && !seenTrackIds.has(track.id)) {
          seenTrackIds.add(track.id);
          recommendedTracks.push({
            ...track,
            mood: moodPayload.mood,
          });
          if (track.primaryArtistId) {
            artistIds.push(track.primaryArtistId);
          }
        }
        if (recommendedTracks.length >= 12) break;
      }
      if (recommendedTracks.length >= 12) break;
    }

    const popularArtists = await fetchArtistsByIds(artistIds, accessToken).catch(
      () => []
    );

    const payload = {
      spotifyConnected: true,
      statusNote: "Live Spotify discovery active",
      recommendedTracks,
      trendingPlaylists,
      popularArtists,
      moodCollections: validMoodResults.map((m) => ({
        mood: m.mood,
        title: m.name,
        image: m.image,
        playlistId: m.playlistId,
        embedUrl: m.embedUrl,
        totalTracks: m.totalTracks,
      })),
    };

    discoverCache = {
      payload,
      expiresAt: now + 180_000,
      credentialKey,
    };

    return res.json(payload);
  } catch (err) {
    if (err?.response?.status === 400 || err?.response?.status === 401) {
      tokenCache = { accessToken: null, expiresAt: 0, credentialKey: "" };
    }
    return res.json({
      spotifyConnected: false,
      statusNote: describeSpotifyError(err),
      recommendedTracks: [],
      trendingPlaylists: [],
      popularArtists: [],
      moodCollections: [],
    });
  }
});

app.get("/api/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    return res.status(400).json({ error: "Search query 'q' is required" });
  }

  try {
    const { accessToken } = await getSpotifyAccessToken();
    const response = await axios.get("https://api.spotify.com/v1/search", {
      timeout: 8000,
      headers: { Authorization: `Bearer ${accessToken}` },
      params: {
        q,
        type: "playlist,track",
        limit: 6,
      },
    });

    const playlists = (response.data?.playlists?.items || [])
      .filter((p) => p && p.id)
      .map((p) => ({
        id: p.id,
        uri: p.uri || `spotify:playlist:${p.id}`,
        name: p.name,
        description: stripHtml(p.description),
        image: p.images?.[0]?.url || null,
        owner: p.owner?.display_name || "Spotify",
        totalTracks: p.tracks?.total ?? null,
        spotifyUrl:
          p.external_urls?.spotify ||
          `https://open.spotify.com/playlist/${p.id}`,
        embedUrl: buildEmbedUrl(p.id),
      }));

    const tracks = (response.data?.tracks?.items || [])
      .map(formatTrack)
      .filter(Boolean);

    return res.json({
      query: q,
      spotifyConnected: true,
      playlists,
      tracks,
    });
  } catch (err) {
    return res.json({
      query: q,
      spotifyConnected: false,
      notice: describeSpotifyError(err),
      playlists: [],
      tracks: [],
    });
  }
});

function saveSubmission(type, payload) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  let existing = [];
  if (fs.existsSync(SUBMISSIONS_FILE)) {
    try {
      existing = JSON.parse(fs.readFileSync(SUBMISSIONS_FILE, "utf8"));
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }
  }
  const record = {
    id: `${type}_${Date.now()}`,
    type,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  existing.push(record);
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(existing, null, 2), "utf8");
  return record;
}

app.post("/api/feedback", (req, res) => {
  const message = String(req.body?.message || "").trim();
  const rating = String(req.body?.rating || "").trim();
  const mood = String(req.body?.mood || "").trim();

  if (!message) {
    return res.status(400).json({ error: "Please share a short feedback note." });
  }

  const saved = saveSubmission("feedback", { message, rating, mood });
  res.status(201).json({ ok: true, submission: saved });
});

app.post("/api/contact", (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const message = String(req.body?.message || "").trim();

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ error: "Name, email, and message are all required." });
  }

  const saved = saveSubmission("contact", { name, email, message });
  res.status(201).json({ ok: true, submission: saved });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Feelify server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
