"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { TRIPS, inr } from "@/lib/trips";
import { Gate, useConsent } from "./ClearDP";

const KEY = "tn_recent"; // trips this browser viewed, newest first

// On a trip page: remember the view ONLY if "personalisation" is granted.
export function RememberView({ tripId }: { tripId: string }) {
  const { ready, granted } = useConsent();
  const ok = ready && granted("personalisation");
  useEffect(() => {
    if (!ok) return;
    const recent: string[] = JSON.parse(localStorage.getItem(KEY) || "[]");
    localStorage.setItem(
      KEY,
      JSON.stringify(
        [tripId, ...recent.filter((r) => r !== tripId)].slice(0, 5),
      ),
    );
  }, [ok, tripId]);
  return null;
}

// Read the remembered views from localStorage (empty on the server).
const onStorage = (cb: () => void) => (
  window.addEventListener("storage", cb),
  () => window.removeEventListener("storage", cb)
);
const useRecent = (): string[] =>
  JSON.parse(
    useSyncExternalStore(
      onStorage,
      () => localStorage.getItem(KEY) || "[]",
      () => "[]",
    ),
  );

export function Recommendations() {
  const { ready, granted, grant } = useConsent();
  const allowed = ready && granted("personalisation");
  const stored = useRecent();
  const recent = allowed ? stored : [];

  // Withdrawn → delete what we stored, not just stop showing it.
  useEffect(() => {
    if (ready && !allowed) localStorage.removeItem(KEY);
  }, [ready, allowed]);

  const viewed = TRIPS.filter((t) => recent.includes(t.id));
  const themes = new Set(viewed.map((t) => t.theme));
  const picks = TRIPS.filter(
    (t) => !recent.includes(t.id) && themes.has(t.theme),
  ).slice(0, 3);
  const list = picks.length
    ? picks
    : TRIPS.filter((t) => !recent.includes(t.id)).slice(0, 3);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-bold">Recommended for you</h2>
      <Gate
        purpose="personalisation"
        fallback={
          <div className="mt-3 text-sm text-slate-600">
            <p>
              Allow personalised recommendations and we&apos;ll suggest trips
              like the ones you view.
            </p>
            <button
              onClick={() => grant(["personalisation"])}
              className="mt-3 rounded-lg bg-violet-600 px-3 py-1.5 font-semibold text-white hover:bg-violet-500"
            >
              Turn on recommendations
            </button>
          </div>
        }
      >
        <p className="mt-1 text-sm text-slate-500">
          {viewed.length
            ? `Because you looked at ${viewed.map((v) => v.title).join(", ")}`
            : "View a few trips and we'll tailor this list."}
        </p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {list.map((t) => (
            <li key={t.id}>
              <Link
                href={`/trips/${t.id}`}
                className="block rounded-xl border border-slate-200 p-3 hover:border-slate-400"
              >
                <div className="font-semibold">{t.title}</div>
                <div className="text-xs text-slate-500">
                  {t.theme} · {inr(t.price)}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Gate>
    </section>
  );
}

// Early-bird offer emails: a simple subscribe/unsubscribe stored on the account.
export function OffersOptIn() {
  const [state, setState] = useState<"unknown" | "on" | "off" | "signed-out">(
    "unknown",
  );
  useEffect(() => {
    fetch("/api/offers").then(async (r) =>
      setState(
        r.status === 401
          ? "signed-out"
          : (await r.json()).offers
            ? "on"
            : "off",
      ),
    );
  }, []);
  async function set(on: boolean) {
    const r = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offers: on }),
    });
    if (r.ok) setState(on ? "on" : "off");
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-bold">Early-bird offsite offers</h2>
      <p className="mt-1 text-sm text-slate-600">
        Hear about new destinations and early-bird prices first.
      </p>
      {state === "signed-out" && (
        <p className="mt-3 text-sm">
          <Link href="/login" className="underline">
            Sign in
          </Link>{" "}
          to subscribe.
        </p>
      )}
      {state === "off" && (
        <button
          onClick={() => set(true)}
          className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white"
        >
          Subscribe to offers
        </button>
      )}
      {state === "on" && (
        <p className="mt-3 text-sm text-emerald-700">
          Subscribed.{" "}
          <button onClick={() => set(false)} className="underline">
            Unsubscribe
          </button>
        </p>
      )}
    </section>
  );
}
