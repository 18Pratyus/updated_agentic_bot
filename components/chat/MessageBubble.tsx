"use client";

import { useState } from "react";
import type { ChatMessage } from "@/lib/types/chat";

export function MessageBubble({
  message,
  onEdit,
  disabled,
}: {
  message: ChatMessage;
  onEdit?: (messageId: string, newContent: string) => void;
  disabled?: boolean;
}) {
  const isHuman = message.role === "human";
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const screenshots = message.screenshots ?? [];

  // Only human messages are editable (point 6) — editing an assistant reply
  // isn't a thing; you re-run it by editing the message above it.
  const canEdit = isHuman && Boolean(onEdit) && !disabled;

  function handleSubmit() {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === message.content) {
      setIsEditing(false);
      setDraft(message.content);
      return;
    }
    onEdit?.(message.messageId, trimmed);
    setIsEditing(false);
  }

  function handleCancel() {
    setIsEditing(false);
    setDraft(message.content);
  }

  if (isEditing) {
    return (
      <div className="flex justify-end">
        <div className="flex w-full max-w-[70ch] flex-col gap-2 rounded-2xl border border-border bg-background p-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
              if (e.key === "Escape") handleCancel();
            }}
            autoFocus
            rows={3}
            className="resize-none bg-transparent text-sm text-foreground outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted hover:bg-surface-hover"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground hover:opacity-90"
            >
              Save &amp; resend
            </button>
          </div>
          <p className="text-right text-[11px] text-muted">
            Replies after this point will be replaced.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`group flex items-center gap-2 ${isHuman ? "justify-end" : "justify-start"}`}>
      {canEdit && (
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          aria-label="Edit message"
          className="rounded-md px-2 py-1 text-xs text-muted opacity-0 transition-opacity hover:bg-surface-hover hover:text-foreground group-hover:opacity-100"
        >
          Edit
        </button>
      )}
      <div className="flex max-w-[70ch] flex-col gap-2">
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isHuman ? "bg-accent text-accent-foreground" : "bg-surface text-foreground"
          }`}
        >
          {message.content}
          {message.isEdited && (
            <span className="ml-2 text-[11px] opacity-60">(edited)</span>
          )}
        </div>

        {/* Says where the answer came from. Without this a person cannot tell a
            reply grounded in their own documents from the model talking, which
            is the one thing Self-RAG exists to make trustworthy. */}
        {message.usedKnowledgeBase && (
          <span className="flex w-fit items-center gap-1 rounded-full bg-surface-hover px-2 py-0.5 text-[11px] font-medium text-muted">
            <span aria-hidden>✨</span>
            Answered from your documents
          </span>
        )}

        {/* Proof the agent captured while doing the work, in the order taken.
            Served through /api/mcp/screenshots/<name>, which attaches the auth
            header an <img> cannot send for itself. */}
        {screenshots.map((filename, index) => (
          <a
            key={filename}
            href={`/api/mcp/screenshots/${filename}`}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-xl border border-border transition-opacity hover:opacity-90"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/mcp/screenshots/${filename}`}
              alt={
                screenshots.length > 1
                  ? `Screenshot ${index + 1} of ${screenshots.length}`
                  : "Screenshot taken by the agent"
              }
              className="block w-full"
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
