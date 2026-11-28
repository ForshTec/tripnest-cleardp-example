"use client";

import { useState } from "react";

const LABELS = {
  ACCESS: "Send me a summary of my data",
  CORRECTION: "Correct my details",
  ERASURE: "Delete my data",
  NOMINATION: "Nominate someone to act for me",
} as const;
type T = keyof typeof LABELS;

export function RightsRequestForm() {
  const [type, setType] = useState<T>("ACCESS");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/rights-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, type }) });
    if (res.ok) return window.location.reload();
    setMsg((await res.json()).error || "Something went wrong.");
    setBusy(false);
  }
  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(LABELS) as T[]).map((t) => (
          <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm ${type === t ? "border-orange-400 bg-orange-50" : "border-slate-200"}`}>
            <input type="radio" name="t" checked={type === t} onChange={() => setType(t)} />
            {LABELS[t]}
          </label>
        ))}
      </fieldset>
      {type === "CORRECTION" && (
        <label className="block text-sm font-medium">What should we correct, and to what?<textarea name="description" required rows={3} className={field} /></label>
      )}
      {type === "ERASURE" && <label className="block text-sm font-medium">Reason (optional)<input name="reason" className={field} /></label>}
      {type === "NOMINATION" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Nominee name<input name="nomineeName" required className={field} /></label>
          <label className="block text-sm font-medium">Nominee email or phone<input name="nomineeContact" required className={field} /></label>
        </div>
      )}
      <button disabled={busy} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Sending…" : "Send privacy request"}</button>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </form>
  );
}
