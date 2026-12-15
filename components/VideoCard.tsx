"use client";

import Image from "next/image";
import { useState } from "react";
import { PlayIcon } from "@/components/Icons";
import type { VideoItem } from "@/lib/types";

export function VideoCard({ video, priority = false }: { video: VideoItem; priority?: boolean }) {
  const [active, setActive] = useState(false);

  return (
    <figure className="group">
      <div className="relative aspect-video overflow-hidden rounded-[1.25rem] border border-line bg-surface-2 shadow-[0_30px_70px_-45px_rgba(0,0,0,0.9)]">
        {active ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            onClick={() => setActive(true)}
            className="absolute inset-0 h-full w-full"
            aria-label={`Play ${video.title}`}
          >
            <Image
              src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-cover opacity-85 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream text-ink shadow-xl transition group-hover:scale-105 group-hover:bg-gold-soft">
              <PlayIcon size={18} />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 text-[13.5px] text-cream/85">{video.title}</figcaption>
    </figure>
  );
}
