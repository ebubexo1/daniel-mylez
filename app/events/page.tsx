import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { EventCard } from "@/components/EventCard";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming live appearances and ministry dates for Daniel Mylez.",
};

export default async function EventsPage() {
  const events = await getEvents();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((event) => event.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events
    .filter((event) => event.date < today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">Live</p>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[clamp(2.8rem,7vw,5rem)] text-cream">
              Where to
              <br />
              <span className="italic text-gold-soft">hear it live.</span>
            </h1>
            <Link href="/contact" className="btn-gold">
              Invite Daniel
              <ArrowIcon size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x py-12 md:py-16">
        {upcoming.length ? (
          <div className="border-t border-line">
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="card-surface rounded-[1.25rem] p-8 text-center md:p-12">
            <p className="font-display text-2xl text-cream">No public dates right now.</p>
            <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-muted">
              The calendar is open for services, concerts and conferences. Send the date, city and
              audience and the team will reply with availability.
            </p>
            <Link href="/contact" className="btn-gold mt-6">
              Make a booking enquiry
              <ArrowIcon size={14} />
            </Link>
          </div>
        )}

        {past.length ? (
          <div className="mt-16">
            <h2 className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted">Recently</h2>
            <div className="border-t border-line">
              {past.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
