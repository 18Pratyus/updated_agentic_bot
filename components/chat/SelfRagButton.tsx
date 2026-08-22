"use client";

/**
 * The entry point to Self-RAG, sitting next to the Agent Mode toggle.
 *
 * Carries a "New" badge because the feature is invisible otherwise — nothing
 * about a chat box suggests you can hand it your own documents. The badge is
 * what makes someone click once; the panel behind it is what explains the rest.
 */
export function SelfRagButton({
  onClick,
  hasKnowledgeBase,
  isBuilding,
}: {
  onClick: () => void;
  hasKnowledgeBase: boolean;
  isBuilding: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Teach the assistant from your own documents"
      className="flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
    >
      <span aria-hidden>✨</span>
      Self-RAG
      {isBuilding ? (
        <span className="flex items-center gap-1 rounded-full bg-surface-hover px-1.5 py-0.5 text-[10px] font-semibold text-muted">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          Building
        </span>
      ) : hasKnowledgeBase ? (
        <span className="rounded-full bg-surface-hover px-1.5 py-0.5 text-[10px] font-semibold text-muted">
          Ready
        </span>
      ) : (
        <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
          New
        </span>
      )}
    </button>
  );
}
