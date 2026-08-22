export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function GET() {
  try {
    const result = await backendFetch("/settings/llm-provider");
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.provider !== "string") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await backendFetch("/settings/llm-provider", {
      method: "PUT",
      body: JSON.stringify({ provider: body.provider }),
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
