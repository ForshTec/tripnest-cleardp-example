import Link from "next/link";
import { OffersOptIn, Recommendations } from "@/components/Personalised";
import { TRIPS, inr } from "@/lib/trips";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-orange-500 to-pink-600 p-8 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Team offsites, sorted</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Plan the next office trip in minutes</h1>
        <p className="mt-3 max-w-xl text-white/90">
          Handpicked offsites across India, booked for the whole team.
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">All offsites</h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRIPS.map((t) => (
            <li key={t.id}>
              <Link href={`/trips/${t.id}`} className="block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg">
                <div className={`h-28 bg-gradient-to-br ${t.gradient} p-4 text-white`}>
                  <span className="rounded-full bg-black/20 px-2 py-0.5 text-xs font-semibold">{t.theme}</span>
                </div>
                <div className="p-4">
                  <div className="font-bold">{t.title}</div>
                  <div className="text-sm text-slate-500">{t.place} · {t.days} days</div>
                  <div className="mt-2 font-semibold">{inr(t.price)} <span className="text-xs font-normal text-slate-500">/ person</span></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Recommendations />
      <OffersOptIn />
    </div>
  );
}
