export type Track = {
  id: string;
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
};

export type EventItem = {
  id: string;
  title: string;
  venue: string;
  city: string;
  date: string;
  ticketUrl?: string;
  published?: boolean;
};

export type VideoItem = {
  id: string;
  title: string;
  youtubeId: string;
  sortOrder?: number;
  published?: boolean;
};

export type Social = {
  label: string;
  href: string;
};

export type SiteInfo = {
  name: string;
  tagline: string;
  bio: string[];
  location: string;
  label: string;
  bookingEmail: string;
  phone: string;
  whatsapp: string;
  socials: Social[];
  appleMusicUrl: string;
  pressNote: string;
};

export type PlayerTrack = {
  id: string;
  slug: string;
  title: string;
  artist: string;
  cover: string;
  audio: string;
  durationMs: number;
  appleUrl?: string;
};
