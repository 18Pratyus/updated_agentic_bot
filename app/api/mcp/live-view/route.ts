export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readAccessToken } from "@/lib/auth/session-cookies";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://localhost:8000";

/**
 * What the browser is looking at right now, polled while a task runs.
 *
 * Same reason as the screenshots proxy: the backend route is bearer-token
 * authenticated, and the token lives in an httpOnly cookie only server code
 * can read.
 *
 * 204 (no frame yet) is passed straight through rather than treated as an
 * error — it is the normal state before the agent has opened anything.
 */
export async function GET() {
  const token = await readAccessToken();
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const response = await fetch(`${BACKEND_API_URL}/mcp/live-view`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);

  if (!response) {
    return new NextResponse(null, { status: 204 });
  }
  if (response.status === 204 || !response.ok) {
    return new NextResponse(null, { status: 204 });
  }

  const body = await response.json().catch(() => null);
  if (body === null) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
