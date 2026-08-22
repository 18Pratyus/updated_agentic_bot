"use client";

import { usePathname } from "next/navigation";
import type { Conversation } from "@/lib/types/chat";
import { NewChatButton } from "./NewChatButton";
import { ConversationListItem } from "./ConversationListItem";
import { LogoutButton } from "@/components/auth/LogoutButton";

export function Sidebar({ username, conversations }: { username: string; conversations: Conversation[] }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-surface">
      <div className="p-3">
        <NewChatButton />
      </div>

      <nav className="flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-1.5 pt-2 text-xs font-medium uppercase tracking-wide text-muted">Chats</p>
        <div className="flex flex-col gap-0.5">
          {conversations.map((conversation) => (
            <ConversationListItem
              key={conversation.conversationId}
              conversation={conversation}
              isActive={pathname === `/chat/${conversation.conversationId}`}
            />
          ))}
        </div>
      </nav>

      <div className="flex items-center justify-between border-t border-border p-3">
        <span className="truncate text-sm font-medium text-foreground">{username}</span>
        <LogoutButton />
      </div>
    </aside>
  );
}
