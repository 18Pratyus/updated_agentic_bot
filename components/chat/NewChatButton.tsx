"use client";

import { useRouter } from "next/navigation";

export function NewChatButton() {
  const router = useRouter();

  function handleNewChat() {
    // Client-generated id, same one that will double as the LangGraph thread_id
    // once the conversation is actually persisted (first message send).
    const conversationId = crypto.randomUUID();
    router.push(`/chat/${conversationId}`);
  }

  return (
    <button
      type="button"
      onClick={handleNewChat}
      className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
    >
      <span className="text-base leading-none">+</span>
      New chat
    </button>
  );
}
