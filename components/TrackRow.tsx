"use client";

import Image from "next/image";
import Link from "next/link";
import { HeartIcon, PauseIcon, PlayIcon } from "@/components/Icons";
import { useLikes } from "@/components/LikesProvider";
import { usePlayer } from "@/components/player/PlayerProvider";
import { formatDuration, formatYear } from "@/lib/format";
import type { PlayerTrack, Track } from "@/lib/types";

export function TrackRow({
  track,
  position,
  list,
  artist,
}: {
  track: Track;
  position: number;
  list: PlayerTrack[];
  artist: string;
}) {
  const { play, current, playing, toggle } = usePlayer();
  const { isLiked, toggle: toggleLike } = useLikes();
  const isCurrent = current?.id === track.id;
  const liked = isLiked(track.id);

  const start = () => {
    if (isCurrent) {
      toggle();
      return;
    }
    play(
      {
        id: track.id,
        slug: track.slug,
        title: track.title,
        artist,
        cover: track.cover,
        audio: track.audio,
        durationMs: track.durationMs,
        appleUrl: track.appleUrl,
      },
      list,
    );
  };

  return (
    <div
      className={`group grid grid-cols-[1.4rem_2.75rem_minmax(0,1fr)_2.5rem] items-center gap-2.5 rounded-xl px-1.5 py-2 transition active:bg-white/[0.05] sm:grid-cols-[2.4rem_3rem_minmax(0,1fr)_auto_auto] sm:gap-4 sm:px-3 md:grid-cols-[2.4rem_3rem_minmax(0,1fr)_14rem_8rem] ${
        isCurrent ? "bg-white/[0.045]" : "hover:bg-white/[0.03]"
      }`}
    >
      <button
        onClick={start}
        aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
        className="relative grid h-8 w-8 place-items-center rounded-full text-muted transition group-hover:text-cream"
      >
        <span className={`text-[11px] tabular-nums ${isCurrent ? "text-gold" : "group-hover:opacity-0"}`}>
          {String(position).padStart(2, "0")}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
          {isCurrent && playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
        </span>
      </button>

      <button
        onClick={start}
        aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
        className="relative h-11 w-11 overflow-hidden rounded-lg ring-1 ring-line sm:h-10 sm:w-10"
      >
        <Image src={track.cover} alt="" fill sizes="44px" className="object-cover" />
        <span
          className={`absolute inset-0 grid place-items-center bg-black/50 text-cream transition ${
            isCurrent ? "opacity-100" : "opacity-0"
          }`}
        >
          {isCurrent && playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
        </span>
      </button>

      <div className="min-w-0">
        <Link href={`/music/${track.slug}`} className="block min-h-11 py-1">
          <span
            className={`block truncate text-[13.5px] transition ${
              isCurrent ? "text-gold-soft" : "text-cream"
            }`}
          >
            {track.title}
          </span>
          <span className="block truncate text-[11px] text-muted">
            {track.releaseDate ? `Single · ${formatYear(track.releaseDate)}` : "Single"}
          </span>
        </Link>
      </div>

      <p className="hidden max-w-[18rem] truncate text-[11.5px] text-muted sm:block md:max-w-none">
        {track.album ?? "Single"}
      </p>

      <div className="flex items-center justify-end gap-1 sm:gap-3">
        <button
          onClick={() => toggleLike(track.id)}
          aria-label={liked ? `Remove ${track.title} from liked` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`rounded-full p-2.5 transition active:scale-90 sm:p-1.5 ${
            liked
              ? "text-gold"
              : "text-muted/60 hover:text-cream sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          }`}
        >
          <HeartIcon size={16} filled={liked} />
        </button>
        {track.durationMs > 0 ? (
          <span className="hidden text-[11px] tabular-nums text-muted sm:inline">
            {formatDuration(track.durationMs)}
          </span>
        ) : null}
        {track.appleUrl ? (
          <a
            href={track.appleUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden text-[10px] uppercase tracking-[0.16em] text-muted/70 transition hover:text-gold-soft md:block"
          >
            Apple
          </a>
        ) : null}
      </div>
    </div>
  );
}
