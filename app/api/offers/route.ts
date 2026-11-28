import { NextResponse } from "next/server";
import { read, update } from "@/lib/db";
import { getUser } from "@/lib/session";

// The signed-in user's offer-email subscription.
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const u = (await read()).users.find((x) => x.id === user.id);
  return NextResponse.json({ offers: u?.offers === true });
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const { offers } = await req.json();
  await update((d) => {
    const u = d.users.find((x) => x.id === user.id);
    if (u) u.offers = offers === true;
  });
  return NextResponse.json({ offers: offers === true });
}
