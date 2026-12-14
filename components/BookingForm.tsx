"use client";

import { useState } from "react";
import { ArrowIcon } from "@/components/Icons";

const kinds = ["Booking / live appearance", "Feature or collaboration", "Press & interviews", "Other"];

export function BookingForm({
  email,
  whatsapp,
  artist,
}: {
  email: string;
  whatsapp?: string;
  artist: string;
}) {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [kind, setKind] = useState(kinds[0]);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = `${kind} — ${name || "Enquiry"}`;
    const body = [
      `Hi ${artist},`,
      "",
      message,
      "",
      `— ${name}`,
      from ? `Reply to: ${from}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const waDigits = (whatsapp ?? "").replace(/\D/g, "");
  const waText = encodeURIComponent(
    `Hi ${artist}, my name is ${name || "..."}. I'd like to enquire about: ${kind}. ${message}`,
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">Your name</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field"
            placeholder="Full name / organisation"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">Email</span>
          <input
            required
            type="email"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="field"
            placeholder="you@example.com"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">What is this about?</span>
        <select value={kind} onChange={(event) => setKind(event.target.value)} className="field">
          {kinds.map((option) => (
            <option key={option} value={option} className="bg-ink">
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">Message</span>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="field resize-none"
          placeholder="Date, location, budget, or a little about what you have in mind."
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button type="submit" className="btn-gold">
          Send enquiry
          <ArrowIcon size={14} />
        </button>
        {waDigits ? (
          <a
            href={`https://wa.me/${waDigits}?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
          >
            WhatsApp instead
          </a>
        ) : null}
      </div>

      {sent ? (
        <p className="text-[11.5px] leading-relaxed text-muted">
          Your email app should have opened with the message ready. If nothing happened, write directly to{" "}
          <a href={`mailto:${email}`} className="text-gold-soft underline underline-offset-4">
            {email}
          </a>
          .
        </p>
      ) : (
        <p className="text-[11.5px] text-muted/70">
          Opens your email app with everything filled in — no account needed.
        </p>
      )}
    </form>
  );
}
