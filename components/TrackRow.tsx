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
      className={`group grid grid-cols-[2.2rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-2.5 transition sm:grid-cols-[2.4rem_3rem_1fr_auto_auto] sm:gap-4 sm:px-3 md:grid-cols-[2.4rem_3rem_minmax(0,1fr)_14rem_8rem] ${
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

      <div className="relative hidden h-10 w-10 overflow-hidden rounded-md ring-1 ring-line sm:block">
        <Image src={track.cover} alt="" fill sizes="40px" className="object-cover" />
      </div>

      <div className="min-w-0">
        <Link
          href={`/music/${track.slug}`}
          className={`block truncate text-[13px] transition hover:text-gold-soft ${
            isCurrent ? "text-gold-soft" : "text-cream"
          }`}
        >
          {track.title}
        </Link>
        <p className="truncate text-[11px] text-muted sm:hidden">
          {track.album ?? `Single · ${formatYear(track.releaseDate)}`}
        </p>
      </div>

      <p className="hidden max-w-[18rem] truncate text-[11.5px] text-muted sm:block md:max-w-none">
        {track.album ?? "Single"}
      </p>

      <div className="flex items-center gap-1.5 sm:gap-3 md:justify-end">
        <button
          onClick={() => toggleLike(track.id)}
          aria-label={liked ? `Remove ${track.title} from liked` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`rounded-full p-1.5 transition ${
            liked
              ? "text-gold"
              : "text-muted/60 hover:text-cream sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          }`}
        >
          <HeartIcon size={14} filled={liked} />
        </button>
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
        {track.durationMs > 0 ? (
          <span className="hidden text-[11px] tabular-nums text-muted sm:inline">
            {formatDuration(track.durationMs)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
