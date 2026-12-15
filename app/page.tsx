import Image from "next/image";
import Link from "next/link";
import {
  ArrowIcon,
  AppleIcon,
  InstagramIcon,
  YouTubeIcon,
} from "@/components/Icons";
import { PlayFeatured } from "@/components/PlayFeatured";
import { ReleaseCard } from "@/components/ReleaseCard";
import { SectionHeading } from "@/components/SectionHeading";
import { EventCard } from "@/components/EventCard";
import { VideoCard } from "@/components/VideoCard";
import { formatDate, formatYear, isPreviewAudio } from "@/lib/format";
import { getEvents, getSite, getTracks, getVideos } from "@/lib/data";
import { toPlayerQueue } from "@/lib/player";

export default async function HomePage() {
  const [site, tracks, videos, events] = await Promise.all([
    getSite(),
    getTracks(),
    getVideos(),
    getEvents(),
  ]);

  const latest = tracks.find((track) => track.featured) ?? tracks[0];
  const queue = toPlayerQueue(tracks, site.name);
  const latestQueue = latest ? toPlayerQueue([latest, ...tracks.filter((t) => t.id !== latest.id)], site.name) : [];
  const featuredPlayer = latestQueue[0];
  const latestReleases = tracks.slice(0, 8);
  const upcoming = events.filter((event) => !event.date || event.date >= new Date().toISOString().slice(0, 10));

  return (
    <>
      {/* HERO */}
      <section className="glow-gold grain relative overflow-hidden">
        <div className="container-x grid items-center gap-10 pb-12 pt-8 md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.05fr_0.95fr] md:gap-8 md:pb-24 md:pt-16">
          <div className="animate-rise">
            {latest ? (
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" />
                New single — {latest.title}
              </p>
            ) : null}

            <h1 className="display text-[clamp(3.2rem,9vw,6.8rem)] text-cream">
              Daniel
              <br />
              <span className="italic text-gold-soft">Mylez</span>
            </h1>

            <p className="mt-6 max-w-md text-[15px] leading-[1.75] text-muted">
              Gospel music from Lagos — songs written for the congregation first, then for
              everywhere else. Listen to the catalogue, watch the videos, or enquire about a
              live appearance.
            </p>

            <div className="mt-8 grid gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              {featuredPlayer ? <PlayFeatured track={featuredPlayer} list={latestQueue} /> : null}
              <Link href="/music" className="btn-ghost">
                Explore the catalogue
                <ArrowIcon size={14} />
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 md:mt-12">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted">Releases</dt>
                <dd className="mt-1 font-display text-2xl text-cream tabular-nums">{tracks.length}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted">Since</dt>
                <dd className="mt-1 font-display text-2xl text-cream tabular-nums">
                  {formatYear(tracks[tracks.length - 1]?.releaseDate ?? "") || "2018"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-muted">Based in</dt>
                <dd className="mt-1 font-display text-2xl text-cream">Lagos</dd>
              </div>
            </dl>
          </div>

          {latest ? (
            <div className="relative mx-auto w-full max-w-[30rem] animate-rise [animation-delay:120ms]">
              <div className="absolute inset-0 -z-10 translate-x-6 translate-y-6 rounded-full bg-gold/20 blur-3xl" />
              <div className="animate-spin-slow absolute left-1/2 top-1/2 -z-10 aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[repeating-radial-gradient(circle_at_center,#1a1622_0_2px,#0b0910_2px_5px)] opacity-90" />
              <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.95)]">
                <Image
                  src={latest.cover}
                  alt={`${latest.title} cover art`}
                  width={1200}
                  height={1200}
                  priority
                  className="h-auto w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-soft">Latest release</p>
                  <p className="mt-1 font-display text-xl leading-tight text-cream">{latest.title}</p>
                  <p className="text-[11px] text-muted">{formatDate(latest.releaseDate)}</p>
                </div>
                <span className="rounded-full border border-line bg-white/[0.04] px-2.5 py-1 text-[9px] uppercase tracking-[0.15em] text-cream/70">
                  {isPreviewAudio(latest.audio) ? "30s preview" : "Full song"}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* marquee */}
        <div className="marquee-mask border-y border-line/70 py-3">
          <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
            {[...tracks, ...tracks].slice(0, 30).map((track, index) => (
              <span key={`${track.id}-${index}`} className="text-[11px] uppercase tracking-[0.22em] text-muted/70">
                {track.title} <span className="mx-2 text-gold/70">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST RELEASES */}
      <section className="container-x py-16 md:py-20">
        <SectionHeading
          eyebrow="Discography"
          title="Latest releases"
          action="All music"
          actionHref="/music"
          description="Every single, newest first. Press play on any cover — the player keeps going while you browse."
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4">
          {latestReleases.map((track, index) => (
            <ReleaseCard
              key={track.id}
              track={track}
              list={queue}
              artist={site.name}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="border-y border-line bg-surface/50">
        <div className="container-x grid gap-10 py-16 md:grid-cols-[0.9fr_1.1fr] md:gap-16 md:py-24">
          <div>
            <p className="eyebrow mb-4">The artist</p>
            <div className="mb-6 w-full max-w-[14rem] overflow-hidden rounded-xl border border-line">
              <Image
                src="/photos/daniel-press-car.jpg"
                alt="Daniel Mylez"
                width={271}
                height={320}
                className="h-auto w-full object-cover"
              />
            </div>
            <blockquote className="display text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.12] text-cream">
              “Songs written for the congregation first — then for everywhere else.”
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <Link href="/about" className="btn-ghost !py-2.5 !text-[12px]">
                Read the story
                <ArrowIcon size={13} />
              </Link>
              <a
                href={site.appleMusicUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted hover:text-gold-soft"
              >
                <AppleIcon size={13} /> Apple Music
              </a>
            </div>
          </div>
          <div className="space-y-4">
            {site.bio.slice(0, 2).map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-[14.5px] leading-[1.85] text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEOS */}
      {videos.length ? (
        <section className="container-x py-16 md:py-20">
          <SectionHeading
            eyebrow="Watch"
            title="Videos"
            action="All videos"
            actionHref="/videos"
            description="Official visuals and lyric videos — play them right here."
          />
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((video, index) => (
              <VideoCard key={video.id} video={video} priority={index < 2} />
            ))}
          </div>
        </section>
      ) : null}

      {/* EVENTS + BOOKING */}
      <section className="container-x py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <SectionHeading
              eyebrow="Live"
              title={upcoming.length ? "Upcoming" : "Live & bookings"}
              action={upcoming.length ? "All events" : undefined}
              actionHref={upcoming.length ? "/events" : undefined}
              description={
                upcoming.length
                  ? "Where Daniel is ministering next."
                  : "No public dates are listed right now — enquiries for services, concerts and conferences are open."
              }
            />
            {upcoming.length ? (
              <div className="border-t border-line">
                {upcoming.slice(0, 4).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="card-surface rounded-[1.25rem] p-6">
                <p className="text-[13.5px] leading-relaxed text-muted">
                  Planning a service, concert or conference? Send the date, city and what you
                  have in mind — you&apos;ll get a reply with availability and rider.
                </p>
                <Link href="/contact" className="btn-gold mt-5">
                  Make an enquiry
                  <ArrowIcon size={14} />
                </Link>
              </div>
            )}
          </div>

          <div className="card-surface relative overflow-hidden rounded-[1.25rem] p-6 md:p-7">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/10 blur-2xl" />
            <p className="eyebrow mb-4">Booking</p>
            <p className="font-display text-2xl leading-tight text-cream">Bring the songs to your room.</p>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              For ministry invitations, features and press, reach the team directly. Include the
              date, location and audience so the reply is useful.
            </p>
            <div className="mt-6 space-y-3">
              {site.bookingEmail ? (
                <a
                  href={`mailto:${site.bookingEmail}`}
                  className="flex items-center justify-between border-b border-line pb-3 text-[13px] text-cream/85 hover:text-gold-soft"
                >
                  <span>Email</span>
                  <span className="text-muted">{site.bookingEmail}</span>
                </a>
              ) : null}
              <div className="flex items-center justify-between border-b border-line pb-3 text-[13px] text-cream/85">
                <span>Based in</span>
                <span className="text-muted">{site.location}</span>
              </div>
              <div className="flex items-center justify-between text-[13px] text-cream/85">
                <span>Label</span>
                <span className="text-muted">{site.label}</span>
              </div>
            </div>
            {site.socials.length ? (
              <div className="mt-6 flex gap-2">
                {site.socials.map((social) => (
                  <a
                    key={social.href + social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted hover:border-gold/50 hover:text-gold-soft"
                    aria-label={social.label}
                  >
                    {social.label.toLowerCase().includes("instagram") ? (
                      <InstagramIcon size={15} />
                    ) : social.label.toLowerCase().includes("youtube") ? (
                      <YouTubeIcon size={16} />
                    ) : (
                      <AppleIcon size={14} />
                    )}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
