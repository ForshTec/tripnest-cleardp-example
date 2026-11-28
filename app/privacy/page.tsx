import Link from "next/link";
import { PortalButton, PreferencesButton } from "@/components/PrivacyButtons";
import { getPrincipal, type Principal, type StateEntry } from "@/lib/cleardp";
import { PURPOSES, PURPOSE_KEYS } from "@/lib/purposes";
import { getUser } from "@/lib/session";

const badge: Record<string, string> = {
  GRANTED: "bg-emerald-100 text-emerald-800",
  DENIED: "bg-slate-200 text-slate-700",
  WITHDRAWN: "bg-amber-100 text-amber-800",
  EXPIRED: "bg-red-100 text-red-700",
};

// Privacy centre: the signed-in user's consents, read live from ClearDP by our
// server, each with its receipt, plus the way into the ClearDP privacy portal.
export default async function PrivacyPage() {
  const user = await getUser();
  let state: StateEntry[] = [];
  let principal: Principal | null = null;
  let error = "";
  if (user) {
    try {
      const p = await getPrincipal(user.id);
      state = p?.state ?? [];
      principal = p?.principal ?? null;
    } catch {
      error = "ClearDP is unreachable right now.";
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold">Privacy centre</h1>
        <p className="mt-1 text-slate-600">You choose what TripNest may do with your data. Withdrawing is as easy as giving consent.</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Your consents</h2>
          <PreferencesButton className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50" />
        </div>
        {!user ? (
          <p className="mt-3 text-sm text-slate-600">
            Your choices on this device are in <b>Privacy preferences</b>. <Link href="/login?next=/privacy" className="underline">Sign in</Link> to see the consents on your account.
          </p>
        ) : error ? (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr><th className="py-2">Purpose</th><th>Status</th><th>Last changed</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {PURPOSE_KEYS.map((k) => {
                const s = state.find((e) => e.purposeKey === k);
                return (
                  <tr key={k} className="border-t border-slate-100">
                    <td className="py-2"><div className="font-medium">{PURPOSES[k].title}</div><div className="text-xs text-slate-500">{k}</div></td>
                    <td>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge[s?.status ?? "DENIED"]}`}>{s?.status ?? "NOT ASKED"}</span>
                      {s?.stale && <span className="ml-2 text-xs text-amber-700">wording changed: asked again</span>}
                    </td>
                    <td className="text-slate-500">{s ? new Date(s.updatedAt).toLocaleString("en-IN") : "-"}</td>
                    <td>{s?.lastArtifactId ? <Link href={`/privacy/receipt/${s.lastArtifactId}`} className="text-xs font-semibold underline">View</Link> : "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {principal?.isChild && (
          <p className={`mt-3 rounded-lg p-3 text-sm ${principal.guardianVerified ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
            Under 18: {principal.guardianVerified ? "a parent or guardian is verified." : <>a parent or guardian has not confirmed yet. <Link href="/guardian?next=/privacy" className="font-semibold underline">Ask them to confirm</Link>.</>}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Your rights</h2>
        <p className="mt-2 text-sm text-slate-700">
          See and download your data, ask us to correct or erase it, nominate someone to act for you, or raise a grievance.
        </p>
        <div className="mt-4">
          {user ? <PortalButton /> : <Link href="/login?next=/privacy" className="font-semibold underline">Sign in to open your privacy portal</Link>}
        </div>
      </section>
    </div>
  );
}
