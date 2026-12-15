"use client";

import Image from "next/image";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon,
} from "@/components/Icons";
import { formatDuration } from "@/lib/format";
import { usePlayer } from "./PlayerProvider";

export function QueuePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { queue, index, playing, play, toggle, moveInQueue } = usePlayer();

  if (!open) return null;

  return (
    <>
      <button
        aria-label="Close queue"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
      />
      <aside className="fixed bottom-28 right-2 top-20 z-40 flex w-[min(21rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-line bg-ink/95 shadow-2xl shadow-black/60 backdrop-blur md:bottom-20 md:right-4">
        <header className="flex items-center justify-between border-b border-line px-4 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Queue</p>
            <p className="mt-0.5 text-[13px] text-cream">
              Up next <span className="text-muted">· {queue.length} tracks</span>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close queue"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-cream active:scale-95"
          >
            <CloseIcon size={17} />
          </button>
        </header>

        <ul className="flex-1 overflow-y-auto p-2">
          {queue.map((track, position) => {
            const isCurrent = position === index;
            return (
              <li key={`${track.id}-${position}`}>
                <div
                  className={`group flex items-center gap-2 rounded-lg px-1.5 py-1.5 transition ${
                    isCurrent ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <button
                    onClick={() => (isCurrent ? toggle() : play(track, queue))}
                    aria-label={isCurrent && playing ? `Pause ${track.title}` : `Play ${track.title}`}
                    className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md ring-1 ring-line"
                  >
                    <Image src={track.cover} alt="" fill sizes="36px" className="object-cover" />
                    <span
                      className={`absolute inset-0 grid place-items-center bg-black/55 text-cream transition ${
                        isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {isCurrent && playing ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                    </span>
                  </button>

                  <button
                    onClick={() => (isCurrent ? toggle() : play(track, queue))}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span
                      className={`block truncate text-[12px] ${
                        isCurrent ? "text-gold-soft" : "text-cream"
                      }`}
                    >
                      {track.title}
                    </span>
                    <span className="block truncate text-[10.5px] text-muted">
                      {isCurrent ? (playing ? "Playing now" : "Paused") : track.artist}
                    </span>
                  </button>

                  <span className="text-[10px] tabular-nums text-muted/60">
                    {formatDuration(track.durationMs)}
                  </span>

                  <div className="hidden flex-col md:flex md:opacity-0 md:transition md:group-hover:opacity-100">
                    <button
                      onClick={() => moveInQueue(position, position - 1)}
                      disabled={position === 0}
                      aria-label={`Move ${track.title} up`}
                      className="rounded p-1 text-muted hover:text-cream disabled:opacity-20"
                    >
                      <ChevronUpIcon size={13} />
                    </button>
                    <button
                      onClick={() => moveInQueue(position, position + 1)}
                      disabled={position === queue.length - 1}
                      aria-label={`Move ${track.title} down`}
                      className="rounded p-1 text-muted hover:text-cream disabled:opacity-20"
                    >
                      <ChevronDownIcon size={13} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <footer className="border-t border-line px-4 py-2.5 text-[10px] text-muted/60">
          <span className="md:hidden">Tap a track to jump to it.</span>
          <span className="hidden md:inline">Click a track to jump to it. Arrows reorder the queue.</span>
        </footer>
      </aside>
    </>
  );
}
