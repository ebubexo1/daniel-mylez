import type { PlayerTrack, Track } from "./types";

export function toPlayerTrack(track: Track, artist: string): PlayerTrack {
  return {
    id: track.id,
    slug: track.slug,
    title: track.title,
    artist,
    cover: track.cover,
    audio: track.audio,
    durationMs: track.durationMs,
    appleUrl: track.appleUrl,
  };
}

export function toPlayerQueue(tracks: Track[], artist: string): PlayerTrack[] {
  return tracks.map((track) => toPlayerTrack(track, artist));
}
