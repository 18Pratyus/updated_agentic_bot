export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/auth-schema";
import { authenticateUser } from "@/lib/business-logic/auth/authenticate-user";
import { issueSession } from "@/lib/business-logic/auth/issue-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const user = authenticateUser(parsed.data);
  if (!user) {
    return NextResponse.json({ error: "Invalid username/email or password" }, { status: 401 });
  }

  await issueSession(user, request.headers.get("user-agent") ?? undefined);
  return NextResponse.json({ userId: user.userId, username: user.username });
}
