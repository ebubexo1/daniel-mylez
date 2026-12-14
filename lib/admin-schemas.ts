import { z } from "zod";

export const trackInput = z.object({
  title: z.string().trim().min(1).max(140),
  slug: z.string().trim().max(120).optional(),
  album: z.string().trim().max(180).optional().default(""),
  cover: z.string().trim().min(1),
  audio: z.string().trim().min(1),
  durationMs: z.coerce.number().min(0).optional().default(0),
  releaseDate: z.string().trim().max(30).optional().default(""),
  genre: z.string().trim().max(80).optional().default(""),
  lyrics: z.string().max(40000).optional().default(""),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().optional().default(0),
  appleUrl: z.string().trim().max(500).optional().default(""),
});

export const eventInput = z.object({
  title: z.string().trim().min(1).max(160),
  venue: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  date: z.string().trim().min(1).max(30),
  ticketUrl: z.string().trim().max(500).optional().default(""),
  published: z.boolean().optional().default(true),
});

export const videoInput = z.object({
  title: z.string().trim().min(1).max(160),
  youtubeId: z.string().trim().min(1).max(60),
  sortOrder: z.coerce.number().optional().default(0),
  published: z.boolean().optional().default(true),
});

export const siteInput = z.object({
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(200).optional().default(""),
  bio: z.array(z.string().max(4000)).max(12).optional().default([]),
  location: z.string().trim().max(120).optional().default(""),
  label: z.string().trim().max(120).optional().default(""),
  bookingEmail: z.string().trim().max(200).optional().default(""),
  phone: z.string().trim().max(60).optional().default(""),
  whatsapp: z.string().trim().max(60).optional().default(""),
  socials: z
    .array(z.object({ label: z.string().trim().max(60), href: z.string().trim().max(500) }))
    .max(12)
    .optional()
    .default([]),
  appleMusicUrl: z.string().trim().max(500).optional().default(""),
  pressNote: z.string().trim().max(2000).optional().default(""),
});

export type TrackInput = z.infer<typeof trackInput>;
export type EventInput = z.infer<typeof eventInput>;
export type VideoInput = z.infer<typeof videoInput>;
export type SiteInput = z.infer<typeof siteInput>;
