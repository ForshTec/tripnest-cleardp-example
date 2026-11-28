import Link from "next/link";
import { redirect } from "next/navigation";
import { read } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getTrip, inr } from "@/lib/trips";

export default async function MyTrips({ searchParams }: { searchParams: Promise<{ booked?: string; loyalty?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/my-trips");
  const { booked, loyalty } = await searchParams;
  const bookings = (await read()).bookings.filter((b) => b.userId === user.id).reverse();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">My trips</h1>
      {booked && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          Booking {booked} confirmed.
          {loyalty === "dropped" && " Your loyalty number was not saved: partner sharing is not allowed for your account."}
        </div>
      )}
      {bookings.length === 0 ? (
        <p className="text-slate-500">No trips yet. <Link href="/" className="underline">Find an offsite</Link>.</p>
      ) : (
        <ul className="space-y-3">
          {bookings.map((b) => {
            const t = getTrip(b.tripId);
            return (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="font-semibold">{t?.title ?? b.tripId}</div>
                  <div className="text-sm text-slate-500">
                    {b.startDate} · {b.travellers} traveller{b.travellers > 1 ? "s" : ""} · {b.dietary}
                    {b.loyaltyNumber && ` · loyalty ${b.loyaltyNumber}`}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{inr(b.total)}</div>
                  <div className="text-xs text-slate-400">{b.id}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
