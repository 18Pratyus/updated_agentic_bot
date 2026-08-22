export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function GET(_request: Request, { params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  try {
    const result = await backendFetch(`/conversations/${conversationId}/context-usage`);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.strategy !== "string") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await backendFetch(`/conversations/${conversationId}/compact`, {
      method: "POST",
      body: JSON.stringify({ strategy: body.strategy, trigger_type: body.triggerType ?? "manual" }),
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
