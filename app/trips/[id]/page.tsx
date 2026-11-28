import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/BookingForm";
import { RememberView } from "@/components/Personalised";
import { getUser } from "@/lib/session";
import { getTrip, inr } from "@/lib/trips";

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = getTrip(id);
  if (!trip) notFound();
  const user = await getUser();

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <RememberView tripId={trip.id} />
      <article>
        <div className={`h-48 rounded-3xl bg-gradient-to-br ${trip.gradient}`} />
        <h1 className="mt-6 text-3xl font-extrabold">{trip.title}</h1>
        <p className="text-slate-500">{trip.place} · {trip.days} days · {inr(trip.price)} per person</p>
        <p className="mt-4">{trip.summary}</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-slate-700">
          {trip.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
      </article>
      <div>
        {user ? (
          <BookingForm trip={trip} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Book this trip</h2>
            <p className="mt-2 text-sm text-slate-600">Sign in with your work email to book.</p>
            <Link href={`/login?next=/trips/${trip.id}`} className="mt-4 inline-block rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-400">
              Sign in to book
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
