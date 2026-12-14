import { NextResponse } from "next/server";
import { eventInput, trackInput, videoInput } from "@/lib/admin-schemas";
import { isAdminRequest } from "@/lib/auth";
import { dbConnect, hasDatabase } from "@/lib/db";
import { EventModel, TrackModel, VideoModel } from "@/lib/models";
import { slugify } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function ready(request: Request) {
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
  return null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ collection: string; id: string }> },
) {
  const { collection, id } = await context.params;
  const blocked = await ready(request);
  if (blocked) return blocked;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  try {
    if (collection === "tracks") {
      const parsed = trackInput.partial().parse(payload);
      const update: Record<string, unknown> = { ...parsed };
      if (parsed.slug) update.slug = slugify(parsed.slug);
      const doc = await TrackModel.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
      if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });
      return NextResponse.json({ data: doc });
    }
    if (collection === "events") {
      const parsed = eventInput.partial().parse(payload);
      const doc = await EventModel.findByIdAndUpdate(id, parsed, { returnDocument: "after" }).lean();
      if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });
      return NextResponse.json({ data: doc });
    }
    if (collection === "videos") {
      const parsed = videoInput.partial().parse(payload);
      const doc = await VideoModel.findByIdAndUpdate(id, parsed, { returnDocument: "after" }).lean();
      if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });
      return NextResponse.json({ data: doc });
    }
    return NextResponse.json({ error: "Unknown collection." }, { status: 404 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string; id: string }> },
) {
  const { collection, id } = await context.params;
  const blocked = await ready(request);
  if (blocked) return blocked;

  try {
    if (collection === "tracks") await TrackModel.findByIdAndDelete(id);
    else if (collection === "events") await EventModel.findByIdAndDelete(id);
    else if (collection === "videos") await VideoModel.findByIdAndDelete(id);
    else return NextResponse.json({ error: "Unknown collection." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
