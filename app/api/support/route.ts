import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { getUser } from "@/lib/session";

// A message to the support team, stored as a ticket.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { topic, message } = await req.json();
  if (typeof message !== "string" || !message.trim()) return NextResponse.json({ error: "Write a message." }, { status: 400 });
  await update((d) => {
    d.tickets.push({ id: "tk_" + randomUUID().slice(0, 8), userId: user.id, topic: String(topic || "Other").slice(0, 60), message: message.trim().slice(0, 2000), at: new Date().toISOString() });
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
