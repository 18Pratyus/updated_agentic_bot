export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { readRefreshToken } from "@/lib/auth/session-cookies";
import { revokeSession } from "@/lib/business-logic/auth/revoke-session";

export async function POST() {
  const refreshToken = await readRefreshToken();
  await revokeSession(refreshToken);
  return NextResponse.json({ success: true });
}
