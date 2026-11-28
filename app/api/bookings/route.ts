import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getTrip } from "@/lib/trips";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in to book." }, { status: 401 });

  const b = await req.json();
  const trip = getTrip(String(b.tripId));
  const travellers = Math.max(1, Math.min(50, Number(b.travellers) || 1));
  if (!trip || !b.startDate || !b.emergencyContact) {
    return NextResponse.json({ error: "Fill in all booking details." }, { status: 400 });
  }

  const booking = {
    id: "bk_" + randomUUID().slice(0, 8),
    userId: user.id,
    tripId: trip.id,
    travellers,
    startDate: String(b.startDate),
    dietary: String(b.dietary || ""),
    emergencyContact: String(b.emergencyContact).slice(0, 20),
    loyaltyNumber: b.loyaltyNumber ? String(b.loyaltyNumber).slice(0, 40) : null,
    total: trip.price * travellers,
    createdAt: new Date().toISOString(),
  };
  await update((d) => {
    d.bookings.push(booking);
  });
  return NextResponse.json({ booking }, { status: 201 });
}
