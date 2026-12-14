import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isAdminRequest } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_IMAGE = 6 * 1024 * 1024;
const MAX_AUDIO = 30 * 1024 * 1024;

function isJpeg(buffer: Buffer) {
  return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}
function isPng(buffer: Buffer) {
  return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
}
function isWebp(buffer: Buffer) {
  return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
}
function isAudio(buffer: Buffer) {
  const head = buffer.subarray(0, 12);
  return (
    head.subarray(0, 3).toString("ascii") === "ID3" ||
    head.subarray(4, 8).toString("ascii") === "ftyp" ||
    (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
  );
}

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected a file upload." }, { status: 400 });
  }

  const file = form.get("file");
  const kind = String(form.get("kind") ?? "image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }

  const limit = kind === "audio" ? MAX_AUDIO : MAX_IMAGE;
  if (file.size > limit) {
    return NextResponse.json(
      { error: `File is too large. Maximum is ${Math.round(limit / 1024 / 1024)}MB.` },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const valid = kind === "audio" ? isAudio(buffer) : isJpeg(buffer) || isPng(buffer) || isWebp(buffer);
  if (!valid) {
    return NextResponse.json(
      {
        error:
          kind === "audio"
            ? "That does not look like an MP3/M4A/WAV file."
            : "Images must be JPEG, PNG or WebP.",
      },
      { status: 415 },
    );
  }

  const configured = Boolean(process.env.CLOUDINARY_URL || process.env.CLOUDINARY_CLOUD_NAME);
  if (configured) {
    if (process.env.CLOUDINARY_URL) {
      cloudinary.config({ secure: true });
    } else {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
      });
    }

    try {
      const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "daniel-mylez",
            resource_type: kind === "audio" ? "video" : "image",
            use_filename: true,
            unique_filename: true,
          },
          (error, uploaded) => {
            if (error || !uploaded) reject(error ?? new Error("Upload failed."));
            else resolve({ secure_url: uploaded.secure_url });
          },
        );
        stream.end(buffer);
      });
      return NextResponse.json({ url: result.secure_url, storage: "cloudinary" });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Cloudinary upload failed." },
        { status: 502 },
      );
    }
  }

  // Local development fallback: writes into /public/uploads.
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add CLOUDINARY_URL on the server." },
      { status: 503 },
    );
  }

  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const ext = (file.name.split(".").pop() || (kind === "audio" ? "mp3" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "");
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buffer);
  return NextResponse.json({ url: `/uploads/${name}`, storage: "local" });
}
