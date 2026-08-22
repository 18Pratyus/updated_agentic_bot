"use client";

import { useEffect, useState } from "react";
import { getRagJob } from "@/lib/apis/rag-client";
import type { RagJob } from "@/lib/types/rag";

/** Polled while a build is running. Stops the moment it isn't. */
const POLL_INTERVAL_MS = 1_500;

const STEP_LABELS: Record<string, string> = {
  pending: "Queued",
  extracting: "Reading your document",
  chunking: "Splitting it into chunks",
  embedding: "Turning chunks into vectors",
  completed: "Ready",
  failed: "Failed",
};

/**
 * Live progress for one build.
 *
 * Polls rather than streams: a build is a handful of coarse steps over a minute
 * or two, so a request every 1.5s is cheaper in every sense than holding a
 * connection open — and it survives a page reload for free, which a stream does not.
 */
export function RagProgressCard({
  ragJobId,
  onFinished,
}: {
  ragJobId: string;
  onFinished: (job: RagJob) => void;
}) {
  const [job, setJob] = useState<RagJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const next = await getRagJob(ragJobId);
        if (cancelled) return;

        setJob(next);
        if (!next.isActive) {
          onFinished(next);
          return; // terminal state — stop polling
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Lost track of the build");
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    }

    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // onFinished is intentionally not a dependency: it is redefined on every
    // parent render, and including it would restart the poll loop each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ragJobId]);

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }
  if (!job) {
    return <p className="text-sm text-muted">Starting…</p>;
  }

  const label = STEP_LABELS[job.status ?? "pending"] ?? "Working";
  const percent = Math.max(3, job.progressPercent); // always show a sliver

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted">{job.progressPercent}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="text-xs text-muted">
        {job.sourceFilename}
        {job.chunkCount ? ` · ${job.chunkCount} chunks` : ""}
        {job.status === "embedding" ? " · this is the slow part" : ""}
      </p>

      {job.status === "failed" && job.errorMessage && (
        <p className="text-xs text-danger">{job.errorMessage}</p>
      )}
    </div>
  );
}
