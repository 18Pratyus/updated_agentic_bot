export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readRefreshToken, setAccessCookie } from "@/lib/auth/session-cookies";
import { rotateAccessToken } from "@/lib/business-logic/auth/rotate-refresh-token";

export async function POST() {
  const refreshToken = await readRefreshToken();
  if (!refreshToken) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }

  const newAccessToken = await rotateAccessToken(refreshToken);
  if (!newAccessToken) {
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  await setAccessCookie(newAccessToken);
  return NextResponse.json({ success: true });
}
