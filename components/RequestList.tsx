import type { RightsRequest } from "@/lib/cleardp";

const tone: Record<string, string> = {
  NEW: "bg-sky-100 text-sky-800",
  VERIFYING: "bg-violet-100 text-violet-800",
  IN_PROGRESS: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-700",
};

// The person's privacy requests with their live status from ClearDP.
export function RequestList({ items }: { items: RightsRequest[] }) {
  if (!items.length) return <p className="text-sm text-slate-500">No requests yet.</p>;
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr><th className="py-2">Request</th><th>Status</th><th>Reply due</th></tr>
      </thead>
      <tbody>
        {items.map((r) => (
          <tr key={r.id} className="border-t border-slate-100 align-top">
            <td className="py-2">
              <div className="font-medium capitalize">{r.type.toLowerCase()}</div>
              {r.resolutionNote && <div className="mt-1 text-xs text-slate-600">“{r.resolutionNote}”</div>}
            </td>
            <td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone[r.status]}`}>{r.status.replace("_", " ")}</span></td>
            <td className="text-slate-500">{["COMPLETED", "REJECTED"].includes(r.status) ? "-" : new Date(r.dueAt).toLocaleDateString("en-IN")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
