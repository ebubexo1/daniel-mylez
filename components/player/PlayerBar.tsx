"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  AppleIcon,
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  QueueIcon,
  RepeatIcon,
  ShuffleIcon,
  VolumeIcon,
} from "@/components/Icons";
import { useLikes } from "@/components/LikesProvider";
import { formatDuration } from "@/lib/format";
import { QueuePanel } from "./QueuePanel";
import { usePlayer } from "./PlayerProvider";

export function PlayerBar() {
  const {
    current,
    playing,
    time,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    toggle,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
  } = usePlayer();
  const { isLiked, toggle: toggleLike } = useLikes();
  const [queueOpen, setQueueOpen] = useState(false);

  if (!current) return null;

  const total = duration || current.durationMs / 1000;
  const progress = total > 0 ? Math.min(100, (time / total) * 100) : 0;
  const liked = isLiked(current.id);
  const repeatLabel = repeat === "off" ? "Repeat off" : repeat === "all" ? "Repeat queue" : "Repeat one";

  return (
    <>
      <QueuePanel open={queueOpen} onClose={() => setQueueOpen(false)} />

      <div className="fixed inset-x-0 bottom-0 z-50 isolate overflow-hidden border-t border-line glass pb-[env(safe-area-inset-bottom)]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={current.cover}
            alt=""
            fill
            sizes="100vw"
            className="scale-110 object-cover opacity-25 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/55 to-ink/85" />
        </div>

        <div className="h-[3px] w-full bg-line/60 md:h-0.5">
          <div
            className="h-full bg-gradient-to-r from-gold to-gold-soft shadow-[0_0_12px_rgba(217,178,95,0.55)] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="container-x flex items-center gap-1 py-2 md:gap-4 md:py-3">
          <Link
            href={`/music/${current.slug}`}
            className="group flex min-w-0 flex-1 items-center gap-2.5 md:w-60 md:flex-none"
          >
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-line">
              <Image src={current.cover} alt="" fill sizes="44px" className="object-cover" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-cream group-hover:text-gold-soft">
                {current.title}
              </span>
              <span className="block truncate text-[11px] text-muted">{current.artist}</span>
            </span>
          </Link>

          <div className="flex flex-col items-center gap-1 md:flex-1">
            <div className="flex items-center gap-0.5 md:gap-1">
              <button
                onClick={toggleShuffle}
                aria-label={shuffle ? "Shuffle on" : "Shuffle off"}
                aria-pressed={shuffle}
                className={`hidden rounded-full p-2 transition md:block ${
                  shuffle ? "text-gold" : "text-cream/70 hover:text-cream"
                }`}
              >
                <ShuffleIcon size={16} active={shuffle} />
              </button>
              <button
                onClick={previous}
                className="hidden rounded-full p-2 text-cream/80 transition hover:bg-white/5 hover:text-cream md:block"
                aria-label="Previous track"
              >
                <PrevIcon size={17} />
              </button>
              <button
                onClick={toggle}
                className="grid h-11 w-11 place-items-center rounded-full bg-cream text-ink transition hover:scale-[1.04] hover:bg-gold-soft active:scale-95 md:h-9 md:w-9"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
              </button>
              <button
                onClick={next}
                className="grid h-11 w-11 place-items-center rounded-full text-cream/80 transition hover:bg-white/5 hover:text-cream active:scale-95 md:h-auto md:w-auto md:p-2"
                aria-label="Next track"
              >
                <NextIcon size={18} />
              </button>
              <button
                onClick={cycleRepeat}
                aria-label={repeatLabel}
                title={repeatLabel}
                className={`hidden rounded-full p-2 transition md:block ${
                  repeat === "off" ? "text-cream/70 hover:text-cream" : "text-gold"
                }`}
              >
                <RepeatIcon size={16} one={repeat === "one"} />
              </button>
            </div>
            <div className="hidden items-center gap-2 text-[10px] tabular-nums text-muted md:flex">
              <span>{formatDuration(time * 1000)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(total, 1)}
                step={0.5}
                value={Math.min(time, total || 1)}
                onChange={(event) => seek(Number(event.target.value))}
                className="range-gold w-56"
                aria-label="Seek"
              />
              <span>{formatDuration(total * 1000)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1 md:flex-1 md:gap-2">
            <button
              onClick={() => toggleLike(current.id)}
              aria-label={liked ? `Remove ${current.title} from liked` : `Like ${current.title}`}
              aria-pressed={liked}
              className={`hidden rounded-full p-2 transition md:block ${
                liked ? "text-gold" : "text-cream/70 hover:text-cream"
              }`}
            >
              <HeartIcon size={16} filled={liked} />
            </button>
            <button
              onClick={() => setQueueOpen((value) => !value)}
              aria-label="Queue"
              aria-expanded={queueOpen}
              className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-95 md:h-auto md:w-auto md:p-2 ${
                queueOpen ? "text-gold" : "text-cream/70 hover:text-cream"
              }`}
            >
              <QueueIcon size={18} />
            </button>

            <div className="hidden items-center gap-2 md:flex">
              {current.appleUrl ? (
                <a
                  href={current.appleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted transition hover:border-gold/50 hover:text-gold-soft"
                >
                  <AppleIcon size={12} />
                  Apple Music
                </a>
              ) : null}
              <button
                onClick={toggleMute}
                className="rounded-full p-1.5 text-cream/70 transition hover:text-cream"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                <VolumeIcon size={16} muted={muted} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                className="range-gold w-20"
                aria-label="Volume"
              />
            </div>
          </div>
        </div>

        <div className="container-x flex items-center gap-2 pb-2 md:hidden">
          <span className="text-[10px] tabular-nums text-muted">{formatDuration(time * 1000)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(total, 1)}
            step={0.5}
            value={Math.min(time, total || 1)}
            onChange={(event) => seek(Number(event.target.value))}
            className="range-gold min-w-0 flex-1"
            aria-label="Seek"
          />
          <span className="text-[10px] tabular-nums text-muted">{formatDuration(total * 1000)}</span>
          <button
            onClick={() => toggleLike(current.id)}
            aria-label={liked ? `Remove ${current.title} from liked` : `Like ${current.title}`}
            aria-pressed={liked}
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition active:scale-90 ${
              liked ? "text-gold" : "text-cream/70 hover:text-cream"
            }`}
          >
            <HeartIcon size={17} filled={liked} />
          </button>
        </div>
      </div>
    </>
  );
}
