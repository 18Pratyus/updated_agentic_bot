export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readAccessToken } from "@/lib/auth/session-cookies";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://localhost:8000";

/**
 * Starting a build carries a file, so this route does NOT use backendFetch:
 * that helper sets Content-Type: application/json, which would destroy the
 * multipart boundary the browser generated.
 *
 * The incoming FormData is forwarded as-is. Re-reading and rebuilding it here
 * would mean buffering an entire upload in this process for no reason — the
 * only thing this layer adds is the access token.
 */
export async function POST(request: Request) {
  const token = await readAccessToken();

  try {
    const response = await fetch(`${BACKEND_API_URL}/rag/jobs`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: await request.formData(),
      cache: "no-store",
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(
        { error: body.detail ?? "Could not start the build" },
        { status: response.status }
      );
    }
    return NextResponse.json(body, { status: 202 });
  } catch (error) {
    console.error("rag/jobs proxy failed:", error);
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
