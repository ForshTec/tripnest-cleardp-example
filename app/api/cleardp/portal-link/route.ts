import { NextResponse } from "next/server";
import { mintPortalLink } from "@/lib/cleardp";
import { getUser } from "@/lib/session";

// A one-time link into the ClearDP privacy portal, minted for the signed-in user.
// In the portal they can see and withdraw consents, download their data, and
// file access / correction / erasure / nomination requests or a grievance.
export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  try {
    const { url } = await mintPortalLink(user.id);
    return NextResponse.json({ url });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "portal unavailable" }, { status: 502 });
  }
}
