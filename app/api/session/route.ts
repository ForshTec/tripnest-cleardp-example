import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { clearUser, setUser, userIdFor } from "@/lib/session";

// Sign in (and sign up on first visit).
export async function POST(req: Request) {
  const { name, email, isChild, guardianEmail } = await req.json();
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter your name and a valid email." }, { status: 400 });
  }
  const child = isChild === true;
  if (child && (typeof guardianEmail !== "string" || !/^\S+@\S+\.\S+$/.test(guardianEmail))) {
    return NextResponse.json({ error: "Enter your parent or guardian's email." }, { status: 400 });
  }
  const user = { id: userIdFor(email), name: name.trim(), email: email.trim().toLowerCase() };
  await update((d) => {
    let u = d.users.find((x) => x.id === user.id);
    if (!u) d.users.push((u = { ...user, createdAt: new Date().toISOString() }));
    if (child) Object.assign(u, { isChild: true, guardianEmail: String(guardianEmail).trim().toLowerCase() });
  });
  await setUser(user);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearUser();
  return NextResponse.json({ ok: true });
}
