import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { getSite } from "@/lib/data";

export const metadata: Metadata = {
  title: "Bookings",
  description: "Book Daniel Mylez for a service, concert, conference or feature.",
};

export default async function ContactPage() {
  const site = await getSite();

  return (
    <>
      <section className="glow-gold border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow mb-4">Bookings</p>
          <h1 className="display max-w-3xl text-[clamp(2.8rem,7vw,5rem)] text-cream">
            Let&apos;s make
            <br />
            <span className="italic text-gold-soft">something happen.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[14.5px] leading-[1.7] text-muted">
            Services, concerts, conferences, features and press. The more detail you send, the
            faster the reply.
          </p>
        </div>
      </section>

      <section className="container-x grid gap-12 py-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16 md:py-16">
        {site.bookingEmail ? (
          <div className="card-surface rounded-[1.25rem] p-6 md:p-8">
            <BookingForm email={site.bookingEmail} whatsapp={site.whatsapp} artist={site.name} />
          </div>
        ) : (
          <div className="card-surface rounded-[1.25rem] p-6 md:p-8">
            <p className="eyebrow mb-4">Enquiries</p>
            <p className="font-display text-2xl leading-tight text-cream">
              Booking details are being set up.
            </p>
            <p className="mt-3 text-[14px] leading-[1.7] text-muted">
              A direct contact address will appear here soon. Until then, the socials below are
              the best way to stay close — live dates and booking details will be posted there
              first.
            </p>
          </div>
        )}

        <div className="space-y-8">
          <div>
            <p className="eyebrow mb-4">Direct</p>
            <ul className="space-y-4 text-[14px]">
              {site.bookingEmail ? (
                <li className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-muted">Email</span>
                  <a href={`mailto:${site.bookingEmail}`} className="text-cream/90 hover:text-gold-soft">
                    {site.bookingEmail}
                  </a>
                </li>
              ) : null}
              {site.phone ? (
                <li className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-muted">Phone</span>
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-cream/90 hover:text-gold-soft">
                    {site.phone}
                  </a>
                </li>
              ) : null}
              <li className="flex items-center justify-between border-b border-line pb-3">
                <span className="text-muted">Based in</span>
                <span className="text-cream/90">{site.location}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-muted">Label</span>
                <span className="text-cream/90">{site.label}</span>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">Follow</p>
            <div className="flex flex-wrap gap-2">
              {site.socials.map((social) => (
                <a
                  key={social.href + social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-line px-4 py-2 text-[11.5px] text-muted transition hover:border-gold/50 hover:text-gold-soft"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-[1.25rem] border border-line p-5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">What to include</p>
            <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-cream/75">
              <li>· Date and start time</li>
              <li>· City and venue</li>
              <li>· Type of service or event</li>
              <li>· Expected audience</li>
              <li>· Budget range, if you have one</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
