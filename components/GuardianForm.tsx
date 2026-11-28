"use client";

import { useState } from "react";

export function GuardianForm({ guardianEmail, next }: { guardianEmail: string; next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/guardian", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guardianName: f.get("guardianName"), accepted: f.get("accepted") === "on" }),
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error || "Could not confirm.");
      setBusy(false);
      return;
    }
    // Full reload so the SDK re-reads the guardian status and unlocks the banner.
    window.location.assign(body.redirectUrl || next);
  }
  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <p className="text-sm text-slate-600">For the parent or guardian ({guardianEmail}):</p>
      <label className="block text-sm font-medium">
        Your full name
        <input name="guardianName" required className={field} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="accepted" required className="mt-1" />
        <span>I am this traveller&apos;s parent or legal guardian, and I agree to them choosing what TripNest may do with their data.</span>
      </label>
      <button disabled={busy} className="w-full rounded-lg bg-orange-500 py-2 font-semibold text-white hover:bg-orange-400 disabled:opacity-50">
        {busy ? "Confirming…" : "Confirm as guardian"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
