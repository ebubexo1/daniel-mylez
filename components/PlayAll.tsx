"use client";

import { PauseIcon, PlayIcon } from "@/components/Icons";
import { usePlayer } from "@/components/player/PlayerProvider";
import type { PlayerTrack } from "@/lib/types";

export function PlayAll({ list, label = "Play all" }: { list: PlayerTrack[]; label?: string }) {
  const { play, current, playing, toggle } = usePlayer();
  if (!list.length) return null;
  const isCurrent = current?.id === list[0].id;

  return (
    <button
      onClick={() => {
        if (isCurrent) {
          toggle();
          return;
        }
        play(list[0], list);
      }}
      className="btn-gold !py-2.5 !text-[12px]"
    >
      {isCurrent && playing ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
      {isCurrent && playing ? "Pause" : label}
    </button>
  );
}
