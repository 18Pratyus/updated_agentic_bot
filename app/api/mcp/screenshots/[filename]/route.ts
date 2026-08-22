export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readAccessToken } from "@/lib/auth/session-cookies";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://localhost:8000";

// Must match the backend's own check (business_logic/mcp/extract_screenshot.py).
// Validated here too so a bad name never reaches the backend at all.
const SCREENSHOT_NAME = /^proof-\d{8}-\d{6}-\d{3}\.png$/;

/**
 * Streams one screenshot from the backend to the browser.
 *
 * This proxy is not optional. The backend's /mcp/screenshots route is
 * authenticated with a bearer token, and an <img src> cannot send an
 * Authorization header — the browser just issues a plain GET. The access token
 * lives in an httpOnly cookie that only server code can read, so the request
 * has to pass through here to have the header attached.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!SCREENSHOT_NAME.test(filename)) {
    return NextResponse.json({ error: "Invalid screenshot name" }, { status: 400 });
  }

  const token = await readAccessToken();
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const response = await fetch(`${BACKEND_API_URL}/mcp/screenshots/${filename}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);

  if (!response?.ok) {
    return NextResponse.json(
      { error: "Screenshot not found" },
      { status: response?.status ?? 502 }
    );
  }

  // Streamed rather than buffered — a full-page screenshot can be several MB.
  return new NextResponse(response.body, {
    headers: {
      "Content-Type": "image/png",
      // Each filename is unique and its content never changes, so it is safe
      // to cache hard. This stops re-rendering the chat re-fetching every image.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
