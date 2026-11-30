import { cookies } from "next/headers";
import crypto from "crypto";
import { db } from "./db";

const SESSION_COOKIE = "rv_session";
const SECRET = process.env.SESSION_SECRET || "resourcevault-secret-key-32chars-min-prod";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  username: string;
  role: "USER" | "MODERATOR" | "ADMIN";
  avatarUrl?: string | null;
}

// Simple signed session token
export function signToken(data: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyToken(token: string): SessionUser | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payload, signature] = parts;
    const expectedSig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
    if (signature !== expectedSig) return null;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    return decoded as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = verifyToken(token);
  if (!session) return null;

  // Verify user still exists and is not suspended
  const user = await db.profile.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, username: true, role: true, avatarUrl: true, isSuspended: true },
  });

  if (!user || user.isSuspended) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.username,
    role: user.role as "USER" | "MODERATOR" | "ADMIN",
    avatarUrl: user.avatarUrl,
  };
}

export async function setSession(user: SessionUser) {
  const token = signToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function requireAdminOrMod(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "MODERATOR")) {
    return null;
  }
  return session;
}

