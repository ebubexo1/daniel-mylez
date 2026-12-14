import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { formatDate } from "@/lib/format";
import type { EventItem } from "@/lib/types";

export function EventCard({ event }: { event: EventItem }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="w-28 shrink-0">
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{formatDate(event.date)}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] text-cream">{event.title}</p>
        <p className="mt-0.5 text-[12px] text-muted">
          {event.venue}
          {event.venue && event.city ? " · " : ""}
          {event.city}
        </p>
      </div>
      {event.ticketUrl ? (
        <Link
          href={event.ticketUrl}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted transition hover:text-gold-soft"
        >
          Tickets
          <ArrowIcon size={13} className="transition-transform group-hover:translate-x-1" />
        </Link>
      ) : (
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted/50">Details soon</span>
      )}
    </div>
  );
}
