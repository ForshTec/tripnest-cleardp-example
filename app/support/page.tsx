import Link from "next/link";
import { SupportForm } from "@/components/SupportForm";
import { getUser } from "@/lib/session";

export default async function SupportPage() {
  const user = await getUser();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold">Support</h1>
      {user ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6"><SupportForm /></section>
      ) : (
        <p><Link href="/login?next=/support" className="font-semibold underline">Sign in</Link> to contact support.</p>
      )}
    </div>
  );
}
