import { NextResponse } from "next/server";
import { check, validateTarget } from "@/lib/indexability";

// GET /api/check?url=https://bc-dashboard-9n1.pages.dev/
// Allowlisted hosts only (see lib/indexability.ts), so this can't be used as a proxy.
export async function GET(req: Request) {
  const target = validateTarget(new URL(req.url).searchParams.get("url"));
  if ("error" in target) return NextResponse.json({ error: target.error }, { status: 400 });
  try {
    const result = await check(target);
    return NextResponse.json(result, { headers: { "Cache-Control": "public, s-maxage=300" } });
  } catch (e) {
    const message = e instanceof Error && e.name === "TimeoutError" ? "Timed out after 6s" : "Fetch failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
