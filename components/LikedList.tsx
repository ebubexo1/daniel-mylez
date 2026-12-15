"use client";

import Link from "next/link";
import { HeartIcon } from "@/components/Icons";
import { useLikes } from "@/components/LikesProvider";
import { PlayAll } from "@/components/PlayAll";
import { TrackRow } from "@/components/TrackRow";
import { toPlayerQueue } from "@/lib/player";
import type { Track } from "@/lib/types";

export function LikedList({ tracks, artist }: { tracks: Track[]; artist: string }) {
  const { liked } = useLikes();
  const likedTracks = liked
    .map((id) => tracks.find((track) => track.id === id))
    .filter((track): track is Track => Boolean(track));
  const queue = toPlayerQueue(likedTracks, artist);

  if (!likedTracks.length) {
    return (
      <div className="card-surface rounded-[1.25rem] p-8 text-center md:p-12">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-white/[0.03] text-muted">
          <HeartIcon size={22} />
        </span>
        <p className="mt-5 font-display text-2xl text-cream">No liked songs yet.</p>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-muted">
          Tap the heart on any track — here or in the player — and it will show up on this page.
          Likes are saved in this browser, so no account is needed.
        </p>
        <Link href="/music" className="btn-gold mt-6">
          Browse the catalogue
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
          {likedTracks.length} {likedTracks.length === 1 ? "song" : "songs"} saved on this device
        </p>
        <PlayAll list={queue} label="Play liked" />
      </div>

      <div className="border-t border-line pt-2">
        {likedTracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            position={index + 1}
            list={queue}
            artist={artist}
          />
        ))}
      </div>

      <p className="mt-8 text-[11px] leading-relaxed text-muted/60">
        Liked songs live in this browser only. Clearing site data clears the list.
      </p>
    </div>
  );
}
