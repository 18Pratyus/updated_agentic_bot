"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ContextUsage = {
  context_token_count: number;
  usage_percent: number;
  needs_compaction: boolean;
};

const STRATEGIES = [
  { id: "summarize_all", label: "Summarize everything" },
  { id: "keep_last_50pct", label: "Keep the newest half" },
  { id: "summarize_old60_keep_new40", label: "Summarize oldest 60%, keep newest 40%" },
] as const;

export function ContextUsageIndicator({
  conversationId,
  refreshKey,
}: {
  conversationId: string;
  refreshKey: number;
}) {
  const router = useRouter();
  const [usage, setUsage] = useState<ContextUsage | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCompacting, setIsCompacting] = useState(false);

  const loadUsage = useCallback(() => {
    fetch(`/api/conversations/${conversationId}/compact`)
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => body && setUsage(body))
      .catch(() => {});
  }, [conversationId]);

  // refreshKey changes on every new message, so the percentage tracks the
  // conversation growing rather than going stale after the first load.
  useEffect(loadUsage, [loadUsage, refreshKey]);

  async function runCompaction(strategy: string) {
    setIsCompacting(true);
    setIsMenuOpen(false);
    try {
      await fetch(`/api/conversations/${conversationId}/compact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategy, triggerType: "manual" }),
      });
      loadUsage();
      // Compaction rewrites which messages are in the active window, so pull
      // the server-rendered history again rather than guessing locally.
      router.refresh();
    } finally {
      setIsCompacting(false);
    }
  }

  if (!usage) return null;

  const percent = usage.usage_percent;
  // A real conversation sits well under 1% of a 128k window, where rounding to
  // a whole number reads as 0% and looks broken. One decimal below 1% shows
  // the indicator is live; past that the fraction is noise.
  const percentLabel = percent < 1 ? percent.toFixed(1) : Math.round(percent);

  return (
    <div className="relative py-1">
      <button
        type="button"
        onClick={() => setIsMenuOpen((prev) => !prev)}
        disabled={isCompacting}
        title={`${usage.context_token_count} tokens in context — click to compact`}
        className={`flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-surface-hover disabled:opacity-50 ${
          usage.needs_compaction ? "text-amber-600" : "text-muted"
        }`}
      >
        <span
          aria-hidden
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{
            background: `conic-gradient(currentColor ${percent * 3.6}deg, transparent 0deg)`,
            border: "1px solid currentColor",
          }}
        />
        {isCompacting ? "Compacting…" : `${percentLabel}% context`}
      </button>

      {isMenuOpen && (
        <div className="absolute bottom-full right-0 z-10 mb-1 w-64 overflow-hidden rounded-lg border border-border bg-background shadow-lg">
          <p className="border-b border-border px-3 py-2 text-[11px] font-medium text-muted">
            Compact this conversation
          </p>
          {STRATEGIES.map((strategy) => (
            <button
              key={strategy.id}
              type="button"
              onClick={() => runCompaction(strategy.id)}
              className="block w-full px-3 py-2 text-left text-xs text-foreground hover:bg-surface-hover"
            >
              {strategy.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
