import { NextResponse } from "next/server";
import { isAdminConfigured, verifyCredentials, createSessionToken, SESSION_COOKIE, sessionCookieOptions, SESSION_MAX_AGE } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin login is not configured. Add ADMIN_EMAIL and ADMIN_PASSWORD to .env.local (see README).",
      },
      { status: 503 },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = String(body.email ?? "");
  const password = String(body.password ?? "");
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const valid = await verifyCredentials(email, password);
  if (!valid) {
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    ...sessionCookieOptions(SESSION_MAX_AGE),
  });
  return response;
}
