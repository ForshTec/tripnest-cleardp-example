import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { verifyWebhook } from "@/lib/cleardp";
import { update, type ErasureLog } from "@/lib/db";

// ClearDP → us. Every event is signed; verify first, answer 2xx fast, and make
// handling safe to run twice (ClearDP retries until it gets a 2xx).
//
// Action required on:
//   erasure.requested  delete the data each listed purpose produced for this person
//                      (reason WITHDRAWN / EXPIRED: those purposes; RIGHTS_REQUEST: everything)
//   principal.erased   final confirmation: make sure nothing personal is left
// Everything else is logged for the admin page.
export async function POST(req: Request) {
  const raw = await req.text(); // the raw body: the signature covers these exact bytes
  if (!verifyWebhook(raw, req.headers.get("x-cleardp-signature"))) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }
  const evt = JSON.parse(raw);
  const d = evt.data || {};
  const principalId: string = d.principalId || "";
  const externalId: string = d.externalId || ""; // present on rights and grievance events
  const purposes: string[] = Array.isArray(d.purposeKeys) ? d.purposeKeys : [];

  await update((db) => {
    if (db.events.some((e) => e.id === evt.id)) return; // a redelivery: already handled
    // An event naming both ids teaches us the mapping (e.g. rights.created).
    if (externalId && principalId) {
      const u = db.users.find((x) => x.id === externalId);
      if (u && !u.principalId) u.principalId = principalId;
    }
    const user = db.users.find((x) => (principalId && x.principalId === principalId) || (externalId && x.id === externalId));
    const what = d.purposeKey || purposes.join(", ") || d.type || d.status || "";
    db.events.unshift({ id: evt.id, type: evt.type, at: evt.createdAt, summary: [what, user?.email || externalId || principalId].filter(Boolean).join(" · ") });
    db.events.splice(200);

    if (evt.type !== "erasure.requested" && evt.type !== "principal.erased") return;
    const log: ErasureLog = { id: randomUUID().slice(0, 8), at: new Date().toISOString(), who: user?.email || principalId, reason: d.reason || evt.type, purposes, removed: [] };
    if (!user) {
      log.removed.push("nothing: we hold no account for this person");
    } else if (d.reason === "RIGHTS_REQUEST") {
      // A completed erasure request: delete the account and the personal parts of
      // every booking. The booking itself (trip, amount, date) stays, anonymous, for our accounts.
      const mine = db.bookings.filter((b) => b.userId === user.id);
      for (const b of mine) Object.assign(b, { userId: "erased", dietary: "", emergencyContact: "", loyaltyNumber: null });
      db.users = db.users.filter((x) => x !== user);
      log.removed.push("account (name, email)", `${mine.length} booking(s): dietary needs, emergency contact, loyalty number`);
    } else {
      // A consent withdrawn or expired: delete only what those purposes produced.
      if (purposes.includes("partner_sharing")) {
        const mine = db.bookings.filter((b) => b.userId === user.id && b.loyaltyNumber);
        for (const b of mine) b.loyaltyNumber = null;
        log.removed.push(`loyalty number on ${mine.length} booking(s)`);
      }
      if (purposes.includes("marketing")) log.removed.push("offer emails stop (the audience is checked live)");
      if (purposes.includes("personalisation")) log.removed.push("viewing history (kept only in the browser, deleted there)");
      if (purposes.includes("analytics")) log.removed.push("nothing: page views are not tied to the account");
      if (!log.removed.length) log.removed.push("nothing stored for these purposes");
    }
    db.erasures.unshift(log);
    db.erasures.splice(100);
  });
  return NextResponse.json({ ok: true });
}
