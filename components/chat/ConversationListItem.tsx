import Link from "next/link";
import type { Conversation } from "@/lib/types/chat";

export function ConversationListItem({
  conversation,
  isActive,
}: {
  conversation: Conversation;
  isActive: boolean;
}) {
  return (
    <Link
      href={`/chat/${conversation.conversationId}`}
      className={`block truncate rounded-lg px-3 py-2 text-sm transition-colors ${
        isActive ? "bg-surface-hover font-medium text-foreground" : "text-muted hover:bg-surface-hover hover:text-foreground"
      }`}
    >
      {conversation.title}
    </Link>
  );
}
