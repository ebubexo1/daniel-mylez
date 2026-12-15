"use client";

import { useMemo, useState } from "react";
import { SearchIcon } from "@/components/Icons";
import { TrackRow } from "@/components/TrackRow";
import { formatYear } from "@/lib/format";
import { toPlayerQueue } from "@/lib/player";
import type { Track } from "@/lib/types";

export function CatalogueList({ tracks, artist }: { tracks: Track[]; artist: string }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return tracks;
    return tracks.filter((track) => {
      const haystack = [
        track.title,
        track.album ?? "",
        track.genre ?? "",
        formatYear(track.releaseDate),
        track.releaseDate ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => haystack.includes(word));
    });
  }, [tracks, query]);

  const queue = toPlayerQueue(filtered, artist);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full max-w-sm">
          <span className="sr-only">Search the catalogue</span>
          <SearchIcon
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search songs, albums, years…"
            className="search-field"
            type="search"
          />
        </label>
        <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted/70">
          {query.trim() ? `${filtered.length} of ${tracks.length} releases` : `${tracks.length} releases`}
        </p>
      </div>

      <div className="mb-3 hidden grid-cols-[2.4rem_3rem_1fr_auto_auto] gap-4 px-3 text-[9px] uppercase tracking-[0.2em] text-muted/60 sm:grid md:grid-cols-[2.4rem_3rem_minmax(0,1fr)_14rem_8rem]">
        <span>#</span>
        <span />
        <span>Title</span>
        <span>Album</span>
        <span className="text-right">Time</span>
      </div>

      <div className="border-t border-line pt-2">
        {filtered.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            position={index + 1}
            list={queue}
            artist={artist}
          />
        ))}

        {!filtered.length ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl text-cream">Nothing matches “{query.trim()}”.</p>
            <p className="mt-2 text-[12.5px] text-muted">
              Try a title, an album name, a genre, or a year.
            </p>
            <button
              onClick={() => setQuery("")}
              className="mt-4 rounded-full border border-line px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-muted transition hover:border-gold/40 hover:text-gold-soft"
            >
              Clear search
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
