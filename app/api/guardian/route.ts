import { NextResponse } from "next/server";
import { startGuardianLink, verifyGuardian } from "@/lib/cleardp";
import { read } from "@/lib/db";
import { getUser } from "@/lib/session";

// The parent or guardian confirms (typed name + declaration). In a real product
// send the guardian a link to this step instead of asking on the child's device.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const account = (await read()).users.find((u) => u.id === user.id);
  if (!account?.isChild || !account.guardianEmail) return NextResponse.json({ error: "This account is not marked as under 18." }, { status: 400 });
  const { guardianName, accepted } = await req.json();
  if (accepted !== true || typeof guardianName !== "string" || !guardianName.trim()) {
    return NextResponse.json({ error: "Type your full name and tick the box." }, { status: 400 });
  }
  try {
    const link = await startGuardianLink(account.id, account.guardianEmail);
    // DigiLocker and similar methods redirect the guardian instead of collecting an answer here.
    if (link.start.action === "REDIRECT") return NextResponse.json({ redirectUrl: link.start.redirectUrl });
    return NextResponse.json(await verifyGuardian(link.id, guardianName.trim().slice(0, 200)));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not record the guardian's confirmation." }, { status: 502 });
  }
}
