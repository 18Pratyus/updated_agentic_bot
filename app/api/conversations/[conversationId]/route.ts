export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { backendFetch, BackendError } from "@/lib/apis/backend-client";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const { conversationId } = await params;
  try {
    await backendFetch(`/conversations/${conversationId}`, { method: "DELETE" });
    // 204 back to the browser too — the caller refreshes its list rather than
    // reading anything out of this response.
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof BackendError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Backend unavailable" }, { status: 502 });
  }
}
