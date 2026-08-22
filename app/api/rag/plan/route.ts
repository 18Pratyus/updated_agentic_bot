export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.text !== "string") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await backendFetch("/rag/plan", {
      method: "POST",
      body: JSON.stringify({
        text: body.text,
        source_type: body.source_type ?? "pasted_text",
        chunk_size: body.chunk_size ?? null,
        chunk_overlap: body.chunk_overlap ?? null,
      }),
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
