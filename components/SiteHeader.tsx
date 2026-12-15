"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CloseIcon, HeartIcon, MenuIcon } from "@/components/Icons";
import { cn } from "@/lib/format";

const links = [
  { href: "/music", label: "Music" },
  { href: "/videos", label: "Videos" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/contact", label: "Book" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors",
        scrolled ? "border-line glass" : "border-transparent bg-transparent",
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex min-h-11 items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-gold/40 bg-gold/10 font-display text-[13px] tracking-tight text-gold-soft">
            DM
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold tracking-[0.12em] text-cream">DANIEL MYLEZ</span>
            <span className="block text-[9.5px] tracking-[0.2em] text-muted">GOSPEL ARTIST</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className={cn(
                "link-underline text-[13px] transition-colors",
                pathname.startsWith(link.href) ? "text-gold-soft" : "text-cream/75 hover:text-cream",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/liked"
            aria-label="Liked songs"
            title="Liked songs"
            className="text-cream/70 transition hover:text-gold-soft"
          >
            <HeartIcon size={17} />
          </Link>
          <Link href="/music" className="btn-gold !px-4 !py-2 !text-[12px]">
            Listen now
          </Link>
        </nav>

        <button
          onClick={() => setOpen((value) => !value)}
          className="grid h-11 w-11 place-items-center rounded-full border border-line text-cream md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-line bg-ink/95 backdrop-blur md:hidden">
          <nav className="container-x flex flex-col py-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center border-b border-line/60 py-3 text-[15px]",
                  pathname.startsWith(link.href) ? "text-gold-soft" : "text-cream/85",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/liked"
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center border-b border-line/60 py-3 text-[15px] text-cream/85"
            >
              Liked songs
            </Link>
            <Link href="/music" onClick={() => setOpen(false)} className="btn-gold my-3 w-full">
              Listen now
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
