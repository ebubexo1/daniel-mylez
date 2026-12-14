import { NextResponse } from "next/server";
import { getEvents } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await getEvents() });
}
