"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { inr, type Trip } from "@/lib/trips";
import { Gate, useConsent } from "./ClearDP";

export function BookingForm({ trip }: { trip: Trip }) {
  const router = useRouter();
  const { grant } = useConsent();
  const [travellers, setTravellers] = useState(1);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(f), tripId: trip.id, travellers }),
    });
    const body = await res.json();
    if (!res.ok) {
      setNote(body.error || "Booking failed");
      setBusy(false);
      return;
    }
    router.push(`/my-trips?booked=${body.booking.id}${body.loyaltyDropped ? "&loyalty=dropped" : ""}`);
  }

  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-bold">Book this trip</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Start date
          <input name="startDate" type="date" required className={field} />
        </label>
        <label className="text-sm font-medium">
          Travellers
          <input type="number" min={1} max={50} value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} className={field} />
        </label>
        <label className="text-sm font-medium">
          Dietary preference
          <select name="dietary" className={field}>
            <option>Vegetarian</option>
            <option>Non-vegetarian</option>
            <option>Vegan</option>
            <option>Jain</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Emergency contact (phone)
          <input name="emergencyContact" required pattern="[0-9+ ]{8,15}" className={field} />
        </label>
      </div>
      {/* Shown only with "partner_sharing" consent; the server checks again. */}
      <div className="rounded-xl bg-slate-50 p-4">
        <span className="text-sm font-semibold">Earn airline &amp; hotel points</span>
        <Gate
          purpose="partner_sharing"
          fallback={
            <div className="mt-2 text-sm text-slate-600">
              We only send your loyalty number to partners if you allow it.
              <button type="button" onClick={() => grant(["partner_sharing"])} className="ml-2 font-semibold text-amber-700 underline">
                Allow partner sharing
              </button>
            </div>
          }
        >
          <label className="mt-2 block text-sm">
            Loyalty number (shared with the airline/hotel)
            <input name="loyaltyNumber" className={field} placeholder="e.g. AI-12345678" />
          </label>
        </Gate>
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-sm text-slate-600">
          Total <b className="text-lg text-slate-900">{inr(trip.price * travellers)}</b>
        </span>
        <button disabled={busy} className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-400 disabled:opacity-50">
          {busy ? "Booking…" : "Confirm booking"}
        </button>
      </div>
      {note && <p className="text-sm text-red-600">{note}</p>}
    </form>
  );
}
