import Link from "next/link";
import { notFound } from "next/navigation";
import { getArtifact, getPrincipal } from "@/lib/cleardp";
import { PURPOSES, type PurposeKey } from "@/lib/purposes";
import { getUser } from "@/lib/session";

// A consent receipt: the record behind one choice (GET /v1/artifacts/{id}).
// Records are append-only and hash-chained; chainOk says ClearDP checked this
// one against its neighbour. Only the signed-in user's own receipts are shown.
export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return <p><Link href="/login?next=/privacy" className="underline">Sign in</Link> to see your receipts.</p>;
  const [artifact, me] = await Promise.all([getArtifact(id).catch(() => null), getPrincipal(user.id).catch(() => null)]);
  // Only the traveller's own receipts.
  if (!artifact || !me || artifact.principalId !== me.principal.id) notFound();

  const rows: [string, React.ReactNode][] = [
    ["Purpose", `${PURPOSES[artifact.purposeKey as PurposeKey]?.title ?? artifact.purposeKey} (v${artifact.purposeVersion})`],
    ["Decision", artifact.action],
    ["When", new Date(artifact.occurredAt).toLocaleString("en-IN")],
    ["How", `${artifact.method.toLowerCase()}, in ${artifact.language === "hi" ? "Hindi" : artifact.language === "en" ? "English" : artifact.language}`],
    ["Notice version", <code key="n">{artifact.noticeVersionId}</code>],
    ["Receipt id", <code key="i">{artifact.id}</code>],
    ["Position in chain", `#${artifact.seq}`],
    ["Hash", <code key="h" className="break-all">{artifact.hash}</code>],
    ["Previous hash", <code key="p" className="break-all">{artifact.prevHash}</code>],
  ];
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/privacy" className="text-sm underline">← Privacy centre</Link>
        <h1 className="mt-2 text-2xl font-extrabold">Consent receipt</h1>
      </div>
      <div className={`rounded-xl p-4 text-sm font-semibold ${artifact.chainOk ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
        {artifact.chainOk ? "✓ Verified by ClearDP: this record has not been altered and is linked to the one before it." : "✗ ClearDP could not verify this record's chain link."}
      </div>
      <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-3">
            <dt className="text-slate-500">{k}</dt>
            <dd className="sm:col-span-2">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
