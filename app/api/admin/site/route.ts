import { NextResponse } from "next/server";
import { siteInput } from "@/lib/admin-schemas";
import { isAdminRequest } from "@/lib/auth";
import { dbConnect, hasDatabase } from "@/lib/db";
import { SiteModel } from "@/lib/models";
import { getSite } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await getSite() });
}

export async function PUT(request: Request) {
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

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  try {
    const parsed = siteInput.parse(payload);
    const doc = await SiteModel.findOneAndUpdate(
      { key: "main" },
      { ...parsed, key: "main" },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
    ).lean();
    return NextResponse.json({ data: doc });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
