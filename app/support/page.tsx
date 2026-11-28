import Link from "next/link";
import { RequestList } from "@/components/RequestList";
import { RightsRequestForm } from "@/components/RightsRequestForm";
import { SupportForm } from "@/components/SupportForm";
import { listRightsRequests, type RightsRequest } from "@/lib/cleardp";
import { getUser } from "@/lib/session";

// Support desk. Privacy requests that reach us here are logged in ClearDP, so
// they run on the same deadlines as requests filed in the privacy portal.
export default async function SupportPage() {
  const user = await getUser();
  if (!user) return <p><Link href="/login?next=/support" className="font-semibold underline">Sign in</Link> to contact support.</p>;
  let requests: RightsRequest[] = [];
  let error = "";
  try {
    requests = await listRightsRequests(user.id);
  } catch {
    error = "Privacy requests are unavailable right now.";
  }
  const card = "rounded-2xl border border-slate-200 bg-white p-6";
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold">Support</h1>
      <section className={card}>
        <h2 className="mb-4 text-lg font-bold">A request about your data</h2>
        <RightsRequestForm />
      </section>
      <section className={card}>
        <h2 className="mb-3 text-lg font-bold">Your privacy requests</h2>
        {error ? <p className="text-sm text-red-600">{error}</p> : <RequestList items={requests} />}
      </section>
      <section className={card}>
        <h2 className="mb-4 text-lg font-bold">Anything else</h2>
        <SupportForm />
      </section>
    </div>
  );
}
