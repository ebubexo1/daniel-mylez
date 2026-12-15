import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { VideoCard } from "@/components/VideoCard";
import { getVideos } from "@/lib/data";

export const metadata: Metadata = {
  title: "Videos",
  description: "Official videos and lyric visuals from Daniel Mylez — played right here on the site.",
};

export default async function VideosPage() {
  const videos = await getVideos();

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">Watch</p>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="display text-[clamp(2.8rem,7vw,5rem)] text-cream">
                The songs,
                <br />
                <span className="italic text-gold-soft">in motion.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-muted">
                Official visuals and lyric videos. Press play — everything opens right here, no
                redirects.
              </p>
            </div>
            <Link href="/music" className="btn-ghost !py-2.5 !text-[12px]">
              Listen to the catalogue
              <ArrowIcon size={13} />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x py-12 md:py-16">
        {videos.length ? (
          <div className="grid gap-8 md:grid-cols-2">
            {videos.map((video, index) => (
              <VideoCard key={video.id} video={video} priority={index < 2} />
            ))}
          </div>
        ) : (
          <div className="card-surface rounded-[1.25rem] p-8 text-center">
            <p className="font-display text-2xl text-cream">No videos up yet.</p>
            <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-muted">
              New visuals will appear here as soon as they are published.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
