export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function PATCH(request: Request, { params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.enabled !== "boolean") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await backendFetch(`/conversations/${conversationId}/agent-mode`, {
      method: "PATCH",
      body: JSON.stringify({ enabled: body.enabled }),
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
