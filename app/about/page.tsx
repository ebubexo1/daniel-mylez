import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { getSite, getTracks } from "@/lib/data";
import { formatYear } from "@/lib/format";

export const metadata: Metadata = {
  title: "About",
  description: "About Daniel Mylez — Nigerian gospel artist based in Lagos.",
};

export default async function AboutPage() {
  const [site, tracks] = await Promise.all([getSite(), getTracks()]);
  const years = tracks.map((track) => formatYear(track.releaseDate)).filter(Boolean).sort();
  const firstYear = years[0] ?? "2018";

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">About</p>
          <h1 className="display max-w-3xl text-[clamp(2.8rem,7vw,5rem)] text-cream">
            The voice behind
            <br />
            <span className="italic text-gold-soft">the songs.</span>
          </h1>
        </div>
      </section>

      <section className="container-x grid gap-12 py-14 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:py-20">
        <div>
          <div className="relative mx-auto max-w-sm overflow-hidden rounded-[1.25rem] border border-line">
            <Image
              src="/photos/daniel-portrait.jpg"
              alt="Daniel Mylez"
              width={554}
              height={554}
              priority
              className="h-auto w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
          </div>

          <dl className="mt-8 divide-y divide-line border-y border-line text-[13.5px]">
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Based in</dt>
              <dd className="text-cream/85">{site.location}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Recording since</dt>
              <dd className="text-cream/85">{firstYear}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Label</dt>
              <dd className="text-cream/85">{site.label}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-muted">Releases</dt>
              <dd className="text-cream/85">{tracks.length}</dd>
            </div>
          </dl>
        </div>

        <div>
          <div className="space-y-5">
            {site.bio.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-[14.5px] leading-[1.9] text-cream/80">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-10 card-surface rounded-[1.25rem] p-6">
            <p className="eyebrow mb-3">Press & media</p>
            <p className="text-[13.5px] leading-[1.7] text-muted">{site.pressNote}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-gold !py-2.5 !text-[12px]">
                Press enquiry
                <ArrowIcon size={13} />
              </Link>
              <a
                href={site.appleMusicUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost !py-2.5 !text-[12px]"
              >
                Apple Music artist page
              </a>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.25rem] border border-line p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Ministry</p>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-cream/80">
                Worship nights, church services, conferences and youth events.
              </p>
            </div>
            <div className="rounded-[1.25rem] border border-line p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Collaboration</p>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-cream/80">
                Features, songwriting, production and choir arrangements.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
