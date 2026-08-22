export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function GET() {
  try {
    return NextResponse.json(await backendFetch("/rag/status"));
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
