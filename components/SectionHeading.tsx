import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";

export function SectionHeading({
  eyebrow,
  title,
  action,
  actionHref,
  description,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  actionHref?: string;
  description?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="display text-[clamp(1.9rem,4vw,3rem)] text-cream">{title}</h2>
        {description ? <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action && actionHref ? (
        <Link
          href={actionHref}
          className="group inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.18em] text-muted transition hover:text-gold-soft"
        >
          {action}
          <ArrowIcon size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}
