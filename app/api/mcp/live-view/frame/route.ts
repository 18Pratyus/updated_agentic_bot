export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readAccessToken } from "@/lib/auth/session-cookies";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://localhost:8000";

/** The live frame image itself. See ../route.ts for why this proxy exists. */
export async function GET() {
  const token = await readAccessToken();
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const response = await fetch(`${BACKEND_API_URL}/mcp/live-view/frame`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);

  if (!response?.ok) {
    return NextResponse.json({ error: "No live frame" }, { status: 404 });
  }

  return new NextResponse(response.body, {
    headers: {
      "Content-Type": "image/png",
      // Overwritten in place, so it must never be cached — unlike the proof
      // screenshots, whose filenames are unique and content immutable.
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
