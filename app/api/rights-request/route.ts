import { NextResponse } from "next/server";
import { logRightsRequest, type RightsType } from "@/lib/cleardp";
import { getUser } from "@/lib/session";

// A privacy request sent to our support desk, logged in ClearDP (secret key).
const TYPES: RightsType[] = ["ACCESS", "CORRECTION", "ERASURE", "NOMINATION"];

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const b = await req.json();
  const type = TYPES.find((t) => t === b.type);
  if (!type) return NextResponse.json({ error: "Pick what you need." }, { status: 400 });

  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const details: Record<string, string> = {};
  if (type === "CORRECTION") details.description = text(b.description, 2000);
  if (type === "ERASURE" && text(b.reason, 500)) details.reason = text(b.reason, 500);
  if (type === "NOMINATION") {
    details.nomineeName = text(b.nomineeName, 200);
    details.nomineeContact = text(b.nomineeContact, 320);
  }
  if ((type === "CORRECTION" && !details.description) || (type === "NOMINATION" && (!details.nomineeName || !details.nomineeContact))) {
    return NextResponse.json({ error: "Fill in the details for this request." }, { status: 400 });
  }
  try {
    const r = await logRightsRequest(user.id, type, details);
    return NextResponse.json({ id: r.id, status: r.status }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not log the request." }, { status: 502 });
  }
}
