"use client";

import Image from "next/image";
import Link from "next/link";
import { HeartIcon, PauseIcon, PlayIcon } from "@/components/Icons";
import { useLikes } from "@/components/LikesProvider";
import { formatDuration, formatYear } from "@/lib/format";
import type { PlayerTrack, Track } from "@/lib/types";
import { usePlayer } from "@/components/player/PlayerProvider";

export function ReleaseCard({
  track,
  list,
  artist,
  priority = false,
  size = "md",
}: {
  track: Track;
  list: PlayerTrack[];
  artist: string;
  priority?: boolean;
  size?: "md" | "lg";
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
    <article className="group">
      <div className="card-lift relative overflow-hidden rounded-[1.25rem] border border-line bg-surface-2">
        <Link href={`/music/${track.slug}`} className="block">
          <div className="relative aspect-square">
            <Image
              src={track.cover}
              alt={`${track.title} cover art`}
              fill
              priority={priority}
              sizes={size === "lg" ? "(max-width: 768px) 100vw, 520px" : "(max-width: 768px) 50vw, 260px"}
              className="zoom-hover object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
          </div>
        </Link>

        <button
          onClick={start}
          aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
          className={`absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full bg-gold text-ink shadow-[0_14px_30px_-12px_rgba(0,0,0,0.85)] transition hover:scale-105 hover:bg-gold-soft active:scale-95 md:h-11 md:w-11 ${
            isCurrent ? "" : "reveal-hover"
          }`}
        >
          {isCurrent && playing ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
        </button>

        <button
          onClick={() => toggleLike(track.id)}
          aria-label={liked ? `Remove ${track.title} from liked` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/45 backdrop-blur-md transition hover:bg-black/70 active:scale-95 md:h-8 md:w-8 ${
            liked ? "text-gold" : "text-cream/85"
          }`}
        >
          <HeartIcon size={16} filled={liked} />
        </button>

        {track.featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-gold-soft backdrop-blur-md">
            Latest
          </span>
        ) : null}
      </div>

      <div className="mt-3.5 min-w-0">
        <Link
          href={`/music/${track.slug}`}
          className="block truncate text-[13.5px] font-medium tracking-[-0.01em] text-cream transition hover:text-gold-soft sm:text-[14px]"
        >
          {track.title}
        </Link>
        <p className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted sm:text-[11.5px]">
          <span className="truncate">
            {track.releaseDate ? `Single · ${formatYear(track.releaseDate)}` : "Single"}
          </span>
          {track.durationMs > 0 ? (
            <span className="shrink-0 tabular-nums text-muted/70">
              {formatDuration(track.durationMs)}
            </span>
          ) : null}
        </p>
      </div>
    </article>
  );
}
