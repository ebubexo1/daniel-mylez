import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppleIcon, ArrowIcon } from "@/components/Icons";
import { PlayAll } from "@/components/PlayAll";
import { ReleaseCard } from "@/components/ReleaseCard";
import { VideoCard } from "@/components/VideoCard";
import { getSite, getTrack, getTracks, getVideos } from "@/lib/data";
import { formatDate, isPreviewAudio } from "@/lib/format";
import { toPlayerQueue } from "@/lib/player";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const track = await getTrack(slug);
  if (!track) return { title: "Track not found" };
  return {
    title: track.title,
    description: `Listen to “${track.title}” by Daniel Mylez.`,
    openGraph: {
      title: `${track.title} — Daniel Mylez`,
      images: [track.cover],
    },
  };
}

export default async function TrackPage({ params }: Props) {
  const { slug } = await params;
  const [site, tracks, track, videos] = await Promise.all([
    getSite(),
    getTracks(),
    getTrack(slug),
    getVideos(),
  ]);
  if (!track) notFound();

  const queue = toPlayerQueue(tracks, site.name);
  const related = tracks.filter((item) => item.id !== track.id).slice(0, 4);

  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const trackName = normalize(track.title);
  const video = videos.find((item) => {
    const title = normalize(item.title);
    return title.startsWith(trackName) || title.includes(` ${trackName} `);
  });

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src={track.cover}
            alt=""
            fill
            sizes="100vw"
            className="scale-125 object-cover opacity-30 blur-3xl"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/85 to-ink" />
          <div className="glow-gold absolute inset-0 opacity-80" />
        </div>

        <div className="container-x grid gap-8 py-8 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-14 md:py-16">
          <div className="relative mx-auto w-full max-w-[17.5rem] sm:max-w-sm">
            <div className="absolute inset-0 -z-10 translate-y-6 rounded-[2rem] bg-gold/20 blur-3xl" />
            <div className="overflow-hidden rounded-[1.6rem] border border-white/10 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)]">
              <Image
                src={track.cover}
                alt={`${track.title} cover art`}
                width={1200}
                height={1200}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <p className="eyebrow mb-3">
              {track.releaseDate ? `Single · ${formatDate(track.releaseDate)}` : "Single"}
            </p>
            <h1 className="display text-[clamp(2.2rem,7.4vw,4.8rem)] break-words text-cream">{track.title}</h1>
            <p className="mt-3 text-[13.5px] text-muted">
              {site.name}
              {track.genre ? ` · ${track.genre}` : ""}
              {track.album ? ` · ${track.album}` : ""}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <PlayAll list={queue} label="Play" />
              {track.appleUrl ? (
                <a href={track.appleUrl} target="_blank" rel="noreferrer" className="btn-ghost !py-2.5 !text-[12px]">
                  <AppleIcon size={13} />
                  Listen on Apple Music
                </a>
              ) : null}
            </div>

            <p className="mt-6 max-w-lg text-[12px] leading-relaxed text-muted/70">
              {isPreviewAudio(track.audio)
                ? "The player on this page is a 30-second preview. Full masters, instrumentals and keys are available to ministry teams on request."
                : "Full song streaming on this page. Instrumentals, keys and lyrics are available to ministry teams on request."}
            </p>
          </div>
        </div>
      </section>

      {video ? (
        <section className="container-x border-b border-line py-10 md:py-14">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow mb-3">Watch the video</p>
            <VideoCard video={video} />
          </div>
        </section>
      ) : null}

      <section className="container-x grid gap-12 py-14 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
        <div>
          <p className="eyebrow mb-4">Lyrics</p>
          {track.lyrics ? (
            <div className="whitespace-pre-line text-[14px] leading-[2] text-cream/85">{track.lyrics}</div>
          ) : (
            <div className="rounded-[1.25rem] border border-line bg-surface/60 p-6">
              <p className="text-[14px] leading-[1.75] text-muted">
                Lyrics for “{track.title}” are being prepared. For lyrics, chord charts or
                permission to use the song in a service, send a message and the team will share
                them.
              </p>
              <Link href="/contact" className="mt-4 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-gold-soft">
                Request lyrics <ArrowIcon size={13} />
              </Link>
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow mb-4">Release details</p>
          <dl className="divide-y divide-line border-y border-line text-[13.5px]">
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Released</dt>
              <dd className="text-cream/85">{formatDate(track.releaseDate) || "To be announced"}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Format</dt>
              <dd className="text-cream/85">Single</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Genre</dt>
              <dd className="text-cream/85">{track.genre ?? "Gospel"}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Label</dt>
              <dd className="text-cream/85">{site.label}</dd>
            </div>
          </dl>
        </div>
      </section>

      {related.length ? (
        <section className="container-x border-t border-line py-14">
          <div className="mb-7 flex items-end justify-between gap-4">
            <h2 className="display text-3xl text-cream">More from the catalogue</h2>
            <Link href="/music" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted hover:text-gold-soft">
              All music <ArrowIcon size={13} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {related.map((item) => (
              <ReleaseCard key={item.id} track={item} list={queue} artist={site.name} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
