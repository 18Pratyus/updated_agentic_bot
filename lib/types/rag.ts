/**
 * Self-RAG types (point 9) — the user's own documents, turned into a private
 * knowledge base their assistant answers from.
 */

/**
 * Where a user's vectors live.
 *
 * `own_infra` is declared but not yet selectable: the UI shows it as a
 * disabled "coming soon" option. Naming it now means the enum, the API and the
 * database column already speak in these terms, so switching it on later is a
 * feature flag rather than a schema change.
 */
export type RagStorageMode = "platform" | "own_infra";

export type RagJobStatus =
  | "pending"
  | "extracting"
  | "chunking"
  | "embedding"
  | "completed"
  | "failed";

export type RagSourceType = "file_upload" | "pasted_text";

/**
 * What a build WOULD produce — returned before anything is created, so the
 * user can see and adjust it first.
 *
 * The min/max bounds come from the backend rather than being duplicated here.
 * They are the same numbers the backend clamps to, so a slider can never be
 * dragged to a value that would then be silently changed on submit.
 */
export type RagPlan = {
  charCount: number;
  wordCount: number;
  chunkSize: number;
  chunkSizeMin: number;
  chunkSizeMax: number;
  chunkOverlap: number;
  chunkOverlapMin: number;
  chunkOverlapMax: number;
  estimatedChunks: number;
  planName: string;
  maxChars: number;
  suggestedNamespace: string;
};

export type RagJob = {
  ragJobId: string;
  status: RagJobStatus | null;
  sourceType: RagSourceType | null;
  sourceFilename: string | null;
  charCount: number | null;
  wordCount: number | null;
  chunkSize: number | null;
  chunkOverlap: number | null;
  chunkCount: number | null;
  embeddedCount: number;
  progressPercent: number;
  namespace: string | null;
  estimatedCompletionAt: string | null;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
  isActive: boolean;
};

export type RagAgent = {
  ragAgentId: string;
  agentName: string;
  storageMode: RagStorageMode;
  namespace: string;
  embeddingModel: string;
  embeddingDimension: number;
  vectorCount: number;
  createdAt: string;
  lastUsedAt: string | null;
};

export type RagStatus = {
  hasKnowledgeBase: boolean;
  agent: RagAgent | null;
  activeJob: RagJob | null;
  jobs: RagJob[];
  suggestedNamespace: string;
};

/** Mirrors business_logic/rag/source_limits.py — kept in step by hand. */
export const MAX_PASTED_CHARS = 4_000;
export const MIN_PASTED_CHARS = 500;
export const ALLOWED_UPLOAD_EXTENSIONS = ".pdf,.txt";
