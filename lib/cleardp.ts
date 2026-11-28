import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

// Server-side ClearDP client. Uses the SECRET key (sk_…), so it only runs on the
// server. Every call is a plain fetch to the ClearDP REST API (/v1/…).

export type ConsentStatus = "GRANTED" | "DENIED" | "WITHDRAWN" | "EXPIRED";
export type StateEntry = {
  purposeKey: string;
  purposeVersion?: number;
  status: ConsentStatus;
  stale: boolean;
  updatedAt: string;
  lastArtifactId?: string; // the receipt of the latest choice
};
export type Principal = { id: string; externalId?: string | null; isChild: boolean; guardianVerified: boolean };

const base = () => (process.env.CLEARDP_API_BASE || "").replace(/\/$/, "");

export async function call(path: string, init?: RequestInit) {
  const key = process.env.CLEARDP_SECRET_KEY;
  if (!key) throw new Error("CLEARDP_SECRET_KEY is not set");
  return fetch(base() + path, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init?.headers },
  });
}

export async function fail(res: Response, what: string): Promise<never> {
  throw new Error(`ClearDP ${what} failed: ${res.status} ${await res.text()}`);
}

/**
 * A person and their current consents, by YOUR user id (ClearDP calls it the
 * externalId; the reference is "ext:<id>"). null if ClearDP has never seen them.
 */
export async function getPrincipal(userId: string): Promise<{ principal: Principal; state: StateEntry[] } | null> {
  const res = await call(`/v1/principals/${encodeURIComponent("ext:" + userId)}/consents`);
  if (res.status === 404 || res.status === 204) return null;
  if (!res.ok) await fail(res, "consent lookup");
  return res.json();
}

/**
 * A one-time link into the ClearDP privacy portal for this user. Its `token` is
 * also the "portal token" the browser SDK needs to act for a signed-in user.
 * Tokens live 30–900 seconds: mint a fresh one per page load.
 */
export async function mintPortalLink(userId: string): Promise<{ url: string; token: string }> {
  const res = await call("/v1/portal-links", { method: "POST", body: JSON.stringify({ externalId: userId, ttlSec: 900 }) });
  if (!res.ok) await fail(res, "portal link");
  return res.json();
}

/**
 * Check consent at the moment you use the data, on the server, never from a
 * flag you stored earlier: the person may have withdrawn since.
 */
export async function hasConsent(userId: string, purpose: string): Promise<boolean> {
  const entry = (await getPrincipal(userId))?.state.find((s) => s.purposeKey === purpose);
  return entry?.status === "GRANTED" && !entry.stale;
}

// A consent receipt: the record behind one choice. Records are append-only and
// hash-chained; chainOk is ClearDP's own check that this one was not altered.
export type Artifact = {
  id: string;
  principalId: string;
  purposeKey: string;
  purposeVersion: number;
  noticeVersionId: string;
  action: string;
  method: string;
  language: string;
  occurredAt: string;
  seq: string;
  prevHash: string;
  hash: string;
  chainOk: boolean;
};

export async function getArtifact(id: string): Promise<Artifact | null> {
  const res = await call(`/v1/artifacts/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) await fail(res, "artifact fetch");
  return res.json();
}

// ---- Rights requests that reach you outside the ClearDP portal -------------

export type RightsType = "ACCESS" | "CORRECTION" | "ERASURE" | "NOMINATION";
export type RightsRequest = {
  id: string;
  type: RightsType;
  status: "NEW" | "VERIFYING" | "IN_PROGRESS" | "COMPLETED" | "REJECTED";
  details: Record<string, unknown>;
  dueAt: string;
  resolutionNote?: string | null;
  overdue: boolean;
  createdAt: string;
};

/**
 * Log a request someone made to your support team (email, phone, chat).
 * ClearDP treats it like one filed in its portal: same deadlines, the
 * person is acknowledged, and your privacy team works it in the console.
 * details: CORRECTION needs { description }; NOMINATION needs
 * { nomineeName, nomineeContact } (+ optional relationship); ERASURE takes an
 * optional { reason }; ACCESS takes none.
 */
export async function logRightsRequest(userId: string, type: RightsType, details: Record<string, string>): Promise<RightsRequest> {
  const res = await call("/v1/rights-requests", {
    method: "POST",
    body: JSON.stringify({ externalId: userId, type, channel: "SUPPORT", details }),
  });
  if (!res.ok) await fail(res, "rights request");
  return res.json();
}

/** The person's rights requests, newest first, with their live status. */
export async function listRightsRequests(userId: string): Promise<RightsRequest[]> {
  const res = await call(`/v1/principals/${encodeURIComponent("ext:" + userId)}/rights-requests?limit=20`);
  if (res.status === 404) return [];
  if (!res.ok) await fail(res, "rights list");
  return (await res.json()).items;
}

/**
 * Verify a webhook: X-ClearDP-Signature is "t=<unix_ms>,v1=<hex>", where hex is
 * HMAC-SHA256(secret, t + "." + rawBody). Use the RAW body (before JSON.parse)
 * and refuse anything older than 5 minutes (replay).
 */
export function verifyWebhook(rawBody: string, header: string | null): boolean {
  const secret = process.env.CLEARDP_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() - t) > 5 * 60 * 1000) return false;
  const want = Buffer.from(createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex"));
  const got = Buffer.from(parts.v1 || "");
  return want.length === got.length && timingSafeEqual(want, got);
}

// ---- Children (under 18): a guardian must be verified before any consent ----

/**
 * Start verifying a child's parent or guardian. The answer's start.action is
 * REDIRECT (send the guardian to start.redirectUrl, e.g. DigiLocker) or COLLECT
 * (show the guardian a form, then call verifyGuardian). Until a guardian is
 * verified ClearDP refuses the child's "yes" to anything; "no" always works.
 * MANUAL_DECLARATION must be switched on by an Admin in the ClearDP console.
 */
export async function startGuardianLink(childId: string, guardianEmail: string, method = "MANUAL_DECLARATION") {
  const res = await call("/v1/guardian-links", {
    method: "POST",
    body: JSON.stringify({ child: { externalId: childId, isChild: true }, guardianContact: { email: guardianEmail }, verificationMethod: method }),
  });
  if (!res.ok) await fail(res, "guardian link");
  return res.json() as Promise<{ id: string; status: string; start: { action: "REDIRECT" | "COLLECT"; redirectUrl?: string } }>;
}

/** COLLECT step for a manual declaration: the guardian ticks the box and types their name. */
export async function verifyGuardian(linkId: string, guardianName: string) {
  const res = await call(`/v1/guardian-links/${encodeURIComponent(linkId)}/verify`, {
    method: "POST",
    body: JSON.stringify({ declaration: { accepted: true, guardianName } }),
  });
  if (!res.ok) await fail(res, "guardian verify");
  return res.json() as Promise<{ status: string }>;
}
