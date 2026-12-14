import type { Metadata } from "next";
import { LikedList } from "@/components/LikedList";
import { getSite, getTracks } from "@/lib/data";

export const metadata: Metadata = {
  title: "Liked songs",
  description: "The Daniel Mylez songs you have liked, saved in this browser.",
  robots: { index: false, follow: false },
};

export default async function LikedPage() {
  const [site, tracks] = await Promise.all([getSite(), getTracks()]);

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">Your library</p>
          <h1 className="display text-[clamp(2.8rem,7vw,5rem)] text-cream">
            Liked
            <br />
            <span className="italic text-gold-soft">songs.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-muted">
            Everything you have hearted, ready to play in one queue. Saved in this browser — not
            on a server.
          </p>
        </div>
      </section>

      <section className="container-x py-12 md:py-16">
        <LikedList tracks={tracks} artist={site.name} />
      </section>
    </>
  );
}
