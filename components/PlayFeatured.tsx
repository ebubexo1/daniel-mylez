"use client";

import { PauseIcon, PlayIcon } from "@/components/Icons";
import { usePlayer } from "@/components/player/PlayerProvider";
import type { PlayerTrack } from "@/lib/types";

export function PlayFeatured({ track, list }: { track: PlayerTrack; list: PlayerTrack[] }) {
  const { play, current, playing, toggle } = usePlayer();
  const isCurrent = current?.id === track.id;

  const onClick = () => {
    if (isCurrent) {
      toggle();
      return;
    }
    play(track, list);
  };

  return (
    <button onClick={onClick} className="btn-gold group !px-5 !py-3">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-ink/15">
        {isCurrent && playing ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
      </span>
      {isCurrent && playing ? "Pause" : "Play the latest"}
    </button>
  );
}
