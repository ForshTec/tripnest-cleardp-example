import { NextResponse } from "next/server";
import { getPrincipal, mintPortalLink } from "@/lib/cleardp";
import { read, update } from "@/lib/db";
import { getUser } from "@/lib/session";

// The browser SDK can act for a signed-in user only with a portal token, which
// only the server (secret key) can mint. The page asks for one on each load.
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  try {
    const { token } = await mintPortalLink(user.id);
    // Remember ClearDP's id for this user once: erasure webhooks name only that id.
    if (!(await read()).users.find((u) => u.id === user.id)?.principalId) {
      const p = await getPrincipal(user.id).catch(() => null);
      if (p) await update((d) => { const u = d.users.find((x) => x.id === user.id); if (u) u.principalId = p.principal.id; });
    }
    return NextResponse.json({ externalId: user.id, portalToken: token });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "token unavailable" }, { status: 502 });
  }
}
