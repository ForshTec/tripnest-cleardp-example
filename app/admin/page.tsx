import { hasConsent } from "@/lib/cleardp";
import { read } from "@/lib/db";
import { getTrip, inr } from "@/lib/trips";

// The business side: traffic, bookings and the offer-email audience.
function lastSevenDays(): string[] {
  const now = Date.now();
  return [...Array(7)].map((_, i) => new Date(now - (6 - i) * 864e5).toISOString().slice(0, 10));
}

export default async function AdminPage() {
  const d = await read();
  const days = lastSevenDays();
  const perDay = days.map((day) => d.pageviews.filter((p) => p.at.startsWith(day)).length);
  const max = Math.max(1, ...perDay);
  const top = Object.entries(d.pageviews.reduce<Record<string, number>>((m, p) => ((m[p.path] = (m[p.path] || 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const revenue = d.bookings.reduce((s, b) => s + b.total, 0);
  const byTrip = Object.entries(d.bookings.reduce<Record<string, number>>((m, b) => ((m[b.tripId] = (m[b.tripId] || 0) + 1), m), {}));
  // Who may get offer emails: asked of ClearDP NOW, not read from a stored flag.
  const checks = await Promise.all(d.users.map(async (u) => ({ u, ok: await hasConsent(u.id, "marketing").catch(() => false) })));
  const audience = checks.filter((c) => c.ok).map((c) => c.u);

  const card = "rounded-2xl border border-slate-200 bg-white p-5";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Admin</h1>
        <p className="text-sm text-slate-500">Page views come only from visitors who granted <code>analytics</code>.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["Page views", d.pageviews.length],
          ["Consenting visitors", new Set(d.pageviews.map((p) => p.visitor)).size],
          ["Bookings", d.bookings.length],
          ["Revenue", inr(revenue)],
        ].map(([k, v]) => (
          <div key={k} className={card}>
            <div className="text-xs font-semibold uppercase text-slate-500">{k}</div>
            <div className="mt-1 text-2xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-bold">Page views, last 7 days</h2>
          <div className="mt-4 flex h-32 items-end gap-2">
            {perDay.map((n, i) => (
              <div key={days[i]} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-slate-500">{n}</span>
                <div className="w-full rounded-t bg-orange-400" style={{ height: `${(n / max) * 100}%`, minHeight: 2 }} />
                <span className="text-[10px] text-slate-400">{days[i].slice(5)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="font-bold">Top pages</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {top.length ? top.map(([p, n]) => <li key={p} className="flex justify-between"><code>{p}</code><span>{n}</span></li>) : <li className="text-slate-500">No page views yet.</li>}
          </ul>
        </section>
        <section className={card}>
          <h2 className="font-bold">Bookings by trip</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {byTrip.length ? byTrip.map(([t, n]) => <li key={t} className="flex justify-between"><span>{getTrip(t)?.title ?? t}</span><span>{n}</span></li>) : <li className="text-slate-500">No bookings yet.</li>}
          </ul>
        </section>
        <section className={card}>
          <h2 className="font-bold">Offer email audience</h2>
          <p className="text-xs text-slate-500">Checked live with ClearDP (purpose <code>marketing</code>).</p>
          <ul className="mt-3 space-y-1 text-sm">
            {audience.length ? audience.map((u) => <li key={u.id}>{u.name} <span className="text-slate-400">({u.email})</span></li>) : <li className="text-slate-500">Nobody has subscribed.</li>}
          </ul>
        </section>
      </div>
      <section className={card}>
        <h2 className="font-bold">Erasure log</h2>
        <p className="text-xs text-slate-500">What we deleted when ClearDP sent <code>erasure.requested</code> or <code>principal.erased</code>.</p>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {d.erasures.length ? d.erasures.slice(0, 15).map((e) => (
            <li key={e.id} className="py-2">
              <div className="flex flex-wrap justify-between gap-2">
                <span><b>{e.who}</b> <span className="text-slate-500">· {e.reason}{e.purposes.length ? ` (${e.purposes.join(", ")})` : ""}</span></span>
                <span className="text-xs text-slate-400">{new Date(e.at).toLocaleString("en-IN")}</span>
              </div>
              <div className="text-slate-600">Deleted: {e.removed.join("; ")}</div>
            </li>
          )) : <li className="py-2 text-slate-500">Nothing erased yet.</li>}
        </ul>
      </section>

      <section className={card}>
        <h2 className="font-bold">ClearDP events (webhook)</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {d.events.length ? d.events.slice(0, 25).map((e) => (
            <li key={e.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span><code className="font-semibold">{e.type}</code> <span className="text-slate-500">{e.summary}</span></span>
              <span className="text-xs text-slate-400">{new Date(e.at).toLocaleString("en-IN")}</span>
            </li>
          )) : <li className="py-2 text-slate-500">No events yet. Add the webhook endpoint in the ClearDP console.</li>}
        </ul>
      </section>

      <section className={card}>
        <h2 className="font-bold">Support tickets</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {d.tickets.length ? d.tickets.slice(-20).reverse().map((t) => (
            <li key={t.id} className="py-2"><b>{t.topic}</b> <span className="text-slate-500">{t.message}</span></li>
          )) : <li className="py-2 text-slate-500">No tickets yet.</li>}
        </ul>
      </section>
    </div>
  );
}
