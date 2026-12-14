import { NextResponse } from "next/server";
import { getTracks } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ data: await getTracks() });
}
