import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PlayerContext } from "./usePlayer";

const RECENT_STORAGE_KEY = "feelify_recently_played_v1";

function loadInitialRecent() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [activePlaylist, setActivePlaylist] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off"); // "off" | "all" | "one"
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [embedOpen, setEmbedOpen] = useState(false);
  const [recentlyPlayed, setRecentlyPlayed] = useState(loadInitialRecent);

  const currentTrack =
    currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  const hasAudioPreview = Boolean(currentTrack?.previewUrl);

  const recordRecent = useCallback((track) => {
    if (!track || !track.name) return;
    setRecentlyPlayed((prev) => {
      const next = [
        track,
        ...prev.filter((item) => (item.id || item.name) !== (track.id || track.name)),
      ].slice(0, 8);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const playTrack = useCallback(
    (track, list = [], playlistMeta = null) => {
      if (!track) return;
      const normalizedList = list.length > 0 ? list : [track];
      const idx = normalizedList.findIndex(
        (t) => (t.id && t.id === track.id) || t.name === track.name
      );
      setQueue(normalizedList);
      setCurrentIndex(idx >= 0 ? idx : 0);
      if (playlistMeta) {
        setActivePlaylist(playlistMeta);
      }
      recordRecent(track);

      if (track.previewUrl) {
        setIsPlaying(true);
        setEmbedOpen(false);
      } else {
        setIsPlaying(false);
        setEmbedOpen(true);
      }
    },
    [recordRecent]
  );

  const playPlaylist = useCallback((playlist) => {
    if (!playlist) return;
    setActivePlaylist(playlist);
    if (Array.isArray(playlist.tracks) && playlist.tracks.length > 0) {
      setQueue(playlist.tracks);
      const firstPreviewIdx = playlist.tracks.findIndex((t) => Boolean(t.previewUrl));
      if (firstPreviewIdx >= 0) {
        setCurrentIndex(firstPreviewIdx);
        setIsPlaying(true);
        setEmbedOpen(false);
        recordRecent(playlist.tracks[firstPreviewIdx]);
        return;
      }
      setCurrentIndex(0);
      recordRecent(playlist.tracks[0]);
    } else {
      setQueue([]);
      setCurrentIndex(-1);
    }
    setIsPlaying(false);
    setEmbedOpen(true);
  }, [recordRecent]);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    let nextIdx = currentIndex + 1;
    if (shuffle && queue.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === currentIndex);
    } else if (nextIdx >= queue.length) {
      if (repeat === "all") {
        nextIdx = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }
    const target = queue[nextIdx];
    setCurrentIndex(nextIdx);
    recordRecent(target);
    if (target?.previewUrl) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setEmbedOpen(true);
    }
  }, [queue, currentIndex, shuffle, repeat, recordRecent]);

  const prevTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevIdx = currentIndex <= 0 ? queue.length - 1 : currentIndex - 1;
    const target = queue[prevIdx];
    setCurrentIndex(prevIdx);
    recordRecent(target);
    if (target?.previewUrl) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setEmbedOpen(true);
    }
  }, [queue, currentIndex, recordRecent]);

  const togglePlay = useCallback(() => {
    if (hasAudioPreview) {
      setIsPlaying((prev) => !prev);
    } else if (currentTrack || activePlaylist?.embedUrl) {
      setEmbedOpen((prev) => !prev);
    }
  }, [hasAudioPreview, currentTrack, activePlaylist]);

  const seekTo = useCallback((seconds) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === "off" ? "all" : prev === "all" ? "one" : "off"));
  }, []);

  // Sync HTML5 audio element with currentTrack previewUrl
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentTrack?.previewUrl) {
      audio.pause();
      audio.removeAttribute("src");
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    if (audio.src !== currentTrack.previewUrl) {
      audio.src = currentTrack.previewUrl;
      audio.load();
      setCurrentTime(0);
    }

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const handleEnded = useCallback(() => {
    if (repeat === "one" && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }
    nextTrack();
  }, [repeat, nextTrack]);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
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
        recentlyPlayed,
        setShuffle,
        cycleRepeat,
        setVolume,
        setMuted,
        setEmbedOpen,
        playTrack,
        playPlaylist,
        togglePlay,
        nextTrack,
        prevTrack,
        seekTo,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={handleEnded}
      />
    </PlayerContext.Provider>
  );
}
