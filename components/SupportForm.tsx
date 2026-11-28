"use client";

import { useState } from "react";

export function SupportForm() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    setMsg(res.ok ? "Thanks, we will get back to you." : (await res.json()).error || "Something went wrong.");
    setBusy(false);
    if (res.ok) e.currentTarget.reset();
  }
  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-medium">
        Topic
        <select name="topic" className={field}>
          <option>Booking</option>
          <option>My account</option>
          <option>Other</option>
        </select>
      </label>
      <label className="block text-sm font-medium">
        Message
        <textarea name="message" required rows={4} className={field} />
      </label>
      <button disabled={busy} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Sending…" : "Send"}</button>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
    </form>
  );
}
