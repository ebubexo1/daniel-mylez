import { NextResponse } from "next/server";
import { isAdminConfigured, isAdminRequest } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return NextResponse.json({
    authenticated: await isAdminRequest(request),
    configured: isAdminConfigured(),
    database: hasDatabase(),
    uploads: Boolean(
      (process.env.CLOUDINARY_URL || (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY)) ||
        process.env.NODE_ENV !== "production",
    ),
  });
}
