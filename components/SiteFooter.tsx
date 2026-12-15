import Link from "next/link";
import { AppleIcon, InstagramIcon, YouTubeIcon } from "@/components/Icons";
import type { SiteInfo } from "@/lib/types";

function SocialIcon({ label }: { label: string }) {
  const key = label.toLowerCase();
  if (key.includes("apple")) return <AppleIcon size={15} />;
  if (key.includes("instagram")) return <InstagramIcon size={15} />;
  if (key.includes("youtube")) return <YouTubeIcon size={15} />;
  return <span className="text-[10px] uppercase tracking-[0.1em]">{label.slice(0, 2)}</span>;
}

export function SiteFooter({ site }: { site: SiteInfo }) {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="display text-3xl text-cream">{site.name}</p>
          <p className="mt-3 max-w-sm text-[13.5px] leading-[1.7] text-muted">{site.tagline}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {site.socials.map((social) => (
              <a
                key={social.href + social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-gold/50 hover:text-gold-soft"
                aria-label={social.label}
                title={social.label}
              >
                <SocialIcon label={social.label} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted">Explore</p>
          <ul className="space-y-0.5 text-[13.5px] text-cream/80">
            <li><Link href="/music" className="inline-flex min-h-10 items-center hover:text-gold-soft">Music</Link></li>
            <li><Link href="/videos" className="inline-flex min-h-10 items-center hover:text-gold-soft">Videos</Link></li>
            <li><Link href="/liked" className="inline-flex min-h-10 items-center hover:text-gold-soft">Liked</Link></li>
            <li><Link href="/about" className="inline-flex min-h-10 items-center hover:text-gold-soft">About</Link></li>
            <li><Link href="/events" className="inline-flex min-h-10 items-center hover:text-gold-soft">Events</Link></li>
            <li><Link href="/contact" className="inline-flex min-h-10 items-center hover:text-gold-soft">Bookings</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted">Contact</p>
          <ul className="space-y-2 text-[13.5px] text-cream/80">
            {site.bookingEmail ? (
              <li>
                <a href={`mailto:${site.bookingEmail}`} className="hover:text-gold-soft">
                  {site.bookingEmail}
                </a>
              </li>
            ) : null}
            {site.phone ? <li>{site.phone}</li> : null}
            <li className="text-muted">{site.location}</li>
            {site.label ? <li className="text-muted">{site.label}</li> : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-line/70">
        <div className="container-x flex flex-col gap-2 py-5 text-[10.5px] text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>
            Built by{" "}
            <a href="https://github.com/ebubexo1" target="_blank" rel="noreferrer" className="text-muted hover:text-gold-soft">
              Chibueze Peter
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
