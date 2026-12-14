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
      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface-2">
        <Link href={`/music/${track.slug}`} className="block">
          <div className="relative aspect-square">
            <Image
              src={track.cover}
              alt={`${track.title} cover art`}
              fill
              priority={priority}
              sizes={size === "lg" ? "(max-width: 768px) 100vw, 520px" : "(max-width: 768px) 50vw, 260px"}
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70" />
          </div>
        </Link>

        <button
          onClick={start}
          aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
          className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-gold text-ink shadow-lg shadow-black/40 transition hover:scale-105 hover:bg-gold-soft"
        >
          {isCurrent && playing ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        </button>

        <button
          onClick={() => toggleLike(track.id)}
          aria-label={liked ? `Remove ${track.title} from liked` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/50 backdrop-blur transition hover:bg-black/70 ${
            liked ? "text-gold" : "text-cream/85"
          }`}
        >
          <HeartIcon size={15} filled={liked} />
        </button>

        {track.featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-gold-soft backdrop-blur">
            Latest
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/music/${track.slug}`}
            className="block truncate text-[13.5px] font-medium text-cream transition hover:text-gold-soft"
          >
            {track.title}
          </Link>
          <p className="mt-0.5 truncate text-[11px] text-muted">
            {track.releaseDate ? `Single · ${formatYear(track.releaseDate)}` : "Unreleased"}
          </p>
        </div>
        <span className="mt-1 text-[10px] tabular-nums text-muted/70">
          {formatDuration(track.durationMs)}
        </span>
      </div>
    </article>
  );
}
