"use client";

/**
 * A live look at what the agent's browser is doing, while it is still doing it.
 *
 * The finished screenshots only arrive when the whole task ends, which can be a
 * minute later. Until then the user has no evidence anything is happening at
 * all — and a minute of nothing reads as a hang, not as work.
 *
 * Polls rather than subscribes. The browser runs in a subprocess with no
 * channel back to this page, so there is nothing to subscribe to; the server
 * keeps one file current and this asks for it every couple of seconds.
 */

import { useEffect, useState } from "react";

const POLL_MS = 2000;

type LiveState = {
  url: string;
  title: string;
  action: string | null;
  captured_at: number;
};

export function LiveBrowserView() {
  const [state, setState] = useState<LiveState | null>(null);

  useEffect(() => {
    // Guards against a slow response landing after the task finished and this
    // component unmounted, which would set state on a dead component.
    let cancelled = false;

    async function poll() {
      try {
        const response = await fetch("/api/mcp/live-view", { cache: "no-store" });
        // 204 = nothing captured yet. Keep whatever is already shown rather
        // than blanking a frame the user is looking at.
        if (cancelled || response.status === 204 || !response.ok) return;
        const body = (await response.json()) as LiveState;
        if (!cancelled) setState(body);
      } catch {
        // A failed poll is not worth surfacing — the next one is 2s away, and
        // the typing indicator above already says work is in progress.
      }
    }

    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  if (!state) return null;

  let host = state.url;
  try {
    host = new URL(state.url).host;
  } catch {
    // Not a parseable URL (about:blank, a data: URL) — show it as-is.
  }

  return (
    <div className="flex max-w-md flex-col gap-2 self-start rounded-xl border border-border bg-surface p-2.5">
      <div className="flex items-center gap-2 px-0.5">
        <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-accent" aria-hidden />
        <span className="truncate text-xs font-medium text-foreground">
          {state.action ?? "Working"} · {host}
        </span>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element --
          plain img on purpose: next/image caches and optimizes by URL, but this
          URL is fixed while its content keeps changing, which is exactly the
          case its caching breaks. The captured_at query param is what forces
          each new frame to actually be re-fetched. */}
      <img
        src={`/api/mcp/live-view/frame?t=${state.captured_at}`}
        alt={state.title || "What the agent is looking at"}
        className="w-full rounded-lg border border-border"
      />
    </div>
  );
}
