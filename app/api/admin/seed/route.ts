import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { dbConnect, hasDatabase } from "@/lib/db";
import { EventModel, SiteModel, TrackModel, VideoModel } from "@/lib/models";
import { artist, events, tracks, videos } from "@/lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function withoutId<T extends { id: string }>(item: T): Omit<T, "id"> {
  const copy: Record<string, unknown> = { ...item };
  delete copy.id;
  return copy as Omit<T, "id">;
}

/**
 * One-click import of the starter catalogue into MongoDB so the admin panel has
 * something to edit. Skips anything that already exists, so it is safe to run
 * more than once.
 */
export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!hasDatabase()) {
    return NextResponse.json(
      { error: "MongoDB is not connected. Add MONGODB_URI to .env.local." },
      { status: 503 },
    );
  }
  const conn = await dbConnect();
  if (!conn) return NextResponse.json({ error: "Could not reach MongoDB." }, { status: 503 });

  const existingSlugs = new Set((await TrackModel.find().select("slug").lean()).map((doc) => doc.slug));
  const newTracks = tracks.filter((track) => !existingSlugs.has(track.slug));

  if (newTracks.length) {
    await TrackModel.insertMany(newTracks.map(withoutId));
  }

  const eventCount = await EventModel.estimatedDocumentCount();
  if (!eventCount && events.length) await EventModel.insertMany(events);

  const videoCount = await VideoModel.estimatedDocumentCount();
  if (!videoCount && videos.length) {
    await VideoModel.insertMany(videos.map(withoutId));
  }

  await SiteModel.findOneAndUpdate(
    { key: "main" },
    { ...artist, key: "main" },
    { upsert: true, setDefaultsOnInsert: true },
  ).lean();

  return NextResponse.json({
    ok: true,
    tracks: newTracks.length,
    message: newTracks.length
      ? `Imported ${newTracks.length} tracks plus site settings.`
      : "Everything was already imported; site settings refreshed.",
  });
}
