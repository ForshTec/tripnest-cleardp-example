import Link from "next/link";
import { GuardianForm } from "@/components/GuardianForm";
import { getPrincipal } from "@/lib/cleardp";
import { read } from "@/lib/db";
import { getUser } from "@/lib/session";

// Under the DPDP Act a child's consent counts only once a parent or guardian is
// verified. ClearDP enforces it; this page collects the guardian's confirmation.
export default async function GuardianPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const next = raw?.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const user = await getUser();
  if (!user) return <p>Please <Link href="/login?next=/guardian" className="underline">sign in</Link> first.</p>;
  const account = (await read()).users.find((u) => u.id === user.id);
  const verified = (await getPrincipal(user.id).catch(() => null))?.principal.guardianVerified === true;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Parent or guardian confirmation</h1>
        <p className="mt-1 text-slate-600">{user.name} is under 18, so a parent or guardian has to agree before we use anything that needs consent. Booking a trip does not need it.</p>
      </div>
      {!account?.isChild ? (
        <p className="rounded-xl bg-slate-100 p-4 text-sm">This account is not marked as under 18.</p>
      ) : verified ? (
        <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          A guardian is verified. Only purposes allowed for children are offered. <Link href={next} className="font-semibold underline">Continue</Link>
        </p>
      ) : (
        <GuardianForm guardianEmail={account.guardianEmail || ""} next={next} />
      )}
    </div>
  );
}
