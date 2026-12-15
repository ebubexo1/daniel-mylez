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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="eyebrow mb-3.5">{eyebrow}</p> : null}
        <h2 className="display text-[clamp(1.85rem,3.8vw,2.8rem)] text-cream">{title}</h2>
        {description ? <p className="mt-3.5 max-w-xl text-[14px] leading-[1.7] text-muted">{description}</p> : null}
      </div>
      {action && actionHref ? (
        <Link
          href={actionHref}
          className="group inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap text-[12px] uppercase tracking-[0.18em] text-muted transition hover:text-gold-soft"
        >
          {action}
          <ArrowIcon size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}
