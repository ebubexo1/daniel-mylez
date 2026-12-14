import { dbConnect, hasDatabase } from "./db";
import { EventModel, SiteModel, TrackModel, VideoModel } from "./models";
import {
  artist as seedArtist,
  events as seedEvents,
  tracks as seedTracks,
  videos as seedVideos,
} from "./seed";
import type { EventItem, SiteInfo, Track, VideoItem } from "./types";

type Raw = Record<string, unknown>;

function toTrack(doc: Raw): Track {
  return {
    id: String(doc._id ?? doc.id ?? doc.slug),
    slug: String(doc.slug ?? ""),
    title: String(doc.title ?? "Untitled"),
    album: doc.album ? String(doc.album) : undefined,
    cover: String(doc.cover ?? ""),
    audio: String(doc.audio ?? ""),
    durationMs: Number(doc.durationMs ?? 0),
    releaseDate: String(doc.releaseDate ?? ""),
    genre: doc.genre ? String(doc.genre) : undefined,
    lyrics: doc.lyrics ? String(doc.lyrics) : undefined,
    featured: Boolean(doc.featured),
    published: doc.published !== false,
    sortOrder: Number(doc.sortOrder ?? 0),
    appleUrl: doc.appleUrl ? String(doc.appleUrl) : undefined,
  };
}

function toEvent(doc: Raw): EventItem {
  return {
    id: String(doc._id ?? doc.id),
    title: String(doc.title ?? ""),
    venue: String(doc.venue ?? ""),
    city: String(doc.city ?? ""),
    date: String(doc.date ?? ""),
    ticketUrl: doc.ticketUrl ? String(doc.ticketUrl) : undefined,
    published: doc.published !== false,
  };
}

function toVideo(doc: Raw): VideoItem {
  return {
    id: String(doc._id ?? doc.id),
    title: String(doc.title ?? ""),
    youtubeId: String(doc.youtubeId ?? ""),
    sortOrder: Number(doc.sortOrder ?? 0),
    published: doc.published !== false,
  };
}

function toSite(doc: Raw): SiteInfo {
  return {
    name: String(doc.name ?? seedArtist.name),
    tagline: String(doc.tagline ?? seedArtist.tagline),
    bio: Array.isArray(doc.bio) && doc.bio.length ? (doc.bio as string[]) : seedArtist.bio,
    location: String(doc.location ?? seedArtist.location),
    label: String(doc.label ?? seedArtist.label),
    bookingEmail: String(doc.bookingEmail ?? seedArtist.bookingEmail),
    phone: String(doc.phone ?? seedArtist.phone),
    whatsapp: String(doc.whatsapp ?? seedArtist.whatsapp),
    socials:
      Array.isArray(doc.socials) && doc.socials.length
        ? (doc.socials as { label: string; href: string }[])
        : seedArtist.socials,
    appleMusicUrl: String(doc.appleMusicUrl ?? seedArtist.appleMusicUrl),
    pressNote: String(doc.pressNote ?? seedArtist.pressNote),
  };
}

export async function getTracks(): Promise<Track[]> {
  if (hasDatabase()) {
    try {
      const conn = await dbConnect();
      if (conn) {
        const docs = await TrackModel.find({ published: { $ne: false } })
          .sort({ sortOrder: 1, releaseDate: -1 })
          .lean();
        if (docs.length) return docs.map((doc) => toTrack(doc as unknown as Raw));
      }
    } catch (error) {
      console.error("[data] tracks:", error instanceof Error ? error.message : error);
    }
  }
  return seedTracks;
}

export async function getAllTracks(): Promise<Track[]> {
  if (hasDatabase()) {
    try {
      const conn = await dbConnect();
      if (conn) {
        const docs = await TrackModel.find().sort({ sortOrder: 1, releaseDate: -1 }).lean();
        return docs.map((doc) => toTrack(doc as unknown as Raw));
      }
    } catch (error) {
      console.error("[data] all tracks:", error instanceof Error ? error.message : error);
    }
  }
  return seedTracks;
}

export async function getTrack(slug: string): Promise<Track | null> {
  const all = await getTracks();
  return all.find((track) => track.slug === slug) ?? null;
}

export async function getEvents(): Promise<EventItem[]> {
  if (hasDatabase()) {
    try {
      const conn = await dbConnect();
      if (conn) {
        const docs = await EventModel.find({ published: { $ne: false } }).sort({ date: 1 }).lean();
        if (docs.length) return docs.map((doc) => toEvent(doc as unknown as Raw));
      }
    } catch (error) {
      console.error("[data] events:", error instanceof Error ? error.message : error);
    }
  }
  return seedEvents;
}

export async function getVideos(): Promise<VideoItem[]> {
  if (hasDatabase()) {
    try {
      const conn = await dbConnect();
      if (conn) {
        const docs = await VideoModel.find({ published: { $ne: false } })
          .sort({ sortOrder: 1 })
          .lean();
        if (docs.length) return docs.map((doc) => toVideo(doc as unknown as Raw));
      }
    } catch (error) {
      console.error("[data] videos:", error instanceof Error ? error.message : error);
    }
  }
  return seedVideos;
}

export async function getSite(): Promise<SiteInfo> {
  if (hasDatabase()) {
    try {
      const conn = await dbConnect();
      if (conn) {
        const doc = await SiteModel.findOne({ key: "main" }).lean();
        if (doc) return toSite(doc as unknown as Raw);
      }
    } catch (error) {
      console.error("[data] site:", error instanceof Error ? error.message : error);
    }
  }
  return seedArtist;
}
