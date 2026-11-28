import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { read, type User } from "./db";

// Demo sign-in: a signed cookie holding the user. No passwords; the app is
// about the booking flows, not authentication.
const NAME = "tn_session";
const secret = () => process.env.SESSION_SECRET || "dev-only-secret";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export type SessionUser = Pick<User, "id" | "name" | "email">;

// A stable id for the user, derived from their email.
export const userIdFor = (email: string) =>
  "usr_" + createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 16);

export async function getUser(): Promise<SessionUser | null> {
  const raw = (await cookies()).get(NAME)?.value;
  const [payload, sig] = raw?.split(".") ?? [];
  if (!payload || !sig) return null;
  const a = Buffer.from(sign(payload));
  const b = Buffer.from(sig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let u: SessionUser;
  try {
    u = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
  // A deleted account's old cookie signs nobody in.
  return (await read()).users.some((x) => x.id === u.id) ? u : null;
}

export async function setUser(u: SessionUser) {
  const payload = Buffer.from(JSON.stringify(u)).toString("base64url");
  // Secure only on HTTPS, or a browser on plain http:// drops the cookie.
  const https = (await headers()).get("x-forwarded-proto")?.split(",")[0].trim() === "https";
  (await cookies()).set(NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearUser() {
  (await cookies()).delete(NAME);
}
