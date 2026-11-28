import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { clearUser, setUser, userIdFor } from "@/lib/session";

// Sign in (and sign up on first visit).
export async function POST(req: Request) {
  const { name, email } = await req.json();
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter your name and a valid email." }, { status: 400 });
  }
  const user = { id: userIdFor(email), name: name.trim(), email: email.trim().toLowerCase() };
  await update((d) => {
    if (!d.users.some((u) => u.id === user.id)) d.users.push({ ...user, createdAt: new Date().toISOString(), offers: false });
  });
  await setUser(user);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearUser();
  return NextResponse.json({ ok: true });
}
