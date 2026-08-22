"use client";

import type { RagAgent, RagJob, RagPlan, RagStatus } from "@/lib/types/rag";

/**
 * Browser-side calls for Self-RAG. Every one goes through /api/rag/* on this
 * Next.js server, which attaches the user's access token and forwards to the
 * FastAPI backend — the backend is never reachable from the browser directly.
 */

type RawJob = {
  rag_job_id: string;
  status: RagJob["status"];
  source_type: RagJob["sourceType"];
  source_filename: string | null;
  char_count: number | null;
  word_count: number | null;
  chunk_size: number | null;
  chunk_overlap: number | null;
  chunk_count: number | null;
  embedded_count: number;
  progress_percent: number;
  pinecone_namespace: string | null;
  estimated_completion_at: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
  is_active: boolean;
};

type RawAgent = {
  rag_agent_id: string;
  agent_name: string;
  storage_mode: RagAgent["storageMode"];
  pinecone_namespace: string;
  embedding_model: string;
  embedding_dimension: number;
  vector_count: number;
  created_at: string;
  last_used_at: string | null;
};

function toJob(raw: RawJob): RagJob {
  return {
    ragJobId: raw.rag_job_id,
    status: raw.status,
    sourceType: raw.source_type,
    sourceFilename: raw.source_filename,
    charCount: raw.char_count,
    wordCount: raw.word_count,
    chunkSize: raw.chunk_size,
    chunkOverlap: raw.chunk_overlap,
    chunkCount: raw.chunk_count,
    embeddedCount: raw.embedded_count,
    progressPercent: raw.progress_percent,
    namespace: raw.pinecone_namespace,
    estimatedCompletionAt: raw.estimated_completion_at,
    errorMessage: raw.error_message,
    createdAt: raw.created_at,
    completedAt: raw.completed_at,
    isActive: raw.is_active,
  };
}

function toAgent(raw: RawAgent): RagAgent {
  return {
    ragAgentId: raw.rag_agent_id,
    agentName: raw.agent_name,
    storageMode: raw.storage_mode,
    namespace: raw.pinecone_namespace,
    embeddingModel: raw.embedding_model,
    embeddingDimension: raw.embedding_dimension,
    vectorCount: raw.vector_count,
    createdAt: raw.created_at,
    lastUsedAt: raw.last_used_at,
  };
}

async function readOrThrow(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    // The backend's messages here are written for people to read ("that's
    // 60,000 characters, over the 50,000 limit…"), so they are surfaced as-is
    // rather than replaced with a generic failure string.
    throw new Error(body.error ?? body.detail ?? "Something went wrong");
  }
  return body;
}

/**
 * What this text would produce. Costs nothing and creates nothing, so it is
 * safe to call on every change while the user adjusts the sliders.
 */
export async function planRag(input: {
  text: string;
  sourceType: "pasted_text" | "file_upload";
  chunkSize?: number;
  chunkOverlap?: number;
}): Promise<RagPlan> {
  const response = await fetch("/api/rag/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: input.text,
      source_type: input.sourceType,
      chunk_size: input.chunkSize ?? null,
      chunk_overlap: input.chunkOverlap ?? null,
    }),
  });

  const body = await readOrThrow(response);
  return {
    charCount: body.char_count,
    wordCount: body.word_count,
    chunkSize: body.chunk_size,
    chunkSizeMin: body.chunk_size_min,
    chunkSizeMax: body.chunk_size_max,
    chunkOverlap: body.chunk_overlap,
    chunkOverlapMin: body.chunk_overlap_min,
    chunkOverlapMax: body.chunk_overlap_max,
    estimatedChunks: body.estimated_chunks,
    planName: body.plan_name,
    maxChars: body.max_chars,
    suggestedNamespace: body.suggested_namespace,
  };
}

/**
 * Start a build. Returns as soon as the job is accepted — the work happens on
 * the server, and progress is read with getRagJob.
 */
export async function startRagBuild(input: {
  namespace: string;
  sourceType: "pasted_text" | "file_upload";
  conversationId?: string;
  pastedText?: string;
  file?: File;
  chunkSize: number;
  chunkOverlap: number;
}): Promise<{ ragJobId: string; estimatedChunks: number }> {
  // multipart, because this same endpoint carries a file. Pasted text goes
  // through it too so there is only one creation path to keep correct.
  const form = new FormData();
  form.set("namespace", input.namespace);
  form.set("source_type", input.sourceType);
  form.set("chunk_size", String(input.chunkSize));
  form.set("chunk_overlap", String(input.chunkOverlap));
  if (input.conversationId) form.set("conversation_id", input.conversationId);
  if (input.pastedText) form.set("pasted_text", input.pastedText);
  if (input.file) form.set("file", input.file);

  // No Content-Type header: the browser must set it itself so it can add the
  // multipart boundary. Setting it by hand produces a body the server cannot parse.
  const response = await fetch("/api/rag/jobs", { method: "POST", body: form });
  const body = await readOrThrow(response);
  return { ragJobId: body.rag_job_id, estimatedChunks: body.estimated_chunks };
}

export async function getRagStatus(): Promise<RagStatus> {
  const response = await fetch("/api/rag/status", { cache: "no-store" });
  const body = await readOrThrow(response);
  return {
    hasKnowledgeBase: body.has_knowledge_base,
    agent: body.agent ? toAgent(body.agent) : null,
    activeJob: body.active_job ? toJob(body.active_job) : null,
    jobs: (body.jobs ?? []).map(toJob),
    suggestedNamespace: body.suggested_namespace,
  };
}

export async function getRagJob(ragJobId: string): Promise<RagJob> {
  const response = await fetch(`/api/rag/jobs/${ragJobId}`, { cache: "no-store" });
  return toJob(await readOrThrow(response));
}
