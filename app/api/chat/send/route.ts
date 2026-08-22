export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body?.conversationId || typeof body.content !== "string") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await backendFetch("/chat/send", {
      method: "POST",
      body: JSON.stringify({
        conversation_id: body.conversationId,
        content: body.content,
        agent_mode_enabled: Boolean(body.agentModeEnabled),
        // Passed through as null when unset so the backend can tell
        // "switched off" from "didn't say" — they route differently.
        use_rag: typeof body.useRag === "boolean" ? body.useRag : null,
      }),
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("chat/send proxy failed:", error);
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
