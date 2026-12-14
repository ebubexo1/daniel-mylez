"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EditIcon, PlusIcon, TrashIcon, UploadIcon } from "@/components/Icons";
import { formatDate, youtubeId } from "@/lib/format";
import type { SiteInfo } from "@/lib/types";

type AdminTrack = {
  _id: string;
  title: string;
  slug: string;
  album?: string;
  cover: string;
  audio: string;
  durationMs?: number;
  releaseDate?: string;
  genre?: string;
  lyrics?: string;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
  appleUrl?: string;
};

type AdminEvent = {
  _id: string;
  title: string;
  venue?: string;
  city?: string;
  date: string;
  ticketUrl?: string;
  published?: boolean;
};

type AdminVideo = {
  _id: string;
  title: string;
  youtubeId: string;
  sortOrder?: number;
  published?: boolean;
};

type SessionInfo = {
  authenticated: boolean;
  configured: boolean;
  database: boolean;
  uploads: boolean;
};

const emptyTrack: Omit<AdminTrack, "_id"> = {
  title: "",
  slug: "",
  album: "",
  cover: "",
  audio: "",
  durationMs: 0,
  releaseDate: "",
  genre: "Gospel",
  lyrics: "",
  featured: false,
  published: true,
  sortOrder: 0,
  appleUrl: "",
};

const emptyEvent: Omit<AdminEvent, "_id"> = {
  title: "",
  venue: "",
  city: "",
  date: "",
  ticketUrl: "",
  published: true,
};

const emptyVideo: Omit<AdminVideo, "_id"> = {
  title: "",
  youtubeId: "",
  sortOrder: 0,
  published: true,
};

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { "content-type": "application/json" } : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.error || "Request failed.");
  return json as T;
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[10.5px] text-muted/60">{hint}</span> : null}
    </label>
  );
}

function UploadField({
  label,
  value,
  kind,
  onChange,
  onError,
}: {
  label: string;
  value: string;
  kind: "image" | "audio";
  onChange: (url: string) => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    onError("");
    try {
      const limitMb = kind === "audio" ? 30 : 6;
      if (file.size > limitMb * 1024 * 1024) {
        throw new Error(`File is too large. Maximum is ${limitMb}MB.`);
      }

      // Vercel caps API request bodies at 4.5 MB, so upload straight to
      // Cloudinary with a short-lived signature. Falls back to the API route
      // when Cloudinary is not configured (local development).
      const signResponse = await fetch("/api/admin/upload/sign", { method: "POST" });
      if (signResponse.ok) {
        const sign = await signResponse.json();
        const direct = new FormData();
        direct.append("file", file);
        direct.append("api_key", sign.apiKey);
        direct.append("timestamp", String(sign.timestamp));
        direct.append("folder", sign.folder);
        direct.append("signature", sign.signature);
        const response = await fetch(sign.uploadUrl, { method: "POST", body: direct });
        const json = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(json?.error?.message || "Upload failed.");
        onChange(json.secure_url);
        return;
      }

      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.error || "Upload failed.");
      onChange(json.url);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Field label={label}>
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field"
          placeholder={kind === "audio" ? "https://... or upload a file" : "https://... or upload a file"}
        />
      </Field>
      <div className="mt-2 flex items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted hover:border-gold/40 hover:text-gold-soft">
          <UploadIcon size={13} />
          {busy ? "Uploading…" : "Upload file"}
          <input
            type="file"
            accept={kind === "audio" ? "audio/*" : "image/*"}
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
              event.target.value = "";
            }}
          />
        </label>
        {value ? <span className="truncate text-[10px] text-muted/60">{value.slice(0, 60)}</span> : null}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [tab, setTab] = useState<"tracks" | "events" | "videos" | "settings">("tracks");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [tracks, setTracks] = useState<AdminTrack[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [site, setSite] = useState<SiteInfo | null>(null);

  const [trackDraft, setTrackDraft] = useState<Omit<AdminTrack, "_id">>(emptyTrack);
  const [trackId, setTrackId] = useState<string | null>(null);
  const [eventDraft, setEventDraft] = useState<Omit<AdminEvent, "_id">>(emptyEvent);
  const [eventId, setEventId] = useState<string | null>(null);
  const [videoDraft, setVideoDraft] = useState<Omit<AdminVideo, "_id">>(emptyVideo);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [bioText, setBioText] = useState("");
  const [socialsText, setSocialsText] = useState("");

  const loadAll = useCallback(async () => {
    const [t, e, v, s] = await Promise.allSettled([
      api<{ data: AdminTrack[] }>("/api/admin/tracks"),
      api<{ data: AdminEvent[] }>("/api/admin/events"),
      api<{ data: AdminVideo[] }>("/api/admin/videos"),
      api<{ data: SiteInfo }>("/api/admin/site"),
    ]);
    setTracks(t.status === "fulfilled" ? t.value.data : []);
    setEvents(e.status === "fulfilled" ? e.value.data : []);
    setVideos(v.status === "fulfilled" ? v.value.data : []);
    if (s.status === "fulfilled") {
      setSite(s.value.data);
      setBioText(s.value.data.bio.join("\n\n"));
      setSocialsText(s.value.data.socials.map((social) => `${social.label}|${social.href}`).join("\n"));
    } else {
      setSite(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const info = await api<SessionInfo>("/api/admin/session");
        setSession(info);
        if (info.authenticated) await loadAll();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load the admin panel.");
        setSession({ authenticated: false, configured: true, database: false, uploads: false });
      }
    })();
  }, [loadAll]);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const info = await api<SessionInfo>("/api/admin/session");
      setSession(info);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setSession((current) => (current ? { ...current, authenticated: false } : current));
    setTracks([]);
    setEvents([]);
    setVideos([]);
  };

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4000);
  };

  const saveTrack = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (trackId) {
        await api(`/api/admin/tracks/${trackId}`, { method: "PATCH", body: JSON.stringify(trackDraft) });
        flash("Track updated.");
      } else {
        await api("/api/admin/tracks", { method: "POST", body: JSON.stringify(trackDraft) });
        flash("Track published.");
      }
      setTrackDraft(emptyTrack);
      setTrackId(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the track.");
    } finally {
      setBusy(false);
    }
  };

  const saveEvent = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (eventId) {
        await api(`/api/admin/events/${eventId}`, { method: "PATCH", body: JSON.stringify(eventDraft) });
        flash("Event updated.");
      } else {
        await api("/api/admin/events", { method: "POST", body: JSON.stringify(eventDraft) });
        flash("Event added.");
      }
      setEventDraft(emptyEvent);
      setEventId(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the event.");
    } finally {
      setBusy(false);
    }
  };

  const saveVideo = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { ...videoDraft, youtubeId: youtubeId(videoDraft.youtubeId) };
      if (!payload.youtubeId) throw new Error("Paste a valid YouTube link or 11-character video ID.");
      if (videoId) {
        await api(`/api/admin/videos/${videoId}`, { method: "PATCH", body: JSON.stringify(payload) });
        flash("Video updated.");
      } else {
        await api("/api/admin/videos", { method: "POST", body: JSON.stringify(payload) });
        flash("Video added.");
      }
      setVideoDraft(emptyVideo);
      setVideoId(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the video.");
    } finally {
      setBusy(false);
    }
  };

  const saveSite = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!site) return;
    setBusy(true);
    setError("");
    try {
      const socials = socialsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, href] = line.split("|").map((part) => part.trim());
          return { label: label || "Link", href: href || label };
        })
        .filter((social) => social.href);
      await api("/api/admin/site", {
        method: "PUT",
        body: JSON.stringify({
          ...site,
          bio: bioText
            .split(/\n\s*\n/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean),
          socials,
        }),
      });
      flash("Site settings saved.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (collection: "tracks" | "events" | "videos", id: string, label: string) => {
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return;
    setError("");
    try {
      await api(`/api/admin/${collection}/${id}`, { method: "DELETE" });
      flash("Deleted.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const seed = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await api<{ message: string }>("/api/admin/seed", { method: "POST" });
      flash(result.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  };

  const stats = useMemo(
    () => [
      { label: "Tracks", value: tracks.length },
      { label: "Published", value: tracks.filter((track) => track.published !== false).length },
      { label: "Events", value: events.length },
      { label: "Videos", value: videos.length },
    ],
    [tracks, events, videos],
  );

  if (!session) {
    return <div className="container-x py-24 text-[13px] text-muted">Loading admin…</div>;
  }

  if (!session.authenticated) {
    return (
      <section className="container-x flex min-h-[70vh] items-center py-16">
        <div className="mx-auto w-full max-w-md">
          <p className="eyebrow mb-3">Admin</p>
          <h1 className="display text-4xl text-cream">Sign in</h1>
          <p className="mt-3 text-[13px] text-muted">
            Only Daniel&apos;s team can edit the site. Everyone else can keep listening.
          </p>

          {!session.configured ? (
            <div className="mt-6 rounded-2xl border border-gold/30 bg-gold/[0.06] p-5 text-[12.5px] leading-relaxed text-cream/80">
              <p className="font-medium text-gold-soft">Admin is not configured yet.</p>
              <p className="mt-2 text-muted">
                Add <code className="text-cream">ADMIN_EMAIL</code>,{" "}
                <code className="text-cream">ADMIN_PASSWORD</code> and{" "}
                <code className="text-cream">AUTH_SECRET</code> to{" "}
                <code className="text-cream">.env.local</code>, then restart the dev server.
              </p>
            </div>
          ) : null}

          <form onSubmit={login} className="mt-6 space-y-3">
            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field"
                autoComplete="username"
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field"
                autoComplete="current-password"
                required
              />
            </Field>
            <button type="submit" disabled={busy} className="btn-gold w-full disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          {error ? <p className="mt-4 text-[12px] text-red-300">{error}</p> : null}
        </div>
      </section>
    );
  }

  return (
    <section className="container-x py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Admin</p>
          <h1 className="display text-4xl text-cream">Studio</h1>
          <p className="mt-2 text-[12.5px] text-muted">
            Publish music, events and videos — the public site updates immediately.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="btn-ghost !py-2 !text-[12px]">
            View site
          </Link>
          <button onClick={logout} className="rounded-full border border-line px-4 py-2 text-[12px] text-muted hover:text-cream">
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-[10.5px]">
        <span className={`rounded-full border px-3 py-1 ${session.database ? "border-emerald-500/30 text-emerald-300" : "border-gold/30 text-gold-soft"}`}>
          {session.database ? "MongoDB connected" : "Demo mode — MongoDB not connected"}
        </span>
        <span className={`rounded-full border px-3 py-1 ${session.uploads ? "border-emerald-500/30 text-emerald-300" : "border-gold/30 text-gold-soft"}`}>
          {session.uploads ? "Uploads ready" : "Uploads need Cloudinary"}
        </span>
      </div>

      {!session.database ? (
        <div className="mt-5 rounded-2xl border border-gold/25 bg-gold/[0.05] p-5 text-[12.5px] leading-relaxed text-cream/80">
          <p className="font-medium text-gold-soft">Connect a database to start editing.</p>
          <p className="mt-2 text-muted">
            Add <code className="text-cream">MONGODB_URI</code> to{" "}
            <code className="text-cream">.env.local</code> (a free MongoDB Atlas cluster works), then
            restart. The public site will keep showing the starter catalogue until then.
          </p>
        </div>
      ) : null}

      {error ? <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[12px] text-red-200">{error}</p> : null}
      {notice ? <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-[12px] text-emerald-200">{notice}</p> : null}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card-surface rounded-xl p-4">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-muted">{stat.label}</p>
            <p className="mt-1 font-display text-2xl text-cream">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-1 border-b border-line pb-3">
        {(["tracks", "events", "videos", "settings"] as const).map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`rounded-full px-4 py-2 text-[12px] capitalize transition ${
              tab === item ? "bg-cream text-ink" : "text-muted hover:text-cream"
            }`}
          >
            {item}
          </button>
        ))}
        <button onClick={seed} disabled={busy || !session.database} className="ml-auto rounded-full border border-line px-4 py-2 text-[11px] text-muted hover:text-gold-soft disabled:opacity-40">
          Import starter catalogue
        </button>
      </div>

      {tab === "tracks" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.18em] text-muted">
                    <th className="py-2 pr-2 font-normal">Track</th>
                    <th className="py-2 pr-2 font-normal">Released</th>
                    <th className="py-2 pr-2 font-normal">Status</th>
                    <th className="py-2 font-normal" />
                  </tr>
                </thead>
                <tbody>
                  {tracks.map((track) => (
                    <tr key={track._id} className="border-b border-line/60">
                      <td className="py-2.5 pr-2">
                        <div className="flex items-center gap-2.5">
                          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md ring-1 ring-line">
                            {track.cover ? <Image src={track.cover} alt="" fill sizes="36px" className="object-cover" /> : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-cream">{track.title}</span>
                            <span className="block truncate text-[10px] text-muted">/{track.slug}</span>
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-2 text-[11px] text-muted">{formatDate(track.releaseDate ?? "")}</td>
                      <td className="py-2.5 pr-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[9.5px] ${track.published !== false ? "border-emerald-500/30 text-emerald-300" : "border-line text-muted"}`}>
                          {track.published !== false ? "Live" : "Draft"}
                        </span>
                        {track.featured ? <span className="ml-1 rounded-full border border-gold/30 px-2 py-0.5 text-[9.5px] text-gold-soft">Latest</span> : null}
                      </td>
                      <td className="py-2.5">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => {
                              setTrackId(track._id);
                              setTrackDraft({ ...emptyTrack, ...track });
                              window.scrollTo({ top: 300, behavior: "smooth" });
                            }}
                            className="rounded-md p-1.5 text-muted hover:text-gold-soft"
                            aria-label={`Edit ${track.title}`}
                          >
                            <EditIcon size={14} />
                          </button>
                          <button
                            onClick={() => remove("tracks", track._id, track.title)}
                            className="rounded-md p-1.5 text-muted hover:text-red-300"
                            aria-label={`Delete ${track.title}`}
                          >
                            <TrashIcon size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!tracks.length ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-[12px] text-muted">
                        Nothing here yet. Import the starter catalogue or add a track.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={saveTrack} className="card-surface h-fit space-y-3 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium text-cream">{trackId ? "Edit track" : "Add a track"}</p>
              {trackId ? (
                <button type="button" onClick={() => { setTrackId(null); setTrackDraft(emptyTrack); }} className="text-[11px] text-muted hover:text-cream">
                  Cancel
                </button>
              ) : (
                <PlusIcon size={14} className="text-muted" />
              )}
            </div>

            <Field label="Title">
              <input required value={trackDraft.title} onChange={(event) => setTrackDraft({ ...trackDraft, title: event.target.value })} className="field" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Slug" hint="Leave empty to generate from the title.">
                <input value={trackDraft.slug ?? ""} onChange={(event) => setTrackDraft({ ...trackDraft, slug: event.target.value })} className="field" />
              </Field>
              <Field label="Release date">
                <input type="date" value={(trackDraft.releaseDate ?? "").slice(0, 10)} onChange={(event) => setTrackDraft({ ...trackDraft, releaseDate: event.target.value })} className="field" />
              </Field>
            </div>
            <Field label="Album / single title">
              <input value={trackDraft.album ?? ""} onChange={(event) => setTrackDraft({ ...trackDraft, album: event.target.value })} className="field" />
            </Field>

            <UploadField
              label="Cover image"
              kind="image"
              value={trackDraft.cover}
              onChange={(url) => setTrackDraft({ ...trackDraft, cover: url })}
              onError={setError}
            />
            <UploadField
              label="Audio file"
              kind="audio"
              value={trackDraft.audio}
              onChange={(url) => setTrackDraft({ ...trackDraft, audio: url })}
              onError={setError}
            />

            <Field label="Lyrics" hint="Line breaks are preserved.">
              <textarea rows={5} value={trackDraft.lyrics ?? ""} onChange={(event) => setTrackDraft({ ...trackDraft, lyrics: event.target.value })} className="field resize-y" />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Apple Music link">
                <input value={trackDraft.appleUrl ?? ""} onChange={(event) => setTrackDraft({ ...trackDraft, appleUrl: event.target.value })} className="field" />
              </Field>
              <Field label="Genre">
                <input value={trackDraft.genre ?? ""} onChange={(event) => setTrackDraft({ ...trackDraft, genre: event.target.value })} className="field" />
              </Field>
            </div>

            <div className="flex flex-wrap gap-5 pt-1 text-[12px] text-cream/80">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={Boolean(trackDraft.published)} onChange={(event) => setTrackDraft({ ...trackDraft, published: event.target.checked })} />
                Published
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={Boolean(trackDraft.featured)} onChange={(event) => setTrackDraft({ ...trackDraft, featured: event.target.checked })} />
                Feature as latest
              </label>
            </div>

            <button type="submit" disabled={busy} className="btn-gold w-full disabled:opacity-60">
              {busy ? "Saving…" : trackId ? "Save changes" : "Publish track"}
            </button>
          </form>
        </div>
      ) : null}

      {tab === "events" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.18em] text-muted">
                  <th className="py-2 font-normal">Event</th>
                  <th className="py-2 font-normal">Date</th>
                  <th className="py-2 font-normal" />
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event._id} className="border-b border-line/60">
                    <td className="py-2.5">
                      <span className="block text-cream">{event.title}</span>
                      <span className="block text-[10.5px] text-muted">{event.venue} {event.city ? `· ${event.city}` : ""}</span>
                    </td>
                    <td className="py-2.5 text-[11px] text-muted">{formatDate(event.date)}</td>
                    <td className="py-2.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => { setEventId(event._id); setEventDraft({ ...emptyEvent, ...event }); }} className="rounded-md p-1.5 text-muted hover:text-gold-soft" aria-label={`Edit ${event.title}`}>
                          <EditIcon size={14} />
                        </button>
                        <button onClick={() => remove("events", event._id, event.title)} className="rounded-md p-1.5 text-muted hover:text-red-300" aria-label={`Delete ${event.title}`}>
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!events.length ? (
                  <tr><td colSpan={3} className="py-10 text-center text-[12px] text-muted">No events yet.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <form onSubmit={saveEvent} className="card-surface h-fit space-y-3 rounded-2xl p-5">
            <p className="text-[13px] font-medium text-cream">{eventId ? "Edit event" : "Add an event"}</p>
            <Field label="Title">
              <input required value={eventDraft.title} onChange={(event) => setEventDraft({ ...eventDraft, title: event.target.value })} className="field" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Venue">
                <input value={eventDraft.venue ?? ""} onChange={(event) => setEventDraft({ ...eventDraft, venue: event.target.value })} className="field" />
              </Field>
              <Field label="City">
                <input value={eventDraft.city ?? ""} onChange={(event) => setEventDraft({ ...eventDraft, city: event.target.value })} className="field" />
              </Field>
            </div>
            <Field label="Date">
              <input required type="date" value={eventDraft.date.slice(0, 10)} onChange={(event) => setEventDraft({ ...eventDraft, date: event.target.value })} className="field" />
            </Field>
            <Field label="Ticket link">
              <input value={eventDraft.ticketUrl ?? ""} onChange={(event) => setEventDraft({ ...eventDraft, ticketUrl: event.target.value })} className="field" />
            </Field>
            <label className="flex items-center gap-2 text-[12px] text-cream/80">
              <input type="checkbox" checked={Boolean(eventDraft.published)} onChange={(event) => setEventDraft({ ...eventDraft, published: event.target.checked })} />
              Published
            </label>
            <button type="submit" disabled={busy} className="btn-gold w-full disabled:opacity-60">
              {busy ? "Saving…" : eventId ? "Save changes" : "Add event"}
            </button>
          </form>
        </div>
      ) : null}

      {tab === "videos" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line text-[9.5px] uppercase tracking-[0.18em] text-muted">
                  <th className="py-2 font-normal">Video</th>
                  <th className="py-2 font-normal">YouTube ID</th>
                  <th className="py-2 font-normal" />
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => (
                  <tr key={video._id} className="border-b border-line/60">
                    <td className="py-2.5 text-cream">{video.title}</td>
                    <td className="py-2.5 font-mono text-[11px] text-muted">{video.youtubeId}</td>
                    <td className="py-2.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => { setVideoId(video._id); setVideoDraft({ ...emptyVideo, ...video }); }} className="rounded-md p-1.5 text-muted hover:text-gold-soft" aria-label={`Edit ${video.title}`}>
                          <EditIcon size={14} />
                        </button>
                        <button onClick={() => remove("videos", video._id, video.title)} className="rounded-md p-1.5 text-muted hover:text-red-300" aria-label={`Delete ${video.title}`}>
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!videos.length ? (
                  <tr><td colSpan={3} className="py-10 text-center text-[12px] text-muted">No videos yet — paste a YouTube link to add one.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <form onSubmit={saveVideo} className="card-surface h-fit space-y-3 rounded-2xl p-5">
            <p className="text-[13px] font-medium text-cream">{videoId ? "Edit video" : "Add a video"}</p>
            <Field label="Title">
              <input required value={videoDraft.title} onChange={(event) => setVideoDraft({ ...videoDraft, title: event.target.value })} className="field" />
            </Field>
            <Field label="YouTube link or ID" hint="Any format works — the ID is extracted automatically.">
              <input required value={videoDraft.youtubeId} onChange={(event) => setVideoDraft({ ...videoDraft, youtubeId: event.target.value })} className="field" placeholder="https://youtu.be/..." />
            </Field>
            <label className="flex items-center gap-2 text-[12px] text-cream/80">
              <input type="checkbox" checked={Boolean(videoDraft.published)} onChange={(event) => setVideoDraft({ ...videoDraft, published: event.target.checked })} />
              Published
            </label>
            <button type="submit" disabled={busy} className="btn-gold w-full disabled:opacity-60">
              {busy ? "Saving…" : videoId ? "Save changes" : "Add video"}
            </button>
          </form>
        </div>
      ) : null}

      {tab === "settings" && site ? (
        <form onSubmit={saveSite} className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card-surface space-y-3 rounded-2xl p-5">
            <p className="text-[13px] font-medium text-cream">Identity</p>
            <Field label="Artist name">
              <input required value={site.name} onChange={(event) => setSite({ ...site, name: event.target.value })} className="field" />
            </Field>
            <Field label="Tagline">
              <input value={site.tagline} onChange={(event) => setSite({ ...site, tagline: event.target.value })} className="field" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Location">
                <input value={site.location} onChange={(event) => setSite({ ...site, location: event.target.value })} className="field" />
              </Field>
              <Field label="Label">
                <input value={site.label} onChange={(event) => setSite({ ...site, label: event.target.value })} className="field" />
              </Field>
            </div>
            <Field label="Apple Music artist page">
              <input value={site.appleMusicUrl} onChange={(event) => setSite({ ...site, appleMusicUrl: event.target.value })} className="field" />
            </Field>
          </div>

          <div className="card-surface space-y-3 rounded-2xl p-5">
            <p className="text-[13px] font-medium text-cream">Contact & socials</p>
            <Field label="Booking email">
              <input value={site.bookingEmail} onChange={(event) => setSite({ ...site, bookingEmail: event.target.value })} className="field" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Phone">
                <input value={site.phone} onChange={(event) => setSite({ ...site, phone: event.target.value })} className="field" />
              </Field>
              <Field label="WhatsApp number">
                <input value={site.whatsapp} onChange={(event) => setSite({ ...site, whatsapp: event.target.value })} className="field" placeholder="234..." />
              </Field>
            </div>
            <Field label="Socials" hint="One per line: Label|https://link">
              <textarea rows={4} value={socialsText} onChange={(event) => setSocialsText(event.target.value)} className="field resize-y" placeholder={"Instagram|https://instagram.com/...\nYouTube|https://youtube.com/@..."} />
            </Field>
          </div>

          <div className="card-surface space-y-3 rounded-2xl p-5 lg:col-span-2">
            <p className="text-[13px] font-medium text-cream">Biography</p>
            <Field label="Bio paragraphs" hint="Separate paragraphs with a blank line.">
              <textarea rows={8} value={bioText} onChange={(event) => setBioText(event.target.value)} className="field resize-y" />
            </Field>
            <Field label="Press note">
              <textarea rows={3} value={site.pressNote} onChange={(event) => setSite({ ...site, pressNote: event.target.value })} className="field resize-y" />
            </Field>
            <button type="submit" disabled={busy} className="btn-gold disabled:opacity-60">
              {busy ? "Saving…" : "Save settings"}
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
