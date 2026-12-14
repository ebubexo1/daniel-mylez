import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "dm_admin";
const SESSION_HOURS = 12;

function secret(): Uint8Array {
  const value =
    process.env.AUTH_SECRET ||
    "dev-only-secret-change-me-before-deploying-please-0123456789";
  return new TextEncoder().encode(value);
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL && (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH));
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored.includes(":")) {
    // Plain password from the environment: compare digests in constant time.
    const a = createHash("sha256").update(password).digest();
    const b = createHash("sha256").update(stored).digest();
    return timingSafeEqual(a, b);
  }
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const candidate = scryptSync(password, salt, 64);
  const target = Buffer.from(expected, "hex");
  if (candidate.length !== target.length) return false;
  return timingSafeEqual(candidate, target);
}

export async function verifyCredentials(email: string, password: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminSecret = process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminSecret) return false;

  const emailA = createHash("sha256").update(email.trim().toLowerCase()).digest();
  const emailB = createHash("sha256").update(adminEmail.trim().toLowerCase()).digest();
  const emailOk = timingSafeEqual(emailA, emailB);
  const passwordOk = verifyPassword(password, adminSecret);
  return emailOk && passwordOk;
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret());
}

export async function isValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export function readCookie(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export async function isAdminRequest(request: Request): Promise<boolean> {
  return isValidSession(readCookie(request.headers.get("cookie"), SESSION_COOKIE));
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export const SESSION_MAX_AGE = SESSION_HOURS * 60 * 60;
