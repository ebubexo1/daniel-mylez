import { NextResponse } from "next/server";
import type { Model } from "mongoose";
import { eventInput, trackInput, videoInput } from "@/lib/admin-schemas";
import { isAdminRequest } from "@/lib/auth";
import { dbConnect, hasDatabase } from "@/lib/db";
import { EventModel, TrackModel, VideoModel } from "@/lib/models";
import { slugify } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const collections = ["tracks", "events", "videos"] as const;
type Collection = (typeof collections)[number];

function isCollection(value: string): value is Collection {
  return (collections as readonly string[]).includes(value);
}

function getModel(collection: Collection): Model<Record<string, unknown>> {
  if (collection === "tracks") return TrackModel as unknown as Model<Record<string, unknown>>;
  if (collection === "events") return EventModel as unknown as Model<Record<string, unknown>>;
  return VideoModel as unknown as Model<Record<string, unknown>>;
}

async function ready(request: Request) {
  if (!(await isAdminRequest(request))) {
    return { error: NextResponse.json({ error: "Not signed in." }, { status: 401 }) };
  }
  if (!hasDatabase()) {
    return {
      error: NextResponse.json(
        { error: "MongoDB is not connected. Add MONGODB_URI to .env.local." },
        { status: 503 },
      ),
    };
  }
  const conn = await dbConnect();
  if (!conn) {
    return { error: NextResponse.json({ error: "Could not reach MongoDB." }, { status: 503 }) };
  }
  return {};
}

export async function GET(request: Request, context: { params: Promise<{ collection: string }> }) {
  const { collection } = await context.params;
  if (!isCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection." }, { status: 404 });
  }
  const guard = await ready(request);
  if (guard.error) return guard.error;

  const docs = await getModel(collection).find().sort({ sortOrder: 1, releaseDate: -1, date: 1 }).lean();
  return NextResponse.json({ data: docs });
}

export async function POST(request: Request, context: { params: Promise<{ collection: string }> }) {
  const { collection } = await context.params;
  if (!isCollection(collection)) {
    return NextResponse.json({ error: "Unknown collection." }, { status: 404 });
  }
  const guard = await ready(request);
  if (guard.error) return guard.error;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  try {
    if (collection === "tracks") {
      const parsed = trackInput.parse(payload);
      const baseSlug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.title);
      let slug = baseSlug || `track-${Date.now()}`;
      let attempt = 1;
      while (await TrackModel.exists({ slug })) {
        slug = `${baseSlug}-${++attempt}`;
      }
      const doc = await TrackModel.create({ ...parsed, slug });
      return NextResponse.json({ data: doc }, { status: 201 });
    }
    if (collection === "events") {
      const parsed = eventInput.parse(payload);
      const doc = await EventModel.create(parsed);
      return NextResponse.json({ data: doc }, { status: 201 });
    }
    const parsed = videoInput.parse(payload);
    const doc = await VideoModel.create(parsed);
    return NextResponse.json({ data: doc }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
