import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { configureCloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FOLDER = "daniel-mylez";

/**
 * Returns a short-lived signature so the browser can post large files straight
 * to Cloudinary. Vercel caps request bodies at 4.5 MB, which is smaller than a
 * song, so files must not pass through this route.
 */
export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const client = configureCloudinary();
  if (!client) {
    return NextResponse.json({ error: "Cloudinary is not configured." }, { status: 503 });
  }

  const config = client.config();
  if (!config.cloud_name || !config.api_key || !config.api_secret) {
    return NextResponse.json({ error: "Cloudinary credentials are incomplete." }, { status: 503 });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signature = client.utils.api_sign_request(
    { timestamp, folder: FOLDER },
    config.api_secret,
  );

  return NextResponse.json({
    cloudName: config.cloud_name,
    apiKey: config.api_key,
    timestamp,
    folder: FOLDER,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloud_name}/auto/upload`,
  });
}
