import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { CatalogueList } from "@/components/CatalogueList";
import { PlayAll } from "@/components/PlayAll";
import { getSite, getTracks } from "@/lib/data";
import { formatYear } from "@/lib/format";
import { toPlayerQueue } from "@/lib/player";

export const metadata: Metadata = {
  title: "Music",
  description: "The full Daniel Mylez catalogue — every single, newest first.",
};

export default async function MusicPage() {
  const [site, tracks] = await Promise.all([getSite(), getTracks()]);
  const queue = toPlayerQueue(tracks, site.name);

  const years = Array.from(new Set(tracks.map((track) => formatYear(track.releaseDate)).filter(Boolean))).sort(
    (a, b) => Number(b) - Number(a),
  );

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">Catalogue</p>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="display text-[clamp(2.8rem,7vw,5rem)] text-cream">
                Every song,
                <br />
                <span className="italic text-gold-soft">in one place.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[14.5px] leading-[1.7] text-muted">
                {tracks.length} releases, {years[years.length - 1] ?? "2018"}–{years[0] ?? "today"}. Play a
                track and keep browsing — the music follows you around the site.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <PlayAll list={queue} label="Play all" />
              <a
                href={site.appleMusicUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost !py-2.5 !text-[12px]"
              >
                Follow on Apple Music
                <ArrowIcon size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-10 md:py-14">
        <CatalogueList tracks={tracks} artist={site.name} />

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] border border-line bg-surface/60 p-6">
          <div>
            <p className="font-display text-xl text-cream">Need a song for a service or event?</p>
            <p className="mt-1 text-[13px] text-muted">
              Instrumentals, keys and lyrics are available on request for ministry use.
            </p>
          </div>
          <Link href="/contact" className="btn-gold">
            Contact the team
            <ArrowIcon size={14} />
          </Link>
        </div>
      </section>
    </>
  );
}
