import { update } from "@/lib/db";

// Page-view beacon from public/tracker.js.
export async function POST(req: Request) {
  const { path, visitor } = JSON.parse(await req.text());
  if (typeof path === "string" && typeof visitor === "string") {
    await update((d) => {
      d.pageviews.push({ path: path.slice(0, 200), visitor: visitor.slice(0, 64), at: new Date().toISOString() });
      if (d.pageviews.length > 20000) d.pageviews.splice(0, d.pageviews.length - 20000);
    });
  }
  return new Response(null, { status: 204 });
}
