"use client";

import { useState } from "react";

// Sign-in doubles as sign-up: name + work email, no password (demo).
export function LoginForm({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [child, setChild] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), email: f.get("email"), isChild: child, guardianEmail: child ? f.get("guardianEmail") : undefined }),
    });
    if (!res.ok) {
      setError((await res.json()).error || "Sign-in failed");
      setBusy(false);
      return;
    }
    // Full reload so the ClearDP SDK starts again, now linked to this account.
    // A child first goes to the guardian step: nothing that needs consent works before it.
    window.location.assign(child ? `/guardian?next=${encodeURIComponent(next)}` : next);
  }

  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <label className="block text-sm font-medium">
        Full name
        <input name="name" required className={field} />
      </label>
      <label className="block text-sm font-medium">
        Work email
        <input name="email" type="email" required className={field} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={child} onChange={(e) => setChild(e.target.checked)} className="mt-1" />
        <span>I am under 18. <span className="text-slate-500">A parent or guardian will need to agree first.</span></span>
      </label>
      {child && (
        <label className="block text-sm font-medium">
          Parent or guardian&apos;s email
          <input name="guardianEmail" type="email" required className={field} />
        </label>
      )}
      <button disabled={busy} className="w-full rounded-lg bg-orange-500 py-2 font-semibold text-white hover:bg-orange-400 disabled:opacity-50">
        {busy ? "Signing in…" : "Continue"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
