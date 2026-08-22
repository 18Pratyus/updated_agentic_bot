export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation/auth-schema";
import { registerUser, UserAlreadyExistsError } from "@/lib/business-logic/auth/register-user";
import { issueSession } from "@/lib/business-logic/auth/issue-session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    const user = registerUser(parsed.data);
    await issueSession(user, request.headers.get("user-agent") ?? undefined);
    return NextResponse.json({ userId: user.userId, username: user.username }, { status: 201 });
  } catch (error) {
    if (error instanceof UserAlreadyExistsError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Registration failed:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
