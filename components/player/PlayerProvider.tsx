"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PlayerTrack } from "@/lib/types";

export type RepeatMode = "off" | "all" | "one";

type PlayerContextValue = {
  queue: PlayerTrack[];
  index: number;
  current: PlayerTrack | null;
  playing: boolean;
  time: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  play: (track: PlayerTrack, list?: PlayerTrack[]) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  moveInQueue: (from: number, to: number) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<PlayerTrack[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");

  const queueRef = useRef<PlayerTrack[]>([]);
  const indexRef = useRef(-1);
  const shuffleRef = useRef(false);
  const repeatRef = useRef<RepeatMode>("off");

  useEffect(() => {
    queueRef.current = queue;
    indexRef.current = index;
    shuffleRef.current = shuffle;
    repeatRef.current = repeat;
  }, [queue, index, shuffle, repeat]);

  const start = useCallback((list: PlayerTrack[], position: number) => {
    const nextIndex = ((position % list.length) + list.length) % list.length;
    const track = list[nextIndex];
    if (!track) return;
    setQueue(list);
    setIndex(nextIndex);
    setTime(0);
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = track.audio;
    audio.currentTime = 0;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: "Daniel Mylez",
        artwork: track.cover ? [{ src: track.cover, sizes: "1200x1200", type: "image/jpeg" }] : [],
      });
    }
  }, []);

  const play = useCallback(
    (track: PlayerTrack, list?: PlayerTrack[]) => {
      const nextQueue = list && list.length ? list : queueRef.current.length ? queueRef.current : [track];
      const position = nextQueue.findIndex((item) => item.id === track.id);
      start(nextQueue, position === -1 ? 0 : position);
    },
    [start],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || indexRef.current === -1) return;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  }, []);

  const next = useCallback(() => {
    const list = queueRef.current;
    if (!list.length) return;
    if (shuffleRef.current && list.length > 1) {
      let target = indexRef.current;
      while (target === indexRef.current) target = Math.floor(Math.random() * list.length);
      start(list, target);
      return;
    }
    start(list, (indexRef.current + 1) % list.length);
  }, [start]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 4) {
      audio.currentTime = 0;
      return;
    }
    const list = queueRef.current;
    if (!list.length) return;
    start(list, (indexRef.current - 1 + list.length) % list.length);
  }, [start]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = seconds;
    setTime(seconds);
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    setVolumeState(clamped);
    setMuted(clamped === 0);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((wasMuted) => {
      const audio = audioRef.current;
      if (!audio) return wasMuted;
      if (wasMuted) {
        audio.volume = volume > 0 ? volume : 0.6;
        return false;
      }
      audio.volume = 0;
      return true;
    });
  }, [volume]);

  const toggleShuffle = useCallback(() => setShuffle((value) => !value), []);

  const cycleRepeat = useCallback(
    () => setRepeat((mode) => (mode === "off" ? "all" : mode === "all" ? "one" : "off")),
    [],
  );

  const moveInQueue = useCallback((from: number, to: number) => {
    const list = queueRef.current;
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
    const nextList = [...list];
    const [moved] = nextList.splice(from, 1);
    nextList.splice(to, 0, moved);

    let nextIndex = indexRef.current;
    if (indexRef.current === from) nextIndex = to;
    else if (from < indexRef.current && to >= indexRef.current) nextIndex = indexRef.current - 1;
    else if (from > indexRef.current && to <= indexRef.current) nextIndex = indexRef.current + 1;

    setQueue(nextList);
    setIndex(nextIndex);
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;
    audioRef.current = audio;

    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      const list = queueRef.current;
      if (!list.length) return;

      if (repeatRef.current === "one") {
        audio.currentTime = 0;
        audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        return;
      }

      if (shuffleRef.current && list.length > 1) {
        let target = indexRef.current;
        while (target === indexRef.current) target = Math.floor(Math.random() * list.length);
        start(list, target);
        return;
      }

      if (indexRef.current >= list.length - 1 && repeatRef.current === "off") {
        setPlaying(false);
        return;
      }

      start(list, (indexRef.current + 1) % list.length);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    if ("mediaSession" in navigator) {
      navigator.mediaSession.setActionHandler("play", () => toggle());
      navigator.mediaSession.setActionHandler("pause", () => toggle());
      navigator.mediaSession.setActionHandler("nexttrack", () => next());
      navigator.mediaSession.setActionHandler("previoustrack", () => previous());
    }

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      queue,
      index,
      current: index >= 0 ? queue[index] ?? null : null,
      playing,
      time,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      play,
      toggle,
      next,
      previous,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      moveInQueue,
    }),
    [
      queue,
      index,
      playing,
      time,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      play,
      toggle,
      next,
      previous,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      moveInQueue,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used inside PlayerProvider");
  return context;
}
