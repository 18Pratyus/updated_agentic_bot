"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Conversation } from "@/lib/types/chat";

export function ConversationListItem({
  conversation,
  isActive,
}: {
  conversation: Conversation;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  // Two-step, in place. A browser confirm() dialog for something this small is
  // heavier than the action itself, and this keeps the question next to the
  // chat it is about.
  const [isConfirming, setIsConfirming] = useState(false);

  async function remove() {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/conversations/${conversation.conversationId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setIsDeleting(false);
        setIsConfirming(false);
        return;
      }
      // Deleting the chat you are reading would leave you on a page whose
      // conversation no longer exists, so move away first, then refresh the
      // server-rendered sidebar. Deleting any other chat only needs the refresh.
      if (isActive) {
        router.push("/chat");
      }
      router.refresh();
    } catch {
      setIsDeleting(false);
      setIsConfirming(false);
    }
  }

  return (
    <div
      className={`group flex items-center rounded-lg pr-1 transition-colors ${
        isActive ? "bg-surface-hover" : "hover:bg-surface-hover"
      } ${isDeleting ? "opacity-50" : ""}`}
    >
      <Link
        href={`/chat/${conversation.conversationId}`}
        className={`min-w-0 flex-1 truncate px-3 py-2 text-sm transition-colors ${
          isActive ? "font-medium text-foreground" : "text-muted group-hover:text-foreground"
        }`}
      >
        {conversation.title}
      </Link>

      {isConfirming ? (
        <span className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={remove}
            disabled={isDeleting}
            title="Delete this chat permanently"
            className="rounded px-1.5 py-1 text-[11px] font-semibold text-danger transition-colors hover:bg-danger/10"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setIsConfirming(false)}
            disabled={isDeleting}
            className="rounded px-1.5 py-1 text-[11px] text-muted transition-colors hover:text-foreground"
          >
            No
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          aria-label={`Delete chat: ${conversation.title}`}
          title="Delete chat"
          // Hidden until hover so the list stays calm, but focus-visible keeps
          // it reachable by keyboard, where there is no hover to trigger.
          className="shrink-0 rounded p-1.5 text-muted opacity-0 transition-opacity hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6" />
            <path d="M10 11v6M14 11v6" />
          </svg>
        </button>
      )}
    </div>
  );
}
