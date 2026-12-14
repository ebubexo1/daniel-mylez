import { Schema, model, models, type Model } from "mongoose";

export interface TrackDoc {
  _id: string;
  slug: string;
  title: string;
  album?: string;
  cover: string;
  audio: string;
  durationMs: number;
  releaseDate: string;
  genre?: string;
  lyrics?: string;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
  appleUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EventDoc {
  _id: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  ticketUrl?: string;
  published?: boolean;
}

export interface VideoDoc {
  _id: string;
  title: string;
  youtubeId: string;
  sortOrder?: number;
  published?: boolean;
}

export interface SiteDoc {
  _id: string;
  key: string;
  name: string;
  tagline: string;
  bio: string[];
  location: string;
  label: string;
  bookingEmail: string;
  phone: string;
  whatsapp: string;
  socials: { label: string; href: string }[];
  appleMusicUrl: string;
  pressNote: string;
}

const TrackSchema = new Schema<TrackDoc>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    album: String,
    cover: { type: String, required: true },
    audio: { type: String, required: true },
    durationMs: { type: Number, default: 0 },
    releaseDate: { type: String, default: "" },
    genre: String,
    lyrics: String,
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    appleUrl: String,
  },
  { timestamps: true },
);

const EventSchema = new Schema<EventDoc>(
  {
    title: { type: String, required: true },
    venue: { type: String, default: "" },
    city: { type: String, default: "" },
    date: { type: String, required: true },
    ticketUrl: String,
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const VideoSchema = new Schema<VideoDoc>(
  {
    title: { type: String, required: true },
    youtubeId: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const SiteSchema = new Schema<SiteDoc>(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    name: { type: String, default: "Daniel Mylez" },
    tagline: String,
    bio: { type: [String], default: [] },
    location: String,
    label: String,
    bookingEmail: String,
    phone: String,
    whatsapp: String,
    socials: {
      type: [{ label: String, href: String }],
      default: [],
    },
    appleMusicUrl: String,
    pressNote: String,
  },
  { timestamps: true },
);

export const TrackModel: Model<TrackDoc> =
  (models.Track as Model<TrackDoc>) || model<TrackDoc>("Track", TrackSchema);

export const EventModel: Model<EventDoc> =
  (models.Event as Model<EventDoc>) || model<EventDoc>("Event", EventSchema);

export const VideoModel: Model<VideoDoc> =
  (models.Video as Model<VideoDoc>) || model<VideoDoc>("Video", VideoSchema);

export const SiteModel: Model<SiteDoc> =
  (models.Site as Model<SiteDoc>) || model<SiteDoc>("Site", SiteSchema);
